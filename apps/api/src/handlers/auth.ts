import { Effect, Layer } from "effect";
import { HttpServerRequest } from "effect/http";
import { CurrentViewerHttpMiddleware } from "@repo/contracts/api";
import type { Database } from "@repo/db";
import {
  AuthSession,
  hasSessionCookie,
  makeAuthHttpRoute,
  toWebHeaders,
} from "@repo/db/auth";
import {
  AnonymousUserSchema,
  CurrentViewer,
  type DatabaseConnectionError,
  ServiceUnavailableError,
  type Viewer,
} from "@repo/domain";

export { makeAuthHttpRoute };

export const makeCurrentViewerHttpMiddleware = (
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>,
  database: Layer.Layer<Database, DatabaseConnectionError>,
) =>
  Layer.succeed(CurrentViewerHttpMiddleware, (httpEffect) =>
    Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      const headers = toWebHeaders(request.headers);
      const viewer: Viewer = hasSessionCookie(headers)
        ? yield* Effect.gen(function* () {
            const authSession = yield* AuthSession;
            return yield* authSession.resolveCurrentUser(headers);
          }).pipe(
            Effect.provide(auth, { local: true }),
            Effect.provide(database, { local: true }),
            Effect.catchTag("DatabaseConnectionError", (error) =>
              Effect.fail(
                new ServiceUnavailableError({ message: error.message }),
              ),
            ),
          )
        : AnonymousUserSchema.make({});

      return yield* Effect.provideService(httpEffect, CurrentViewer, viewer);
    }),
  );
