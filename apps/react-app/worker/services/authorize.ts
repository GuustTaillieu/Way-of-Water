import { Effect, Layer } from "effect";
import { AuthorizeRpcMiddleware } from "@repo/contracts/rpc";
import { AuthenticatedUser, checkPolicy, CurrentViewer } from "@repo/domain";

export const AuthorizeRpcMiddlewareLive = Layer.succeed(
  AuthorizeRpcMiddleware,
  (effect, { rpc }) =>
    Effect.gen(function* () {
      const viewer = yield* CurrentViewer;
      const user = yield* checkPolicy(viewer, rpc.annotations);
      return yield* Effect.provideService(effect, AuthenticatedUser, user);
    }),
);
