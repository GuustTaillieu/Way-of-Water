import { Schema as S } from "effect";
import { RpcMiddleware } from "effect/rpc";
import {
  AuthenticatedUser,
  CurrentViewer,
  ForbiddenError,
  ServiceUnavailableError,
  UnauthorizedError,
} from "@repo/domain";

export class CurrentViewerRpcMiddleware extends RpcMiddleware.Service<
  CurrentViewerRpcMiddleware,
  {
    provides: CurrentViewer;
  }
>()("@repo/contracts/CurrentViewerRpcMiddleware", {
  error: ServiceUnavailableError,
}) {}

export class AuthorizeRpcMiddleware extends RpcMiddleware.Service<
  AuthorizeRpcMiddleware,
  {
    requires: CurrentViewer;
    provides: AuthenticatedUser;
  }
>()("@repo/contracts/AuthorizeRpcMiddleware", {
  error: S.Union([UnauthorizedError, ForbiddenError]),
}) {}
