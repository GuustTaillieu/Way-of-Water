import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  ListVideosPayloadSchema,
  DatabaseConnectionError,
  ServiceUnavailableError,
  ListVideosResponseSchema,
} from "@repo/domain";
import { CurrentViewerHttpMiddleware } from "../middleware";

export const VideosGroup = HttpApiGroup.make("videos")
  .add(
    HttpApiEndpoint.get("list", "/", {
      query: ListVideosPayloadSchema,
      success: ListVideosResponseSchema,
      error: [DatabaseConnectionError, ServiceUnavailableError],
    }),
  )
  .middleware(CurrentViewerHttpMiddleware)
  .prefix("/videos");
