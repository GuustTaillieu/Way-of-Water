import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  DatabaseConnectionError,
  ListUsersResponseSchema,
  GetUserResponseSchema,
  ListUsersPayloadSchema,
  NotFoundError,
  GetUserPayloadSchema,
  RequiredPolicy,
  PolicyAction,
  UpdateUserPayloadSchema,
} from "@repo/domain";
import {
  AuthorizeHttpMiddleware,
  CurrentViewerHttpMiddleware,
} from "../middleware";

export const UsersGroup = HttpApiGroup.make("users")
  .add(
    HttpApiEndpoint.get("list", "/", {
      query: ListUsersPayloadSchema,
      success: ListUsersResponseSchema,
      error: DatabaseConnectionError,
    })
      .annotate(RequiredPolicy, PolicyAction.UserList())
      .middleware(AuthorizeHttpMiddleware),
  )
  .add(
    HttpApiEndpoint.get("get", "/:id", {
      params: GetUserPayloadSchema,
      success: GetUserResponseSchema,
      error: [NotFoundError, DatabaseConnectionError],
    })
      .annotate(RequiredPolicy, PolicyAction.UserGet())
      .middleware(AuthorizeHttpMiddleware),
  )
  .add(
    HttpApiEndpoint.patch("updateProfile", "/", {
      payload: UpdateUserPayloadSchema,
      success: GetUserResponseSchema,
      error: [NotFoundError, DatabaseConnectionError],
    })
      .annotate(RequiredPolicy, PolicyAction.ProfileUpdate())
      .middleware(AuthorizeHttpMiddleware),
  )
  .middleware(CurrentViewerHttpMiddleware)
  .prefix("/users");
