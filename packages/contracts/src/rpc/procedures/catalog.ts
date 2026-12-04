import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
  CatalogVideoItemSchema,
  CatalogVideosQuerySchema,
  DatabaseConnectionError,
  NotFoundError,
  ServiceUnavailableError,
  TopicSchema,
  ViewerEntitlementsSchema,
} from "@repo/domain"
import { ViewerRpcMiddleware } from "../middleware"

export const listTopics = Rpc.make("listTopics", {
  success: Schema.Array(TopicSchema),
  error: Schema.Union([DatabaseConnectionError, ServiceUnavailableError]),
})

export const listVideos = Rpc.make("listVideos", {
  payload: CatalogVideosQuerySchema,
  success: Schema.Array(CatalogVideoItemSchema),
  error: Schema.Union([NotFoundError, DatabaseConnectionError, ServiceUnavailableError]),
})

export const getEntitlements = Rpc.make("getEntitlements", {
  success: ViewerEntitlementsSchema,
  error: Schema.Union([DatabaseConnectionError, ServiceUnavailableError]),
})

export const CatalogRpc = RpcGroup.make(listTopics, listVideos, getEntitlements).middleware(
  ViewerRpcMiddleware
)
