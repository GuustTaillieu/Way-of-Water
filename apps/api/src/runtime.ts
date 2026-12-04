import { Effect, Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import { HttpApiBuilder, HttpApiMiddleware } from "effect/http-api"
import { Worker } from "@repo/cloudflare"
import { WorkerApi } from "@repo/contracts/api"
import type { AuthSession, Database } from "@repo/db"
import type { DatabaseConnectionError, ServiceUnavailableError } from "@repo/domain"
import { makeAuthHttpRoute, makeViewerHttpMiddleware } from "@/handlers/auth"
import { makeCatalogGroup } from "@/handlers/catalog"
import { HealthGroupLive } from "@/handlers/health"
import { makeUsersGroup } from "@/handlers/users"

/** Initialize the router and its groups once. Request handlers build database/auth layers per request. */
export const makeWorker = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>
) =>
  Worker.make(
    HttpRouter.toHttpEffect(
      Layer.mergeAll(
        HttpApiBuilder.layer(WorkerApi, { openapiPath: "/api/openapi.json" }).pipe(
          Layer.provide([
            HealthGroupLive,
            makeUsersGroup(database),
            makeCatalogGroup(database),
          ]),
          Layer.provide(makeViewerHttpMiddleware(auth)),
          Layer.provide(HttpApiMiddleware.layerProblemDetails())
        ),
        makeAuthHttpRoute(auth)
      ).pipe(Layer.provide(HttpServer.layerServices))
    ).pipe(Effect.map((fetch) => ({ fetch })))
  )
