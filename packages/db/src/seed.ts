import { BunRuntime } from "@effect/platform-bun"
import { Effect } from "effect"
import { PgLive } from "./config.js"
import { SEED_PLANS, SEED_TOPICS, seedAppData } from "./seed-data.js"

const program = seedAppData.pipe(
  Effect.andThen(
    Effect.log(`Seeded ${SEED_PLANS.length} subscription plans and ${SEED_TOPICS.length} topics.`)
  ),
  Effect.provide(PgLive)
)

program.pipe(BunRuntime.runMain)
