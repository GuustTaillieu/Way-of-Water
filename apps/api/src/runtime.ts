import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder, HttpApiMiddleware } from "effect/http-api";
import { Worker } from "@repo/cloudflare";
import { WorkerApi } from "@repo/contracts/api";
import type { AuthSession, Database } from "@repo/db";
import type {
  DatabaseConnectionError,
  ServiceUnavailableError,
} from "@repo/domain";
import {
  makeAuthHttpRoute,
  makeCurrentViewerHttpMiddleware,
} from "@/handlers/auth";
import { makeTopicsGroup } from "@/handlers/topics";
import { HealthGroupLive } from "@/handlers/health";
import { makeUsersGroup } from "@/handlers/users";
import { AuthorizeHttpMiddlewareLive } from "@/services/authorize";
import { makeVideoGroup } from "./handlers/videos";

/** Initialize the router and its groups once. Request handlers build database/auth layers per request. */
export const makeWorker = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>,
) =>
  Worker.make(
    HttpRouter.toHttpEffect(
      Layer.mergeAll(
        HttpApiBuilder.layer(WorkerApi, {
          openapiPath: "/api/openapi.json",
        }).pipe(
          Layer.provide([
            HealthGroupLive,
            makeUsersGroup(database),
            makeTopicsGroup(database),
            makeVideoGroup(database),
          ]),
          Layer.provide(AuthorizeHttpMiddlewareLive),
          Layer.provide(makeCurrentViewerHttpMiddleware(auth, database)),
          Layer.provide(
            HttpApiMiddleware.layerProblemDetails({ includeDetails: true }),
          ),
        ),
        makeAuthHttpRoute(auth),
      ).pipe(Layer.provide(HttpServer.layerServices)),
    ).pipe(Effect.map((fetch) => ({ fetch }))),
  );
