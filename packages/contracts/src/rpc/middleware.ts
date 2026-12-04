import { RpcMiddleware } from "effect/rpc"
import { CurrentViewer, ServiceUnavailableError } from "@repo/domain"

export class ViewerRpcMiddleware extends RpcMiddleware.Service<
  ViewerRpcMiddleware,
  {
    provides: CurrentViewer
  }
>()("@repo/contracts/ViewerRpcMiddleware", {
  error: ServiceUnavailableError,
}) {}
