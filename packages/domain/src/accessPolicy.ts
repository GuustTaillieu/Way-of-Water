import { Context, Data, Effect, Option } from "effect";
import { ForbiddenError, UnauthorizedError } from "./errors";
import type { AuthenticatedViewer, UserId, Video, Viewer } from "./schemas";

export type PolicyAction = Data.TaggedEnum<{
  readonly AdminGiftSub: {};
  readonly TopicCreate: {};
  readonly TopicUpdate: {};
  readonly TopicDelete: {};
  readonly ProfileUpdate: {};
  readonly UserGet: {};
  readonly UserList: {};
  readonly VideoWatch: { readonly video: Video };
  readonly MessageDelete: { readonly authorId: UserId };
}>;
export const PolicyAction = Data.taggedEnum<PolicyAction>();

export class RequiredPolicy extends Context.Service<
  RequiredPolicy,
  PolicyAction
>()("@repo/domain/RequiredPolicy") {}

/**
 * Central pure authorization check for actions across domain, handlers, and UI.
 */
export const can = (viewer: Viewer, action: PolicyAction): boolean =>
  PolicyAction.$match(action, {
    AdminGiftSub: () => isAdminOrOwner(viewer),
    TopicCreate: () => isAdminOrOwner(viewer),
    TopicUpdate: () => isAdminOrOwner(viewer),
    TopicDelete: () => isAdminOrOwner(viewer),
    ProfileUpdate: () => isAuthenticated(viewer),
    UserGet: () => isAuthenticated(viewer),
    UserList: () => isAuthenticated(viewer),
    VideoWatch: ({ video }) => evaluateVideoAccess(video, viewer),
    MessageDelete: ({ authorId }) =>
      isAuthor(viewer, authorId) || isAdminOrOwner(viewer),
  });

/**
 * Effectful authorization guard for backend handlers.
 */
export const authorize = (
  viewer: Viewer,
  action: PolicyAction,
  message = "You do not have permission to perform this action.",
): Effect.Effect<void, ForbiddenError> =>
  can(viewer, action)
    ? Effect.void
    : Effect.fail(new ForbiddenError({ message }));

/**
 * Evaluates whether a viewer may access a video based on publish status,
 * guest allowance, and active subscription plan grants.
 */
const evaluateVideoAccess = (video: Video, viewer: Viewer): boolean => {
  if (video.publishStatus !== "published") return false;
  if (video.allowGuest) return true;
  if (viewer._tag !== "UserWithSubscription") return false;

  return video.requiredPlanIds.some(
    (planId) => viewer.activeSubscription.planId === planId,
  );
};

export const checkPolicy = (
  viewer: Viewer,
  annotations: Context.Context<never>,
): Effect.Effect<AuthenticatedViewer, UnauthorizedError | ForbiddenError> =>
  Effect.gen(function* () {
    if (viewer._tag === "AnonymousUser") {
      return yield* new UnauthorizedError({ message: "Sign in required." });
    }

    const policy = Context.getOption(annotations, RequiredPolicy);
    if (Option.isSome(policy)) {
      yield* authorize(viewer, policy.value);
    }

    return viewer;
  });

const isOwner = (viewer: Viewer): boolean =>
  viewer._tag !== "AnonymousUser" && viewer.role === "owner";

const isAdmin = (viewer: Viewer): boolean =>
  viewer._tag !== "AnonymousUser" && viewer.role === "admin";

const isAdminOrOwner = (viewer: Viewer): boolean =>
  isOwner(viewer) || isAdmin(viewer);

const isAuthenticated = (viewer: Viewer): boolean =>
  viewer._tag !== "AnonymousUser";

const isAuthor = (viewer: Viewer, authorId: UserId): boolean =>
  viewer._tag !== "AnonymousUser" && viewer.id === authorId;
