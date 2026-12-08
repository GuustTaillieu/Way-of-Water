import { HttpApiMiddleware } from "effect/http-api";
import {
  AuthenticatedUser,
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
  {
    requires: CurrentViewer;
    provides: AuthenticatedUser;
  }
>()("@repo/contracts/AuthorizeHttpMiddleware", {
  error: [UnauthorizedError, ForbiddenError],
}) {}
