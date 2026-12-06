import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";
import {
  ConflictError,
  DatabaseConnectionError,
  NotFoundError,
  ServiceUnavailableError,
  TopicSchema,
  ListTopicsPayloadSchema,
  GetTopicBySlugPayloadSchema,
  GetTopicBySlugResponseSchema,
  UpdateTopicPayloadSchema,
  CreateTopicPayloadSchema,
  CreateTopicResponseSchema,
  DeleteTopicPayloadSchema,
  RequiredPolicy,
  PolicyAction,
} from "@repo/domain";
import {
  AuthorizeRpcMiddleware,
  CurrentViewerRpcMiddleware,
} from "../middleware";

const listTopics = Rpc.make("listTopics", {
  payload: ListTopicsPayloadSchema,
  success: Schema.Array(TopicSchema),
  error: Schema.Union([DatabaseConnectionError, ServiceUnavailableError]),
});

const getTopicBySlug = Rpc.make("getTopicBySlug", {
  payload: GetTopicBySlugPayloadSchema,
  success: GetTopicBySlugResponseSchema,
  error: Schema.Union([
    NotFoundError,
    DatabaseConnectionError,
    ServiceUnavailableError,
  ]),
});

const createTopic = Rpc.make("createTopic", {
  payload: CreateTopicPayloadSchema,
  success: CreateTopicResponseSchema,
  error: Schema.Union([
    ConflictError,
    DatabaseConnectionError,
    ServiceUnavailableError,
  ]),
})
  .annotate(RequiredPolicy, PolicyAction.TopicCreate())
  .middleware(AuthorizeRpcMiddleware);

const deleteTopic = Rpc.make("deleteTopic", {
  payload: DeleteTopicPayloadSchema,
  error: Schema.Union([
    NotFoundError,
    DatabaseConnectionError,
    ServiceUnavailableError,
  ]),
})
  .annotate(RequiredPolicy, PolicyAction.TopicDelete())
  .middleware(AuthorizeRpcMiddleware);

const updateTopic = Rpc.make("updateTopic", {
  payload: UpdateTopicPayloadSchema,
  success: TopicSchema,
  error: Schema.Union([
    ConflictError,
    NotFoundError,
    DatabaseConnectionError,
    ServiceUnavailableError,
  ]),
})
  .annotate(RequiredPolicy, PolicyAction.TopicUpdate())
  .middleware(AuthorizeRpcMiddleware);

export const TopicRpc = RpcGroup.make(
  listTopics,
  getTopicBySlug,
  createTopic,
  updateTopic,
  deleteTopic,
).middleware(CurrentViewerRpcMiddleware);
