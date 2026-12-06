import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { Effect, Schema } from "effect";
import { UserId } from "@repo/domain";
import { Database } from "../../src/database.js";
import { UserQueries } from "../../src/queries/index.js";
import { migrate, startTestPostgres } from "../support/postgres.js";
import { seedUsers } from "../support/seeds.js";

let postgres: Awaited<ReturnType<typeof startTestPostgres>>;
beforeAll(async () => {
  postgres = await startTestPostgres();
}, 120_000);
afterAll(async () => {
  await postgres?.stop();
});

const decodeUserId = Schema.decodeUnknownSync(UserId);

const ada = {
  id: "user-ada",
  email: "ada@example.com",
  displayName: "Ada",
  role: "member" as const,
};
const grace = {
  id: "user-grace",
  email: "grace@example.com",
  displayName: "Grace",
  role: "member" as const,
};
const createdAt = new Date("2026-01-02T03:04:05.678Z");

describe("user queries", () => {
  it("lists users in creation order and decodes timestamps as Dates", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }, { ...grace, createdAt }));
      expect(await db.run(UserQueries.listUsers({}))).toEqual([
        { _tag: "User", ...ada, id: expect.any(String), createdAt },
        { _tag: "User", ...grace, id: expect.any(String), createdAt },
      ]);
    }));

  it("starts each test with an empty users table", () =>
    postgres.withDatabase(async (db) => {
      expect(await db.run(UserQueries.listUsers({}))).toEqual([]);
    }));

  it("looks up the requested ID and reports missing IDs", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }, { ...grace, createdAt }));
      expect(
        await db.run(UserQueries.findUserById({ id: decodeUserId("user-grace") })),
      ).toEqual({
        _tag: "User",
        ...grace,
        id: expect.any(String),
        createdAt,
      });

      const result = await db.run(
        Effect.result(UserQueries.findUserById({ id: decodeUserId("missing-id") })),
      );
      expect(result).toMatchObject({
        _tag: "Failure",
        failure: { _tag: "NotFoundError", resource: "user", id: "missing-id" },
      });
    }));

  it("does not report a failed read as an empty result", () =>
    postgres.withDatabase(async (db) => {
      await db.run(
        Effect.gen(function* () {
          const sql = yield* Database;
          yield* sql`DROP TABLE users CASCADE`;
        }),
      );
      await expect(
        db.run(Effect.result(UserQueries.listUsers({}))),
      ).resolves.toMatchObject({
        _tag: "Failure",
        failure: { _tag: "DatabaseConnectionError" },
      });
      await expect(
        db.run(
          Effect.result(
            UserQueries.findUserById({ id: decodeUserId("user-ada") }),
          ),
        ),
      ).resolves.toMatchObject({
        _tag: "Failure",
        failure: { _tag: "DatabaseConnectionError" },
      });
    }));
});

describe("migrations", () => {
  it("can be reapplied with PgMigrator without changing existing rows", () =>
    postgres.withDatabase(async (db) => {
      await db.run(seedUsers({ ...ada, createdAt }));
      await migrate(db.connectionString);
      expect(await db.run(UserQueries.listUsers({}))).toHaveLength(1);
    }));
});
