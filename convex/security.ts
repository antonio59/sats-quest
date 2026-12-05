// Shared helpers for approval tokens, login sessions, and passcode storage.
// Raw tokens and session secrets are never stored — only their SHA-256 hashes.
//
// Passcodes: the browser sends SHA-256("sq:" + passcode) (see src/convex-client.js).
// The server stores PBKDF2-SHA256 of that digest with a per-player random salt
// and the version marker PIN_KDF_ID. Convex's runtime implements PBKDF2
// (crypto.subtle.deriveBits). 100k iterations is the stored cost: on a laptop
// it is ~15ms, and Convex rejects parameter sets that would blow the 1s
// mutation budget (iterations * 64 > 150_000_000). A 10k digest loop, as in
// noodle-quest, is the slower fallback and is not used while PBKDF2 works.

export const APPROVAL_TOKEN_TTL_MS = 48 * 60 * 60 * 1000;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// Five failures, then a 60s lock that doubles every further five failures.
export const MAX_FAILED_LOGINS = 5;
const LOCKOUT_BASE_MS = 60_000;
const LOCKOUT_CAP_MS = 3_600_000;

export const PIN_PBKDF2_ITERATIONS = 100_000;
export const PIN_KDF_ID = `pbkdf2-sha256:${PIN_PBKDF2_ITERATIONS}`;
const PIN_SALT_BYTES = 16;
const PIN_DERIVED_BITS = 256;

const SHA256_HEX = /^[0-9a-f]{64}$/;
const SALT_HEX = /^[0-9a-f]{32}$/;
const SIX_DIGITS = /^\d{6}$/;
// Must match hashPin() in src/convex-client.js. The file:// fallback hash is
// not this digest; production login is HTTPS and uses SHA-256.
const PIN_CLIENT_PREFIX = "sq:";

export function randomHex(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function isSha256Hex(value: string): boolean {
  return SHA256_HEX.test(value);
}

// Duration of the lock applied once `failedLogins` have been counted, or null
// when the attempt does not lock the account yet.
export function lockoutDurationMs(failedLogins: number): number | null {
  if (failedLogins < MAX_FAILED_LOGINS) return null;
  const steps = Math.floor(failedLogins / MAX_FAILED_LOGINS) - 1;
  return Math.min(LOCKOUT_BASE_MS * 2 ** steps, LOCKOUT_CAP_MS);
}

export async function derivePinHash(clientHash: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(clientHash),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: hexToBytes(saltHex),
      iterations: PIN_PBKDF2_ITERATIONS,
    },
    key,
    PIN_DERIVED_BITS,
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashNewPin(clientHash: string): Promise<{ pinHash: string; pinSalt: string; pinKdf: string }> {
  if (!isSha256Hex(clientHash)) throw new Error("Invalid passcode hash.");
  const pinSalt = randomHex(PIN_SALT_BYTES);
  const pinHash = await derivePinHash(clientHash, pinSalt);
  return { pinHash, pinSalt, pinKdf: PIN_KDF_ID };
}

export type PinUpgrade = {
  pinHash: string;
  pinSalt: string;
  pinKdf: string;
};

export type PinVerification =
  | { status: "ok"; upgrade?: PinUpgrade }
  | { status: "legacy" }
  | { status: "fail" };

type StoredPin = {
  pinHash?: string;
  pinSalt?: string;
  pinKdf?: string;
  pin?: string;
};

// Check a browser passcode digest (and, for legacy rows only, the raw passcode)
// against the stored credential. A match on an old format returns an upgrade
// payload; the caller writes it and clears the plaintext field.
export async function verifyPlayerPin(stored: StoredPin, clientHash: string, pin?: string): Promise<PinVerification> {
  const hashOk = isSha256Hex(clientHash);
  // Empty/absent pin is the hash-only probe. Anything else is an attempt.
  const pinProvided = typeof pin === "string" && pin.length > 0;
  const pinText = typeof pin === "string" && SIX_DIGITS.test(pin) ? pin : undefined;

  if (stored.pinKdf) {
    if (
      stored.pinKdf !== PIN_KDF_ID
      || !stored.pinSalt
      || !SALT_HEX.test(stored.pinSalt)
      || !stored.pinHash
      || !hashOk
    ) {
      return { status: "fail" };
    }
    const actual = await derivePinHash(clientHash, stored.pinSalt);
    if (!timingSafeEqual(actual, stored.pinHash)) return { status: "fail" };
    return { status: "ok" };
  }

  const storedHash = stored.pinHash ?? "";
  const legacyPlain = typeof stored.pin === "string" && SIX_DIGITS.test(stored.pin);
  const legacyTransitional = !stored.pin && SIX_DIGITS.test(storedHash);
  const legacyHash = isSha256Hex(storedHash);

  if (hashOk && legacyHash && timingSafeEqual(storedHash, clientHash)) {
    return { status: "ok", upgrade: await hashNewPin(clientHash) };
  }

  if ((legacyPlain || legacyTransitional) && !pinProvided) return { status: "legacy" };

  const plainMatch = legacyPlain && pinText !== undefined && timingSafeEqual(pinText, stored.pin ?? "");
  const transitionalMatch = legacyTransitional && pinText !== undefined && timingSafeEqual(pinText, storedHash);
  if (hashOk && pinText !== undefined && (plainMatch || transitionalMatch)) {
    // Bind the stored digest to this passcode. A caller who knows the old PIN
    // must not be able to swap in a digest of their own.
    const expected = await sha256Hex(PIN_CLIENT_PREFIX + pinText);
    if (!timingSafeEqual(expected, clientHash)) return { status: "fail" };
    return { status: "ok", upgrade: await hashNewPin(clientHash) };
  }
  return { status: "fail" };
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// Equal-length compare that doesn't return early on the first mismatch.
export function timingSafeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < len; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}
