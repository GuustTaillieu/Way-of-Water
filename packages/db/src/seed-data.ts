import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export const SEED_PLANS = [
  { id: "spirit", displayName: "Spirit Member", isActive: true },
  { id: "soul", displayName: "Soul Member", isActive: true },
] as const

export const SEED_TOPICS = [
  {
    id: "taoist-flow",
    slug: "taoist-flow",
    name: "Taoist Flow",
    description: "Unhurried fluid movement, softness, and effortless cultivation.",
  },
  {
    id: "indian-breath-prana",
    slug: "indian-breath-prana",
    name: "Indian Breath & Prana",
    description: "Gentle pranayama, nasal rhythm, and restorative breath awareness.",
  },
  {
    id: "contemplative-talks",
    slug: "contemplative-talks",
    name: "Contemplative Talks",
    description: "Quiet reflections on presence, simplicity, and daily living.",
  },
  {
    id: "mindful-movement",
    slug: "mindful-movement",
    name: "Mindful Movement",
    description: "Restorative mobility and grounded physical practice at your own pace.",
  },
] as const

/**
 * Production-safe baseline reference data seeder (subscription plans & topics).
 */
export const seedAppData = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient

  for (const plan of SEED_PLANS) {
    yield* sql`
      INSERT INTO subscription_plans (id, display_name, is_active)
      VALUES (${plan.id}, ${plan.displayName}, ${plan.isActive})
      ON CONFLICT (id) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        is_active = EXCLUDED.is_active
    `
  }

  for (const topic of SEED_TOPICS) {
    yield* sql`
      INSERT INTO topics (id, slug, name, description)
      VALUES (${topic.id}, ${topic.slug}, ${topic.name}, ${topic.description})
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description
    `
  }
})
