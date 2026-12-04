import { afterAll, beforeAll, describe, expect, it } from "bun:test"
import { Effect } from "effect"
import { Database } from "../../src/database.js"
import { UserQueries } from "../../src/queries/index.js"
import { migrate, startTestPostgres } from "../support/postgres.js"
import { seedUsers } from "../support/seeds.js"

let postgres: Awaited<ReturnType<typeof startTestPostgres>>
beforeAll(async () => {
  postgres = await startTestPostgres()
}, 120_000)
afterAll(async () => {
  await postgres?.stop()
})

const ada = { id: "user-ada", email: "ada@example.com", displayName: "Ada", role: "member" as const }
const grace = { id: "user-grace", email: "grace@example.com", displayName: "Grace", role: "member" as const }
const createdAt = new Date("2026-01-02T03:04:05.678Z")

describe("user queries", () => {
  it("lists users in creation order and decodes timestamps as Dates", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }, { ...grace, createdAt }))
      expect(await db.run(UserQueries.findAllUsers)).toEqual([
        { ...ada, id: expect.any(String), createdAt },
        { ...grace, id: expect.any(String), createdAt },
      ])
    }))

  it("starts each test with an empty users table", () =>
    postgres.withDatabase(async (db) => {
      expect(await db.run(UserQueries.findAllUsers)).toEqual([])
    }))

  it("looks up the requested ID and reports missing IDs", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }, { ...grace, createdAt }))
      expect(await db.run(UserQueries.findUserById("user-grace"))).toEqual({
        ...grace,
        id: expect.any(String),
        createdAt,
      })

      for (const id of ["missing-id", ""]) {
        const result = await db.run(Effect.result(UserQueries.findUserById(id)))
        expect(result).toMatchObject({ _tag: "Failure", failure: { _tag: "UserNotFoundError", id } })
      }
    }))

  it("creates a user with database defaults and parameterizes values", () =>
    postgres.withDatabase(async (db) => {
      const input = { email: "marie@example.com", name: "Marie'); DROP TABLE users; --" }
      const user = await db.run(UserQueries.createUser(input))
      expect(user).toEqual({
        id: expect.any(String),
        email: input.email,
        displayName: input.name,
        role: "member",
        createdAt: expect.any(Date),
      })
      expect(await db.run(UserQueries.findUserById(user.id))).toEqual(user)
    }))

  it("reports duplicate email without changing existing rows", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }))
      const input = { email: ada.email, name: "Other" }
      const result = await db.run(Effect.result(UserQueries.createUser(input)))
      expect(result).toMatchObject({ _tag: "Failure", failure: { _tag: "UserCreationError", ...input } })
      expect(await db.run(UserQueries.findAllUsers)).toHaveLength(1)
    }))

  it("does not report a failed read as an empty result", () =>
    postgres.withDatabase(async (db) => {
      await db.run(Effect.gen(function* () {
        const sql = yield* Database
        yield* sql`DROP TABLE users CASCADE`
      }))
      await expect(db.run(UserQueries.findAllUsers)).rejects.toMatchObject({ _tag: "SqlError" })
      await expect(db.run(UserQueries.findUserById("user-ada"))).rejects.toMatchObject({ _tag: "SqlError" })
    }))
})

describe("migrations", () => {
  it("can be reapplied with PgMigrator without changing existing rows", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }))
      await migrate(db.connectionString)
      expect(await db.run(UserQueries.findAllUsers)).toHaveLength(1)
    }))
})
