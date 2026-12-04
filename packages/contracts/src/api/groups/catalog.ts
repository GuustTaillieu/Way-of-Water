import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api"
import { Schema as S } from "effect"
import {
  CatalogVideoItemSchema,
  CatalogVideosQuerySchema,
  DatabaseConnectionError,
  NotFoundError,
  ServiceUnavailableError,
  TopicSchema,
  ViewerEntitlementsSchema,
} from "@repo/domain"
import { ViewerHttpMiddleware } from "../middleware"

export const CatalogGroup = HttpApiGroup.make("catalog")
  .add(
    HttpApiEndpoint.get("listTopics", "/topics", {
      success: S.Array(TopicSchema),
      error: [DatabaseConnectionError, ServiceUnavailableError],
    })
  )
  .add(
    HttpApiEndpoint.get("listVideos", "/videos", {
      query: CatalogVideosQuerySchema,
      success: S.Array(CatalogVideoItemSchema),
      error: [NotFoundError, DatabaseConnectionError, ServiceUnavailableError],
    })
  )
  .add(
    HttpApiEndpoint.get("getEntitlements", "/entitlements", {
      success: ViewerEntitlementsSchema,
      error: [DatabaseConnectionError, ServiceUnavailableError],
    })
  )
  .middleware(ViewerHttpMiddleware)
  .prefix("/catalog")
