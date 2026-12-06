import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";
import {
  DatabaseConnectionError,
  ListUsersResponseSchema,
  UserSchema,
  ListUsersPayloadSchema,
  GetUserPayloadSchema,
  NotFoundError,
} from "@repo/domain";

export const getUser = Rpc.make("getUser", {
  payload: GetUserPayloadSchema,
  success: UserSchema,
  error: Schema.Union([NotFoundError, DatabaseConnectionError]),
});

export const listUsers = Rpc.make("listUsers", {
  payload: ListUsersPayloadSchema,
  success: ListUsersResponseSchema,
  error: DatabaseConnectionError,
});

export const UsersRpc = RpcGroup.make(getUser, listUsers);
