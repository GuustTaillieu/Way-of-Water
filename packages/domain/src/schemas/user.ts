import { Context, pipe, Schema as S, Struct } from "effect";
import { UserId, UserRole } from "./common";
import { SubscriptionSchema } from "./subscriptions";

export const UserSchema = S.TaggedStruct("User", {
  id: UserId,
  email: S.String,
  displayName: S.String,
  role: UserRole,
  createdAt: S.DateFromString,
});
export type User = typeof UserSchema.Type;

export const UserWithSubscriptionSchema = S.TaggedStruct(
  "UserWithSubscription",
  {
    ...pipe(UserSchema.fields, Struct.omit(["_tag"])),
    activeSubscription: SubscriptionSchema,
  },
);
export type UserWithSubscription = typeof UserWithSubscriptionSchema.Type;

export const AnonymousUserSchema = S.TaggedStruct("AnonymousUser", {});
export type AnonymousUser = typeof AnonymousUserSchema.Type;

export const ViewerSchema = S.Union([
  UserSchema,
  UserWithSubscriptionSchema,
  AnonymousUserSchema,
]);
export type Viewer = typeof ViewerSchema.Type;

/**
 * Request-scoped viewer resolved strictly by verified auth middleware
 * (never from untrusted query/body parameters).
 */
export class CurrentViewer extends Context.Service<CurrentViewer, Viewer>()(
  "@repo/domain/CurrentViewer",
) {}

export type AuthenticatedViewer = Exclude<Viewer, AnonymousUser>;

/**
 * Signed-in viewer provided by `AuthorizeHttpMiddleware` / `AuthorizeRpcMiddleware`.
 */
export class AuthenticatedUser extends Context.Service<
  AuthenticatedUser,
  AuthenticatedViewer
>()("@repo/domain/AuthenticatedUser") {}

export const UpdateUserPayloadSchema = S.Struct({
  displayName: S.optional(
    S.String.pipe(S.check(S.isMinLength(2, { message: "Name is too short" }))),
  ),
});
export type UpdateUserPayload = typeof UpdateUserPayloadSchema.Type;

export const ListUsersResponseSchema = S.Struct({
  users: S.Array(UserSchema),
  total: S.Number,
});
export type ListUsersResponse = typeof ListUsersResponseSchema.Type;

export const ListUsersPayloadSchema = S.Struct({
  page: S.optional(S.Number),
  limit: S.optional(S.Number),
});
export type ListUsersPayload = typeof ListUsersPayloadSchema.Type;

export const GetUserPayloadSchema = S.Struct({ id: UserId });
export type GetUserPayload = typeof GetUserPayloadSchema.Type;

export const GetUserResponseSchema = UserSchema;
export type GetUserResponse = typeof GetUserResponseSchema.Type;
