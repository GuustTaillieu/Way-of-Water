import { Effect, Layer } from "effect";
import { AuthorizeHttpMiddleware } from "@repo/contracts/api";
import { AuthenticatedUser, checkPolicy, CurrentViewer } from "@repo/domain";

export const AuthorizeHttpMiddlewareLive = Layer.succeed(
  AuthorizeHttpMiddleware,
  (httpEffect, { endpoint }) =>
    Effect.gen(function* () {
      const viewer = yield* CurrentViewer;
      const user = yield* checkPolicy(viewer, endpoint.annotations);
      return yield* Effect.provideService(httpEffect, AuthenticatedUser, user);
    }),
);
