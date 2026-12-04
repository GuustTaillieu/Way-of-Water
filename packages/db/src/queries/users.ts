import { Effect, Schema } from "effect"
import type { SqlClient } from "effect/sql"
import {
  UserCreationError,
  UserId,
  UserNotFoundError,
  UserRole,
  type CreateUser,
} from "@repo/domain"
import { Database } from "../database.js"

const userRow = Schema.Struct({
  id: UserId,
  email: Schema.String,
  displayName: Schema.String,
  role: UserRole,
  createdAt: Schema.Date,
})

const decodeUsers = Schema.decodeUnknownEffect(Schema.Array(userRow))
const decodeUser = Schema.decodeUnknownEffect(userRow)
const isUserId = Schema.is(UserId)

const columns = (sql: SqlClient.SqlClient) =>
  sql`id, email, display_name AS "displayName", role, created_at AS "createdAt"`

export const findAllUsers = Effect.gen(function* () {
  const sql = yield* Database
  const rows = yield* sql`SELECT ${columns(sql)} FROM users ORDER BY created_at ASC, id ASC`
  return yield* decodeUsers(rows)
}).pipe(Effect.orDie)

export const findUserById = (id: string) =>
  Effect.gen(function* () {
    if (isUserId(id)) {
      const sql = yield* Database
      const rows = yield* sql`SELECT ${columns(sql)} FROM users WHERE id = ${id}`.pipe(Effect.orDie)
      if (rows.length > 0) {
        return yield* decodeUser(rows[0]).pipe(Effect.orDie)
      }
    }

    return yield* new UserNotFoundError({ id, message: `User not found: ${id}` })
  })

export const createUser = (data: CreateUser) =>
  Effect.gen(function* () {
    const sql = yield* Database
    const id = crypto.randomUUID()
    const [row] = yield* sql`
      INSERT INTO users (id, email, display_name, role)
      VALUES (${id}, ${data.email}, ${data.name}, 'member')
      RETURNING ${columns(sql)}
    `.pipe(Effect.mapError(() => new UserCreationError(data)))

    if (row === undefined) {
      return yield* new UserCreationError(data)
    }
    return yield* decodeUser(row).pipe(Effect.orDie)
  })
