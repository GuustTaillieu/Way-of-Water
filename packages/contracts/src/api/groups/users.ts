import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api"
import { Schema as S } from "effect"
import {
  CreateUserSchema,
  DatabaseConnectionError,
  UserCreationError,
  UserId,
  UserNotFoundError,
  UserRole,
} from "@repo/domain"

export const UserSchema = S.Struct({
  id: UserId,
  email: S.String,
  displayName: S.String,
  role: UserRole,
  createdAt: S.DateFromString,
})
export type User = typeof UserSchema.Type

export const UsersListSchema = S.Struct({
  users: S.Array(UserSchema),
  total: S.Number,
})
export type UsersList = typeof UsersListSchema.Type

export const UsersGroup = HttpApiGroup.make("users")
  .add(HttpApiEndpoint.get("list", "/", { success: UsersListSchema, error: DatabaseConnectionError }))
  .add(
    HttpApiEndpoint.get("get", "/:id", {
      params: { id: UserId },
      success: UserSchema,
      error: [UserNotFoundError, DatabaseConnectionError],
    })
  )
  .add(
    HttpApiEndpoint.post("create", "/", {
      payload: CreateUserSchema,
      success: UserSchema,
      error: [UserCreationError, DatabaseConnectionError],
    })
  )
  .prefix("/users")
