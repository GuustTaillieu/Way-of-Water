import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  DatabaseConnectionError,
  ListUsersResponseSchema,
  GetUserResponseSchema,
  ListUsersPayloadSchema,
  NotFoundError,
  GetUserPayloadSchema,
} from "@repo/domain";

export const UsersGroup = HttpApiGroup.make("users")
  .add(
    HttpApiEndpoint.get("list", "/", {
      query: ListUsersPayloadSchema,
      success: ListUsersResponseSchema,
      error: DatabaseConnectionError,
    }),
  )
  .add(
    HttpApiEndpoint.get("get", "/:id", {
      params: GetUserPayloadSchema,
      success: GetUserResponseSchema,
      error: [NotFoundError, DatabaseConnectionError],
    }),
  )
  .prefix("/users");
