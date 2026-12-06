import { pipe, Schema, Struct } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  ConflictError,
  CreateTopicPayloadSchema,
  CreateTopicResponseSchema,
  DatabaseConnectionError,
  GetTopicBySlugPayloadSchema,
  GetTopicBySlugResponseSchema,
  ListTopicsPayloadSchema,
  ListTopicsResponseSchema,
  NotFoundError,
  PolicyAction,
  RequiredPolicy,
  ServiceUnavailableError,
  TopicId,
  TopicSchema,
  UpdateTopicPayloadSchema,
} from "@repo/domain";
import {
  AuthorizeHttpMiddleware,
  CurrentViewerHttpMiddleware,
} from "../middleware";

export const TopicsGroup = HttpApiGroup.make("topics")
  .add(
    HttpApiEndpoint.get("list", "/", {
      query: ListTopicsPayloadSchema,
      success: ListTopicsResponseSchema,
      error: [DatabaseConnectionError, ServiceUnavailableError],
    }),
  )
  .add(
    HttpApiEndpoint.get("getBySlug", "/:slug", {
      params: GetTopicBySlugPayloadSchema,
      success: GetTopicBySlugResponseSchema,
      error: [NotFoundError, DatabaseConnectionError, ServiceUnavailableError],
    }),
  )
  .add(
    HttpApiEndpoint.post("create", "/", {
      payload: CreateTopicPayloadSchema,
      success: CreateTopicResponseSchema,
      error: [ConflictError, DatabaseConnectionError, ServiceUnavailableError],
    })
      .annotate(RequiredPolicy, PolicyAction.TopicCreate())
      .middleware(AuthorizeHttpMiddleware),
  )
  .add(
    HttpApiEndpoint.patch("update", "/:id", {
      params: Schema.Struct({ id: TopicId }),
      payload: Schema.Struct({
        ...pipe(UpdateTopicPayloadSchema.fields, Struct.omit(["id"])),
      }),
      success: TopicSchema,
      error: [
        ConflictError,
        NotFoundError,
        DatabaseConnectionError,
        ServiceUnavailableError,
      ],
    })
      .annotate(RequiredPolicy, PolicyAction.TopicUpdate())
      .middleware(AuthorizeHttpMiddleware),
  )
  .add(
    HttpApiEndpoint.delete("delete", "/:id", {
      params: Schema.Struct({ id: TopicId }),
      error: [NotFoundError, DatabaseConnectionError, ServiceUnavailableError],
    })
      .annotate(RequiredPolicy, PolicyAction.TopicDelete())
      .middleware(AuthorizeHttpMiddleware),
  )
  .middleware(CurrentViewerHttpMiddleware)
  .prefix("/topics");
