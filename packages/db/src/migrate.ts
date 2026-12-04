import { resolve } from "node:path"
import { BunRuntime, BunServices } from "@effect/platform-bun"
import { PgMigrator } from "@effect/sql-pg"
import { Effect } from "effect"
import { PgLive } from "./config.js"

const program = Effect.gen(function* () {
  const migrations = yield* PgMigrator.run({
    loader: PgMigrator.fromFileSystem(resolve(import.meta.dirname, "migrations")),
  })

  if (migrations.length === 0) {
    yield* Effect.log("No pending database migrations.")
  } else {
    for (const [id, name] of migrations) {
      yield* Effect.log(`Applied migration ${id}_${name}`)
    }
  }
})

program.pipe(
  Effect.provide(PgLive),
  Effect.provide(BunServices.layer),
  BunRuntime.runMain
)
