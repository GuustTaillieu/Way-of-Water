import { Schema as S } from "effect"
import { AccessReason, PlanId, PublishStatus, StreamAssetId, TopicId, UserId, VideoId } from "./common"

export const TopicSchema = S.Struct({
  id: TopicId,
  slug: S.String,
  name: S.String,
  description: S.String,
})
export type Topic = typeof TopicSchema.Type

export const VideoProgressSchema = S.Struct({
  userId: UserId,
  videoId: VideoId,
  progressSeconds: S.Int,
  lastWatchedAt: S.String,
  percentComplete: S.Number,
  completed: S.Boolean,
})
export type VideoProgress = typeof VideoProgressSchema.Type

/**
 * Public/member-safe video summary. Never includes `streamAssetId`.
 */
export const PublicVideoSummarySchema = S.Struct({
  id: VideoId,
  topicId: TopicId,
  slug: S.String,
  title: S.String,
  description: S.String,
  durationSeconds: S.Int,
  thumbnailUrl: S.String,
  publishStatus: PublishStatus,
  allowGuest: S.Boolean,
  viewCount: S.Int,
  publishedAt: S.NullOr(S.String),
  requiredPlanIds: S.Array(PlanId),
})
export type PublicVideoSummary = typeof PublicVideoSummarySchema.Type

/**
 * Published catalog video item with server-evaluated viewer access status.
 * Never includes `streamAssetId`.
 */
export const CatalogVideoItemSchema = S.Struct({
  ...PublicVideoSummarySchema.fields,
  canAccess: S.Boolean,
  accessReason: AccessReason,
})
export type CatalogVideoItem = typeof CatalogVideoItemSchema.Type

export const CatalogVideosQuerySchema = S.Struct({
  topicSlug: S.optional(S.NonEmptyString),
})
export type CatalogVideosQuery = typeof CatalogVideosQuerySchema.Type

export const PlaybackGrantSchema = S.Struct({
  videoId: VideoId,
  signedUrl: S.String,
  expiresAt: S.String,
})
export type PlaybackGrant = typeof PlaybackGrantSchema.Type

export const CreateVideoPayloadSchema = S.Struct({
  topicId: TopicId,
  slug: S.NonEmptyString,
  title: S.NonEmptyString,
  description: S.String,
  durationSeconds: S.Int,
  thumbnailUrl: S.String,
  streamAssetId: StreamAssetId,
  allowGuest: S.Boolean,
  requiredPlanIds: S.Array(PlanId),
})
export type CreateVideoPayload = typeof CreateVideoPayloadSchema.Type

export const UpdateProgressPayloadSchema = S.Struct({
  progressSeconds: S.Int,
})
export type UpdateProgressPayload = typeof UpdateProgressPayloadSchema.Type
