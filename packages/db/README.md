# @repo/db

| Path | Purpose |
| --- | --- |
| `src/config.ts` | Effect `Config` definitions (`DbConfig`, `SeedTestConfig`) and `PgLive` (`PgClient.layerConfig`). |
| `src/migrations/` | TypeScript `PgMigrator` migrations run via `@effect/sql-pg`. |
| `src/migrate.ts` | Runs `PgMigrator.run` with `PgMigrator.fromFileSystem`, `PgLive`, and `BunRuntime.runMain`. |
| `src/seed.ts`, `src/seed-data.ts`, `src/seed-test.ts` | App seed (`spirit`/`soul` plans and topics) and dev/test fixture seeder (Better Auth users and fake videos). |
| `src/queries/` | Parameterized Effect SQL, grouped by table or feature. |
| `src/connect.ts` and `src/database.ts` | Scoped Postgres connection and the `Database` service used by queries. |
| `test/integration/` and `test/support/` | Postgres query tests, database lifecycle, and typed seed helpers. |

Effect and `@effect/sql-pg` are pinned to `4.1.5`. Schema changes live in
`src/migrations/` as Effect programs run by `PgMigrator`, using Effect `Config`
(`Config.Redacted("DATABASE_URL")`) for local CLI scripts (`db:migrate`,
`db:seed`, `db:seed:test`). `better-auth` uses `pg` `Pool` internally for its
auth handler.

## Add a query

Put the SQL in `src/queries/` and export it from that folder's index. Yield
`Database` to get the Effect SQL client, bind values with the SQL template
tag, and decode returned rows with Effect `Schema`.

```ts
import { UserQueries } from "@repo/db/queries"

const user = yield* UserQueries.findUserById(id)
```

The API builds its router once. For each validated users request, it reads
Hyperdrive and calls `connect` to provide a PostgreSQL connection. Effect closes
that connection with the request scope.

## Change the schema

Add a numbered migration file in `src/migrations/` (for example
`0002_add_watch_history.ts`) exporting a default `Effect.gen` using
`SqlClient.SqlClient`. `PgMigrator.fromFileSystem` loads and tracks applied
migrations automatically in `effect_sql_migrations`.

From the repository root (or `packages/db`), start a local development database,
apply migrations, and seed data:

```bash
cd packages/db && docker compose up -d --wait
DATABASE_URL=postgres://postgres:postgres@localhost:5432/effect_worker bun run db:migrate
DATABASE_URL=postgres://postgres:postgres@localhost:5432/effect_worker bun run db:seed
DATABASE_URL=postgres://postgres:postgres@localhost:5432/effect_worker bun run db:seed:test
```

From `apps/api`, pass the same URL to Wrangler.

```bash
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgres://postgres:postgres@localhost:5432/effect_worker bun run dev
```

## Test a query

From the repository root with Docker running, use `bun install` followed by
`bun run test:db`. `bun test` also runs the suite. The tests start one
disposable PostgreSQL 17 container on an available local port, apply the
checked-in migrations, and clone a clean database per test.

Add cases in `test/integration/postgres.test.ts`. Use `postgres.withDatabase`
for an isolated database and `db.run` to provide a scoped connection to an Effect
program. Use `test/support/seeds.ts` for typed fixture inserts.

```ts
it("finds a seeded user", () =>
  postgres.withDatabase(async (db) => {
    await db.run(seedUsers({ email: "ada@example.com", name: "Ada" }))
    const user = await db.run(UserQueries.findUserById(1))
    expect(user.email).toBe("ada@example.com")
  }))
```
