import { Effect, Schema } from "effect";
import type { SqlClient } from "effect/sql";
import {
  type GetUserPayload,
  type ListUsersPayload,
  NotFoundError,
  type UpdateUserPayload,
  UserId,
  UserRole,
  UserSchema,
} from "@repo/domain";
import { Database } from "../database.js";
import { withDbQueryError } from "../sqlError.js";

export const listUsers = ({ page = 0, limit = 20 }: ListUsersPayload = {}) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(
      sql`SELECT ${columns(sql)} FROM users ORDER BY created_at ASC, id ASC LIMIT ${limit} OFFSET ${page * limit}`,
    );
    const decoded = yield* decodeUsers(rows).pipe(Effect.orDie);
    return decoded.map((row) => UserSchema.make(row));
  });

export const findUserById = ({ id }: GetUserPayload) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(
      sql`SELECT ${columns(sql)} FROM users WHERE id = ${id}`,
    );
    if (rows.length > 0) {
      const decoded = yield* decodeUser(rows[0]).pipe(Effect.orDie);
      return UserSchema.make(decoded);
    }

    return yield* new NotFoundError({ id, resource: "user" });
  });

export const updateProfile = (
  id: UserId,
  { displayName }: UpdateUserPayload,
) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(sql`
      UPDATE users
      SET display_name = COALESCE(${displayName ?? null}, display_name)
      WHERE id = ${id}
      RETURNING ${columns(sql)}
    `);
    if (rows.length > 0) {
      const decoded = yield* decodeUser(rows[0]).pipe(Effect.orDie);
      return UserSchema.make(decoded);
    }

    return yield* new NotFoundError({ id, resource: "user" });
  });

const columns = (sql: SqlClient.SqlClient) =>
  sql`id, email, display_name AS "displayName", role, created_at AS "createdAt"`;

const userRow = Schema.Struct({
  id: UserId,
  email: Schema.String,
  displayName: Schema.String,
  role: UserRole,
  createdAt: Schema.Date,
});

const decodeUsers = Schema.decodeUnknownEffect(Schema.Array(userRow));
const decodeUser = Schema.decodeUnknownEffect(userRow);
