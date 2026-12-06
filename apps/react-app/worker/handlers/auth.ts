import { Effect, Layer } from "effect";
import { CurrentViewerRpcMiddleware } from "@repo/contracts/rpc";
import {
  AuthSession,
  hasSessionCookie,
  makeAuthHttpRoute,
  toWebHeaders,
} from "@repo/db/auth";
import {
  AnonymousUserSchema,
  CurrentViewer,
  ServiceUnavailableError,
  type Viewer,
  DatabaseConnectionError,
} from "@repo/domain";
import type { Database } from "@repo/db";

export { makeAuthHttpRoute };

export const makeCurrentViewerRpcMiddleware = (
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>,
  database: Layer.Layer<Database, DatabaseConnectionError>,
) =>
  Layer.succeed(CurrentViewerRpcMiddleware, (effect, options) =>
    Effect.gen(function* () {
      const headers = toWebHeaders(options.headers);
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

      return yield* Effect.provideService(effect, CurrentViewer, viewer);
    }),
  );
