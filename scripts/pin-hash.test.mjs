// Passcode storage: salted PBKDF2, constant-time compare, legacy upgrade, lockout.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PIN_KDF_ID,
  PIN_PBKDF2_ITERATIONS,
  derivePinHash,
  hashNewPin,
  isSha256Hex,
  lockoutDurationMs,
  sha256Hex,
  timingSafeEqual,
  verifyPlayerPin,
} from '../convex/security.ts';

const PIN = '123456';
const OTHER = '654321';

function clientHashOf(pin) {
  return sha256Hex('sq:' + pin);
}

async function testKdfShape() {
  assert.ok(PIN_PBKDF2_ITERATIONS >= 100_000);
  assert.equal(PIN_KDF_ID, `pbkdf2-sha256:${PIN_PBKDF2_ITERATIONS}`);

  const clientHash = await clientHashOf(PIN);
  assert.equal(isSha256Hex(clientHash), true);
  const started = performance.now();
  const stored = await hashNewPin(clientHash);
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 800, `PBKDF2 took ${elapsed}ms`);

  assert.equal(stored.pinKdf, PIN_KDF_ID);
  assert.match(stored.pinSalt, /^[0-9a-f]{32}$/);
  assert.match(stored.pinHash, /^[0-9a-f]{64}$/);
  assert.notEqual(stored.pinHash, clientHash);

  const again = await derivePinHash(clientHash, stored.pinSalt);
  assert.equal(again, stored.pinHash);
  const otherSalt = await hashNewPin(clientHash);
  assert.notEqual(otherSalt.pinSalt, stored.pinSalt);
  assert.notEqual(otherSalt.pinHash, stored.pinHash);

  await assert.rejects(() => hashNewPin('not-a-hash'), /Invalid passcode hash/);
}

async function testVerifyCurrent() {
  const clientHash = await clientHashOf(PIN);
  const stored = await hashNewPin(clientHash);
  const ok = await verifyPlayerPin(stored, clientHash);
  assert.equal(ok.status, 'ok');
  assert.equal(ok.upgrade, undefined);

  const wrong = await verifyPlayerPin(stored, await clientHashOf(OTHER));
  assert.equal(wrong.status, 'fail');

  // A stale plaintext field must not bypass a current credential.
  const stale = { ...stored, pin: PIN };
  const bypass = await verifyPlayerPin(stale, await clientHashOf(OTHER), PIN);
  assert.equal(bypass.status, 'fail');

  const badMarker = await verifyPlayerPin(
    { ...stored, pinKdf: 'sha256-iter:10000' },
    clientHash,
  );
  assert.equal(badMarker.status, 'fail');
  const noSalt = await verifyPlayerPin(
    { pinKdf: PIN_KDF_ID, pinHash: stored.pinHash },
    clientHash,
  );
  assert.equal(noSalt.status, 'fail');
  const shortHash = await verifyPlayerPin(stored, 'ab');
  assert.equal(shortHash.status, 'fail');
}

async function testLegacyUpgrade() {
  const clientHash = await clientHashOf(PIN);
  const otherHash = await clientHashOf(OTHER);

  const fromHash = await verifyPlayerPin({ pinHash: clientHash }, clientHash);
  assert.equal(fromHash.status, 'ok');
  assert.equal(fromHash.upgrade.pinKdf, PIN_KDF_ID);
  assert.notEqual(fromHash.upgrade.pinHash, clientHash);
  assert.equal(
    fromHash.upgrade.pinHash,
    await derivePinHash(clientHash, fromHash.upgrade.pinSalt),
  );
  const upgraded = await verifyPlayerPin(fromHash.upgrade, clientHash);
  assert.equal(upgraded.status, 'ok');
  assert.equal(upgraded.upgrade, undefined);
  assert.equal((await verifyPlayerPin(fromHash.upgrade, otherHash)).status, 'fail');
  assert.equal((await verifyPlayerPin({ pinHash: clientHash }, otherHash)).status, 'fail');

  const probe = await verifyPlayerPin({ pin: PIN }, clientHash);
  assert.deepEqual(probe, { status: 'legacy' });
  const emptyProbe = await verifyPlayerPin({ pin: PIN }, clientHash, '');
  assert.equal(emptyProbe.status, 'legacy');
  const badPin = await verifyPlayerPin({ pin: PIN }, clientHash, OTHER);
  assert.equal(badPin.status, 'fail');
  const notSix = await verifyPlayerPin({ pin: PIN }, clientHash, '12345');
  assert.equal(notSix.status, 'fail');

  assert.equal((await verifyPlayerPin({ pin: PIN }, otherHash, PIN)).status, 'fail');
  assert.equal((await verifyPlayerPin({ pinHash: PIN }, otherHash, PIN)).status, 'fail');

  const fromPlain = await verifyPlayerPin({ pin: PIN }, clientHash, PIN);
  assert.equal(fromPlain.status, 'ok');
  assert.equal(
    fromPlain.upgrade.pinHash,
    await derivePinHash(clientHash, fromPlain.upgrade.pinSalt),
  );
  assert.notEqual(
    fromPlain.upgrade.pinHash,
    await derivePinHash(PIN, fromPlain.upgrade.pinSalt),
  );
  const afterPlain = await verifyPlayerPin(fromPlain.upgrade, clientHash);
  assert.equal(afterPlain.status, 'ok');

  const transitional = await verifyPlayerPin({ pinHash: PIN }, clientHash);
  assert.equal(transitional.status, 'legacy');
  const fromTransitional = await verifyPlayerPin({ pinHash: PIN }, clientHash, PIN);
  assert.equal(fromTransitional.status, 'ok');
  assert.equal(
    (await verifyPlayerPin(fromTransitional.upgrade, clientHash)).status,
    'ok',
  );
  assert.equal((await verifyPlayerPin({ pinHash: PIN }, clientHash, OTHER)).status, 'fail');
}

function testLockoutSchedule() {
  assert.equal(lockoutDurationMs(0), null);
  assert.equal(lockoutDurationMs(4), null);
  assert.equal(lockoutDurationMs(5), 60_000);
  assert.equal(lockoutDurationMs(9), 60_000);
  assert.equal(lockoutDurationMs(10), 120_000);
  assert.equal(lockoutDurationMs(15), 240_000);
  assert.equal(lockoutDurationMs(100), 3_600_000);
}

function testConstantTimeCompare() {
  assert.equal(timingSafeEqual('abc', 'abc'), true);
  assert.equal(timingSafeEqual('abc', 'abd'), false);
  assert.equal(timingSafeEqual('abc', 'ab'), false);
  assert.equal(timingSafeEqual('', ''), true);
  const hash = 'ab'.repeat(32);
  assert.equal(timingSafeEqual(hash, hash), true);
  assert.equal(timingSafeEqual(hash, 'cd'.repeat(32)), false);
}

function testAuthWiring() {
  const auth = fs.readFileSync('convex/auth.ts', 'utf8');
  const signUp = auth.slice(auth.indexOf('export const signUp'), auth.indexOf('export const issueApprovalToken'));
  assert.ok(signUp.includes('hashNewPin'));
  assert.equal(signUp.includes('pinHash: args.pinHash'), false);
  assert.ok(signUp.includes('pinKdf: credential.pinKdf'));

  const login = auth.slice(auth.indexOf('export const logIn'), auth.indexOf('export const getPlayer'));
  assert.ok(login.indexOf('lockedUntil') < login.indexOf('verifyPlayerPin'));
  assert.ok(login.includes('verdict.status === "legacy"'));
  assert.ok(login.includes('return { legacy: true as const }'));
  assert.ok(login.includes('lockoutDurationMs'));
  assert.ok(login.indexOf('verdict.upgrade') < login.indexOf('player.status === "pending"'));
  assert.equal(login.includes('pinHash: args.pinHash'), false);
  assert.equal(login.includes('args.pin ==='), false);
  assert.equal(login.includes('storedHash ==='), false);
  assert.ok(login.includes('pin: undefined'));

  const getPlayer = auth.slice(auth.indexOf('export const getPlayer'), auth.indexOf('export const getAllPlayers'));
  assert.equal(getPlayer.includes('pinSalt'), false);
  assert.equal(getPlayer.includes('pinKdf'), false);
  assert.equal(getPlayer.includes('pinHash'), false);

  const schema = fs.readFileSync('convex/schema.ts', 'utf8');
  assert.ok(schema.includes('pinSalt:'));
  assert.ok(schema.includes('pinKdf:'));
  assert.ok(schema.includes('pbkdf2-sha256:100000'));
}

await testKdfShape();
await testVerifyCurrent();
await testLegacyUpgrade();
testLockoutSchedule();
testConstantTimeCompare();
testAuthWiring();
console.log('passcode hashing checks passed');
