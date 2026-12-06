import { checkPolicy, CurrentViewer } from "@repo/domain";
import { Layer, Effect } from "effect";
import { AuthorizeHttpMiddleware } from "@repo/contracts/api";

export const AuthorizeHttpMiddlewareLive = Layer.succeed(
  AuthorizeHttpMiddleware,
  (httpEffect, { endpoint }) =>
    Effect.gen(function* () {
      const viewer = yield* CurrentViewer;
      yield* checkPolicy(viewer, endpoint.annotations);
      return yield* httpEffect;
    }),
);
