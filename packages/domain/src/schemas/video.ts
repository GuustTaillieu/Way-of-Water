import { pipe, Schema as S, Struct } from "effect";
import {
  PlanId,
  PublishStatus,
  StreamAssetId,
  TopicId,
  UserId,
  VideoId,
} from "./common";

export const VideoProgressSchema = S.Struct({
  userId: UserId,
  videoId: VideoId,
  progressSeconds: S.Int,
  lastWatchedAt: S.String,
  percentComplete: S.Number,
  completed: S.Boolean,
});
export type VideoProgress = typeof VideoProgressSchema.Type;

export const VideoSchema = S.Struct({
  id: VideoId,
  topicId: TopicId,
  slug: S.String,
  title: S.String,
  description: S.String,
  streamAssetId: StreamAssetId,
  durationSeconds: S.Int,
  thumbnailUrl: S.String,
  publishStatus: PublishStatus,
  viewCount: S.Int,
  publishedAt: S.NullOr(S.DateFromString),
  allowGuest: S.Boolean,
  requiredPlanIds: S.Array(PlanId),
});
export type Video = typeof VideoSchema.Type;

export const PlaybackGrantSchema = S.Struct({
  videoId: VideoId,
  signedUrl: S.String,
  expiresAt: S.String,
});
export type PlaybackGrant = typeof PlaybackGrantSchema.Type;

// Payloads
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
});
export type CreateVideoPayload = typeof CreateVideoPayloadSchema.Type;

export const UpdateProgressPayloadSchema = S.Struct({
  progressSeconds: S.Int,
});
export type UpdateProgressPayload = typeof UpdateProgressPayloadSchema.Type;

export const ListVideosPayloadSchema = S.Struct({
  topicId: S.optional(TopicId),
  page: S.optional(S.Number),
  limit: S.optional(S.Number),
});
export type ListVideosPayload = typeof ListVideosPayloadSchema.Type;

export const PublicVideoSchema = S.Struct({
  ...pipe(VideoSchema.fields, Struct.omit(["streamAssetId"])),
  canAccess: S.Boolean,
});
export type PublicVideo = typeof PublicVideoSchema.Type;

export const ListVideosResponseSchema = S.Array(PublicVideoSchema);
export type ListVideosResponse = typeof ListVideosResponseSchema.Type;
