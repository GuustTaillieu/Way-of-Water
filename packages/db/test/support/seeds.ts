import { PgTypes } from "@effect/sql-pg"
import { Effect } from "effect"
import { Database } from "../../src/database.js"

export const seedUsers = (
  ...users: Array<{
    readonly id?: string
    readonly email: string
    readonly displayName: string
    readonly role?: "owner" | "admin" | "member"
    readonly createdAt?: Date
  }>
) =>
  Effect.gen(function* () {
    const sql = yield* Database
    yield* sql.withTransaction(
      Effect.forEach(
        users,
        ({ id, email, displayName, role, createdAt }) => sql`
          INSERT INTO users (id, email, display_name, role, created_at)
          VALUES (
            ${id ?? crypto.randomUUID()},
            ${email},
            ${displayName},
            ${role ?? "member"},
            ${createdAt ? PgTypes.timestamptz(createdAt) : sql.literal("DEFAULT")}
          )
        `,
        { discard: true }
      )
    )
  })
