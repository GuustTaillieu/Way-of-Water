import { HttpApiMiddleware } from "effect/http-api";
import {
  CurrentViewer,
  ForbiddenError,
  ServiceUnavailableError,
  UnauthorizedError,
} from "@repo/domain";

export class CurrentViewerHttpMiddleware extends HttpApiMiddleware.Service<
  CurrentViewerHttpMiddleware,
  {
    provides: CurrentViewer;
  }
>()("@repo/contracts/CurrentViewerHttpMiddleware", {
  error: ServiceUnavailableError,
}) {}

export class AuthorizeHttpMiddleware extends HttpApiMiddleware.Service<
  AuthorizeHttpMiddleware,
  { requires: CurrentViewer }
>()("@repo/contracts/AuthorizeHttpMiddleware", {
  error: [UnauthorizedError, ForbiddenError],
}) {}
