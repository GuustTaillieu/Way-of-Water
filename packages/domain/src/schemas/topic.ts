import { Schema as S } from "effect";
import { TopicId } from "./common";

export const TopicSchema = S.Struct({
  id: TopicId,
  slug: S.String,
  name: S.String,
  description: S.String,
});
export type Topic = typeof TopicSchema.Type;

export const TopicSlugSchema = S.String.pipe(
  S.check(S.isMinLength(2, { message: "Slug is too short" })),
  S.check(
    S.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must be lowercase letters, numbers, and hyphens",
    }),
  ),
);

export const CreateTopicPayloadSchema = S.Struct({
  slug: TopicSlugSchema,
  name: S.String.pipe(
    S.check(S.isMinLength(2, { message: "Name is too short" })),
  ),
  description: S.String.pipe(
    S.check(S.isMinLength(10, { message: "Description is too short" })),
  ),
});
export type CreateTopicPayload = typeof CreateTopicPayloadSchema.Type;

export const CreateTopicResponseSchema = TopicSchema;
export type CreateTopicResponse = typeof CreateTopicResponseSchema.Type;

export const UpdateTopicPayloadSchema = S.Struct({
  id: TopicId,
  slug: S.optional(TopicSlugSchema),
  name: S.optional(S.NonEmptyString),
  description: S.optional(S.NonEmptyString),
});
export type UpdateTopicPayload = typeof UpdateTopicPayloadSchema.Type;

export const DeleteTopicPayloadSchema = S.Struct({
  id: TopicId,
});
export type DeleteTopicPayload = typeof DeleteTopicPayloadSchema.Type;

export const ListTopicsPayloadSchema = S.Struct({
  limit: S.optional(S.Number),
  page: S.optional(S.Number),
});
export type ListTopicsPayload = typeof ListTopicsPayloadSchema.Type;

export const ListTopicsResponseSchema = S.Array(TopicSchema);
export type ListTopicsResponse = typeof ListTopicsResponseSchema.Type;

export const GetTopicBySlugPayloadSchema = S.Struct({
  slug: S.String,
});
export type GetTopicBySlugPayload = typeof GetTopicBySlugPayloadSchema.Type;

export const GetTopicBySlugResponseSchema = TopicSchema;
export type GetTopicBySlugResponse = typeof GetTopicBySlugResponseSchema.Type;
