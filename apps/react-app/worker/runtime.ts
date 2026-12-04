import { Effect, Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import { Worker } from "@repo/cloudflare"
import { CatalogRpc, UsersRpc } from "@repo/contracts/rpc"
import type { AuthSession } from "@repo/db/auth"
import type { Database } from "@repo/db/database"
import type { DatabaseConnectionError, ServiceUnavailableError } from "@repo/domain"
import { makeAuthHttpRoute, makeViewerRpcMiddleware } from "./handlers/auth"
import { makeCatalogHandlers } from "./handlers/catalog"
import { makeUsersHandlers } from "./handlers/users"

const AppRpc = UsersRpc.merge(CatalogRpc)

/** Initialize the router, RPC server, and Better Auth route once per isolate. */
export const makeWorker = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>
) =>
  Worker.make(
    HttpRouter.toHttpEffect(
      Layer.mergeAll(
        RpcServer.layerHttp({ group: AppRpc, path: "/rpc", protocol: "http" }).pipe(
          Layer.provide([
            makeUsersHandlers(database),
            makeCatalogHandlers(database),
            makeViewerRpcMiddleware(auth),
            RpcSerialization.layerJson,
          ])
        ),
        makeAuthHttpRoute(auth)
      ).pipe(Layer.provide(HttpServer.layerServices))
    ).pipe(Effect.map((fetch) => ({ fetch })))
  )
