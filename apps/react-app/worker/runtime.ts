import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { RpcSerialization, RpcServer } from "effect/rpc";
import { Worker } from "@repo/cloudflare";
import {
  UsersRpc,
  TopicRpc,
  VideoRpc,
} from "@repo/contracts/rpc";
import type { AuthSession } from "@repo/db/auth";
import type { Database } from "@repo/db/database";
import type {
  DatabaseConnectionError,
  ServiceUnavailableError,
} from "@repo/domain";
import {
  makeAuthHttpRoute,
  makeCurrentViewerRpcMiddleware,
} from "./handlers/auth";
import { makeTopicHandlers } from "./handlers/topics";
import { makeUsersHandlers } from "./handlers/users";
import { makeVideoHandlers } from "./handlers/videos";
import { AuthorizeRpcMiddlewareLive } from "./services/authorize";

const AppRpc = UsersRpc.merge(TopicRpc).merge(VideoRpc);

/** Initialize the router, RPC server, and Better Auth route once per isolate. */
export const makeWorker = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>,
) =>
  Worker.make(
    HttpRouter.toHttpEffect(
      Layer.mergeAll(
        RpcServer.layerHttp({
          group: AppRpc,
          path: "/rpc",
          protocol: "http",
        }).pipe(
          Layer.provide([
            makeUsersHandlers(database),
            makeTopicHandlers(database),
            makeVideoHandlers(database),
            AuthorizeRpcMiddlewareLive,
            makeCurrentViewerRpcMiddleware(auth, database),
            RpcSerialization.layerJson,
          ]),
        ),
        makeAuthHttpRoute(auth),
      ).pipe(Layer.provide(HttpServer.layerServices)),
    ).pipe(Effect.map((fetch) => ({ fetch }))),
  );
