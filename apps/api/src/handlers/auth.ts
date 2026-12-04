import { Effect, Layer } from "effect"
import { HttpServerRequest } from "effect/http"
import { ViewerHttpMiddleware } from "@repo/contracts/api"
import { AuthSession, hasSessionCookie, makeAuthHttpRoute, toWebHeaders } from "@repo/db/auth"
import { CurrentViewer, ServiceUnavailableError, type Viewer } from "@repo/domain"

export { makeAuthHttpRoute }

export const makeViewerHttpMiddleware = (
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>
) =>
  Layer.succeed(ViewerHttpMiddleware, (httpEffect) =>
    Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest
      const headers = toWebHeaders(request.headers)
      const viewer: Viewer = hasSessionCookie(headers)
        ? yield* Effect.gen(function* () {
            const authSession = yield* AuthSession
            return yield* authSession.resolveViewer(headers)
          }).pipe(Effect.provide(auth, { local: true }))
        : { kind: "guest" as const }

      return yield* Effect.provideService(httpEffect, CurrentViewer, viewer)
    })
  )
