import { PgClient } from "@effect/sql-pg"
import { Config, Redacted } from "effect"

export const DbConfig = Config.all({
  databaseUrl: Config.Redacted("DATABASE_URL"),
})

export const SeedTestConfig = Config.all({
  databaseUrl: Config.Redacted("DATABASE_URL"),
  betterAuthSecret: Config.Redacted("BETTER_AUTH_SECRET").pipe(
    Config.withDefault(Redacted.make("local-dev-better-auth-secret-way-of-water-32chars"))
  ),
  betterAuthUrl: Config.String("BETTER_AUTH_URL").pipe(
    Config.withDefault("http://localhost:3001")
  ),
})

export const PgLive = PgClient.layerConfig({
  url: Config.Redacted("DATABASE_URL"),
})
