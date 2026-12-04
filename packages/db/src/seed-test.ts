import { BunRuntime } from "@effect/platform-bun"
import { Clock, Duration, Effect, Redacted, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { Pool } from "pg"
import { createBetterAuth } from "./auth.js"
import { PgLive, SeedTestConfig } from "./config.js"
import { seedAppData } from "./seed-data.js"

class SeedTestError extends Schema.TaggedError<SeedTestError>()("SeedTestError", {
  message: Schema.String,
}) {}

const TEST_USERS = [
  {
    email: "owner@wayofwater.local",
    password: "password1234",
    name: "Sanctuary Guide",
    role: "owner",
  },
  {
    email: "soul@wayofwater.local",
    password: "password1234",
    name: "Soul Member",
    role: "member",
  },
  {
    email: "spirit@wayofwater.local",
    password: "password1234",
    name: "Spirit Member",
    role: "member",
  },
  {
    email: "free@wayofwater.local",
    password: "password1234",
    name: "Regular Member",
    role: "member",
  },
] as const

const TEST_VIDEOS = [
  {
    id: "test-vid-open-flow",
    topicId: "taoist-flow",
    slug: "morning-water-like-softness",
    title: "Morning Water-Like Softness",
    description: "An unhurried opening sequence to soften the shoulders and settle the breath.",
    durationSeconds: 720,
    thumbnailUrl: "",
    streamAssetId: "fake-stream-open-flow",
    publishStatus: "published",
    allowGuest: true,
    requiredPlanIds: [],
  },
  {
    id: "test-vid-open-breath",
    topicId: "indian-breath-prana",
    slug: "settling-the-nasal-rhythm",
    title: "Settling the Nasal Rhythm",
    description: "Quiet, unforced pranayama exploring natural exhalation lengthening.",
    durationSeconds: 540,
    thumbnailUrl: "",
    streamAssetId: "fake-stream-open-breath",
    publishStatus: "published",
    allowGuest: true,
    requiredPlanIds: [],
  },
  {
    id: "test-vid-member-talk",
    topicId: "contemplative-talks",
    slug: "effortless-presence-in-daily-work",
    title: "Effortless Presence in Daily Work",
    description: "A calm reflection on wu-wei and noticing tension before acting.",
    durationSeconds: 1260,
    thumbnailUrl: "",
    streamAssetId: "fake-stream-member-talk",
    publishStatus: "published",
    allowGuest: false,
    requiredPlanIds: ["spirit", "soul"],
  },
  {
    id: "test-vid-member-mobility",
    topicId: "mindful-movement",
    slug: "deep-spine-and-hip-unwinding",
    title: "Deep Spine & Hip Unwinding",
    description: "Slow floor-based joint articulation designed for restorative evening practice.",
    durationSeconds: 1680,
    thumbnailUrl: "",
    streamAssetId: "fake-stream-member-mobility",
    publishStatus: "published",
    allowGuest: false,
    requiredPlanIds: ["spirit", "soul"],
  },
  {
    id: "test-vid-draft",
    topicId: "taoist-flow",
    slug: "unpublished-studio-draft",
    title: "Unpublished Studio Draft",
    description: "Draft video that should never appear in the published catalog.",
    durationSeconds: 480,
    thumbnailUrl: "",
    streamAssetId: "fake-stream-draft",
    publishStatus: "draft",
    allowGuest: true,
    requiredPlanIds: [],
  },
] as const

const program = Effect.scoped(
  Effect.gen(function* () {
    const config = yield* SeedTestConfig
    const sql = yield* SqlClient.SqlClient

    const pool = yield* Effect.acquireRelease(
      Effect.sync(
        () => new Pool({ connectionString: Redacted.value(config.databaseUrl), max: 2 })
      ),
      (p) => Effect.promise(() => p.end())
    )

    const auth = createBetterAuth({
      pool,
      secret: Redacted.value(config.betterAuthSecret),
      baseURL: config.betterAuthUrl,
      trustedOrigins: ["http://localhost:3001", "http://localhost:8787"],
    })

    yield* seedAppData

    const userIdsByEmail = new Map<string, string>()
    for (const testUser of TEST_USERS) {
      const existing = yield* sql<{ readonly id: string }>`
        SELECT id FROM users WHERE email = ${testUser.email}
      `
      let userId = existing[0]?.id
      if (userId === undefined) {
        const created = yield* Effect.tryPromise({
          try: () =>
            auth.api.signUpEmail({
              body: {
                email: testUser.email,
                password: testUser.password,
                name: testUser.name,
              },
            }),
          catch: () =>
            new SeedTestError({ message: `Failed to create test user ${testUser.email}.` }),
        })
        userId = created.user.id
      }

      yield* sql`
        UPDATE users
        SET role = ${testUser.role}, email_verified = TRUE
        WHERE id = ${userId}
      `
      userIdsByEmail.set(testUser.email, userId)
    }

    const ownerId = userIdsByEmail.get("owner@wayofwater.local")
    const soulId = userIdsByEmail.get("soul@wayofwater.local")
    const spiritId = userIdsByEmail.get("spirit@wayofwater.local")
    const freeId = userIdsByEmail.get("free@wayofwater.local")

    if (!ownerId || !soulId || !spiritId || !freeId) {
      return yield* new SeedTestError({ message: "Failed to resolve seeded test user IDs." })
    }

    const nowMillis = yield* Clock.currentTimeMillis
    const now = new Date(nowMillis)
    const offsetDate = (deltaMs: number) => new Date(nowMillis + deltaMs)
    const yesterday = offsetDate(-Duration.toMillis(Duration.days(1)))
    const ninetyDaysAhead = offsetDate(Duration.toMillis(Duration.days(90)))
    const twoYearsAgo = offsetDate(-Duration.toMillis(Duration.days(730)))
    const oneYearAgo = offsetDate(-Duration.toMillis(Duration.days(365)))

    const testSubscriptions = [
      { userId: ownerId, planId: "soul", startsAt: yesterday, expiresAt: ninetyDaysAhead, externalRef: "test-owner-soul" },
      { userId: soulId, planId: "soul", startsAt: yesterday, expiresAt: ninetyDaysAhead, externalRef: "test-member-soul" },
      { userId: spiritId, planId: "spirit", startsAt: yesterday, expiresAt: ninetyDaysAhead, externalRef: "test-member-spirit" },
      { userId: freeId, planId: "spirit", startsAt: twoYearsAgo, expiresAt: oneYearAgo, externalRef: "test-free-expired-spirit" },
    ] as const

    for (const sub of testSubscriptions) {
      const existingSub = yield* sql<{ readonly id: string }>`
        SELECT id FROM subscriptions WHERE external_ref = ${sub.externalRef}
      `
      if (existingSub.length === 0) {
        yield* sql`
          INSERT INTO subscriptions (user_id, plan_id, starts_at, expires_at, source, external_ref)
          VALUES (${sub.userId}, ${sub.planId}, ${sub.startsAt}, ${sub.expiresAt}, 'admin_gift', ${sub.externalRef})
        `
      }
    }

    for (const video of TEST_VIDEOS) {
      const publishedAt = video.publishStatus === "published" ? now : null
      yield* sql`
        INSERT INTO videos (
          id, topic_id, uploaded_by_user_id, slug, title, description,
          duration_seconds, thumbnail_url, stream_asset_id, publish_status, allow_guest, published_at
        )
        VALUES (
          ${video.id}, ${video.topicId}, ${ownerId}, ${video.slug}, ${video.title}, ${video.description},
          ${video.durationSeconds}, ${video.thumbnailUrl}, ${video.streamAssetId}, ${video.publishStatus},
          ${video.allowGuest}, ${publishedAt}
        )
        ON CONFLICT (id) DO NOTHING
      `

      for (const planId of video.requiredPlanIds) {
        yield* sql`
          INSERT INTO video_plan_access (video_id, plan_id)
          VALUES (${video.id}, ${planId})
          ON CONFLICT DO NOTHING
        `
      }
    }

    yield* Effect.log("Seeded dev/test users, subscriptions, and fake videos:")
    yield* Effect.log("  owner@wayofwater.local  / password1234  (role: owner, active: soul)")
    yield* Effect.log("  soul@wayofwater.local   / password1234  (role: member, active: soul)")
    yield* Effect.log("  spirit@wayofwater.local / password1234  (role: member, active: spirit)")
    yield* Effect.log("  free@wayofwater.local   / password1234  (role: member, expired: spirit)")
  })
).pipe(Effect.provide(PgLive))

program.pipe(BunRuntime.runMain)
