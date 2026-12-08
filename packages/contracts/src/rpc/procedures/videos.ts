import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";
import {
  ListVideosPayloadSchema,
  DatabaseConnectionError,
  ServiceUnavailableError,
  ListVideosResponseSchema,
} from "@repo/domain";
import { CurrentViewerRpcMiddleware } from "../middleware";

export const listVideos = Rpc.make("listVideos", {
  payload: ListVideosPayloadSchema,
  success: ListVideosResponseSchema,
  error: Schema.Union([DatabaseConnectionError, ServiceUnavailableError]),
});

export const VideoRpc = RpcGroup.make(listVideos).middleware(
  CurrentViewerRpcMiddleware,
);
