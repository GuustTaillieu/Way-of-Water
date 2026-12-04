import { HttpApiMiddleware } from "effect/http-api"
import { CurrentViewer, ServiceUnavailableError } from "@repo/domain"

export class ViewerHttpMiddleware extends HttpApiMiddleware.Service<
  ViewerHttpMiddleware,
  {
    provides: CurrentViewer
  }
>()("@repo/contracts/ViewerHttpMiddleware", {
  error: ServiceUnavailableError,
}) {}
