import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";
import {
  DatabaseConnectionError,
  ListUsersResponseSchema,
  UserSchema,
  ListUsersPayloadSchema,
  GetUserPayloadSchema,
  NotFoundError,
  UpdateUserPayloadSchema,
  ViewerSchema,
  RequiredPolicy,
  PolicyAction,
} from "@repo/domain";
import {
  AuthorizeRpcMiddleware,
  CurrentViewerRpcMiddleware,
} from "../middleware";

export const getCurrentViewer = Rpc.make("getCurrentViewer", {
  success: ViewerSchema,
});

export const getUser = Rpc.make("getUser", {
  payload: GetUserPayloadSchema,
  success: UserSchema,
  error: Schema.Union([NotFoundError, DatabaseConnectionError]),
})
  .annotate(RequiredPolicy, PolicyAction.UserGet())
  .middleware(AuthorizeRpcMiddleware);

export const listUsers = Rpc.make("listUsers", {
  payload: ListUsersPayloadSchema,
  success: ListUsersResponseSchema,
  error: DatabaseConnectionError,
})
  .annotate(RequiredPolicy, PolicyAction.UserList())
  .middleware(AuthorizeRpcMiddleware);

export const updateProfile = Rpc.make("updateProfile", {
  payload: UpdateUserPayloadSchema,
  success: UserSchema,
  error: Schema.Union([NotFoundError, DatabaseConnectionError]),
})
  .annotate(RequiredPolicy, PolicyAction.ProfileUpdate())
  .middleware(AuthorizeRpcMiddleware);

export const UsersRpc = RpcGroup.make(
  getCurrentViewer,
  getUser,
  listUsers,
  updateProfile,
).middleware(CurrentViewerRpcMiddleware);
