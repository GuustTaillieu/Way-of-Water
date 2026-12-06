import { Schema as S } from "effect";

export const UserId = S.NonEmptyString.pipe(S.brand("UserId"));
export type UserId = typeof UserId.Type;
export const UserIdSchema = UserId;

export const PlanId = S.NonEmptyString.pipe(S.brand("PlanId"));
export type PlanId = typeof PlanId.Type;

export const SubscriptionId = S.NonEmptyString.pipe(S.brand("SubscriptionId"));
export type SubscriptionId = typeof SubscriptionId.Type;

export const TopicId = S.NonEmptyString.pipe(S.brand("TopicId"));
export type TopicId = typeof TopicId.Type;

export const VideoId = S.NonEmptyString.pipe(S.brand("VideoId"));
export type VideoId = typeof VideoId.Type;

export const StreamAssetId = S.NonEmptyString.pipe(S.brand("StreamAssetId"));
export type StreamAssetId = typeof StreamAssetId.Type;

export const ThreadId = S.NonEmptyString.pipe(S.brand("ThreadId"));
export type ThreadId = typeof ThreadId.Type;

export const MessageId = S.NonEmptyString.pipe(S.brand("MessageId"));
export type MessageId = typeof MessageId.Type;

export const UserRoles = ["owner", "admin", "member"] as const;
export const UserRole = S.Literals(UserRoles);
export type UserRole = typeof UserRole.Type;

export const SubscriptionSources = ["stripe", "admin_gift"] as const;
export const SubscriptionSource = S.Literals(SubscriptionSources);
export type SubscriptionSource = typeof SubscriptionSource.Type;

export const PublishStatuses = ["draft", "published"] as const;
export const PublishStatus = S.Literals(PublishStatuses);
export type PublishStatus = typeof PublishStatus.Type;

export const ThreadKinds = ["general", "video"] as const;
export const ThreadKind = S.Literals(ThreadKinds);
export type ThreadKind = typeof ThreadKind.Type;

export const AccessReasons = [
  "guest_allowed",
  "active_subscription",
  "sign_in_required",
  "subscription_required",
] as const;
export const AccessReason = S.Literals(AccessReasons);
export type AccessReason = typeof AccessReason.Type;
