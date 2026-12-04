import { Effect, Layer } from "effect"
import { ViewerRpcMiddleware } from "@repo/contracts/rpc"
import { AuthSession, hasSessionCookie, makeAuthHttpRoute, toWebHeaders } from "@repo/db/auth"
import { CurrentViewer, ServiceUnavailableError, type Viewer } from "@repo/domain"

export { makeAuthHttpRoute }

export const makeViewerRpcMiddleware = (
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>
) =>
  Layer.succeed(ViewerRpcMiddleware, (effect, options) =>
    Effect.gen(function* () {
      const headers = toWebHeaders(options.headers)
      const viewer: Viewer = hasSessionCookie(headers)
        ? yield* Effect.gen(function* () {
            const authSession = yield* AuthSession
            return yield* authSession.resolveViewer(headers)
          }).pipe(Effect.provide(auth, { local: true }))
        : { kind: "guest" as const }

      return yield* Effect.provideService(effect, CurrentViewer, viewer)
    })
  )
