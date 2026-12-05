import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Players — passcodes are stored as salted PBKDF2-SHA256 (pinKdf + pinSalt +
  // pinHash). Those three fields, plus nameLower and pin, are optional so
  // legacy rows still load: pinHash alone is an unsalted SHA-256, and `pin`
  // is a plaintext PIN. Both are rewritten on the next successful login.
  players: defineTable({
    name: v.string(),
    nameLower: v.optional(v.string()), // normalised name for uniqueness/login lookups
    pinHash: v.optional(v.string()),   // PBKDF2 digest, or legacy unsalted SHA-256
    pinSalt: v.optional(v.string()),   // per-player salt, hex; absent on legacy rows
    pinKdf: v.optional(v.string()),    // version marker, "pbkdf2-sha256:100000"
    pin: v.optional(v.string()),       // LEGACY plaintext PIN — removed on upgrade
    avatar: v.string(),
    xp: v.number(),
    level: v.number(),            // 1-5
    streak: v.number(),
    lastActiveDate: v.string(),   // YYYY-MM-DD
    createdAt: v.number(),
    theme: v.string(),
    totalXp: v.optional(v.number()),
    totalCorrect: v.optional(v.number()),
    failedLogins: v.optional(v.number()),
    lockedUntil: v.optional(v.number()),
    // Approval gate for new signups — absent on legacy rows means "approved".
    status: v.optional(v.union(v.literal("pending"), v.literal("approved"))),
    // SHA-256 of the session secret issued at login. Player-scoped mutations
    // must present the raw secret; it is never stored or returned again.
    sessionSecretHash: v.optional(v.string()),
    sessionExpiresAt: v.optional(v.number()),
  }).index("by_name", ["nameLower"]),

  // Single-use signup approval tokens. Only the SHA-256 of the emailed token
  // is stored, bound to one pending player, and deleted when consumed.
  approvalTokens: defineTable({
    playerId: v.id("players"),
    tokenHash: v.string(),
    expiresAt: v.number(),
  })
    .index("by_token_hash", ["tokenHash"])
    .index("by_player", ["playerId"]),

  // Player answers — stores a snapshot of the question so review works without
  // a server-side question bank (the canonical bank ships with the client).
  answers: defineTable({
    playerId: v.id("players"),
    questionRef: v.string(),      // client-side stable hash of the question
    world: v.string(),
    question: v.string(),
    options: v.array(v.string()),
    correctIndex: v.union(v.number(), v.array(v.number())),
    selectedIndex: v.number(),    // -1 = incorrect free-text/multi-select submit
    selectedText: v.optional(v.string()), // typed answer / chosen labels for free-text & multi-select
    correct: v.boolean(),
    explanation: v.string(),
    timeMs: v.number(),
    answeredAt: v.number(),
  })
    .index("by_player", ["playerId"])
    .index("by_player_world", ["playerId", "world"]),

  // Progress per world
  progress: defineTable({
    playerId: v.id("players"),
    world: v.string(),
    currentLevel: v.number(),
    xpInWorld: v.number(),
    questionsAnswered: v.number(),
    correctAnswers: v.number(),
    bestStreak: v.number(),
  })
    .index("by_player", ["playerId"])
    .index("by_player_world", ["playerId", "world"]),

  // Achievements / badges
  achievements: defineTable({
    playerId: v.id("players"),
    badgeId: v.string(),
    earnedAt: v.number(),
  }).index("by_player", ["playerId"]),
});
