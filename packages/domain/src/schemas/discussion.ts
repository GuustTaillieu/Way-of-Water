import { Schema as S } from "effect"
import { MessageId, ThreadId, ThreadKind, TopicId, UserId, VideoId } from "./common"

export const DiscussionThreadSchema = S.Struct({
  id: ThreadId,
  topicId: TopicId,
  videoId: S.NullOr(VideoId),
  kind: ThreadKind,
  createdAt: S.String,
})
export type DiscussionThread = typeof DiscussionThreadSchema.Type

export const DiscussionMessageSchema = S.Struct({
  id: MessageId,
  threadId: ThreadId,
  authorId: UserId,
  parentMessageId: S.NullOr(MessageId),
  forTeam: S.Boolean,
  videoTimestampSeconds: S.NullOr(S.Int),
  body: S.String,
  createdAt: S.String,
})
export type DiscussionMessage = typeof DiscussionMessageSchema.Type

export const PostDiscussionMessagePayloadSchema = S.Struct({
  parentMessageId: S.NullOr(MessageId),
  forTeam: S.Boolean,
  videoTimestampSeconds: S.NullOr(S.Int),
  body: S.NonEmptyString,
})
export type PostDiscussionMessagePayload = typeof PostDiscussionMessagePayloadSchema.Type
