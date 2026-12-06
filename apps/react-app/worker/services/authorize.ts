import { Layer, Effect } from "effect";
import { AuthorizeRpcMiddleware } from "@repo/contracts/rpc";
import { checkPolicy, CurrentViewer } from "@repo/domain";

export const AuthorizeRpcMiddlewareLive = Layer.succeed(
  AuthorizeRpcMiddleware,
  (effect, { rpc }) =>
    Effect.gen(function* () {
      const viewer = yield* CurrentViewer;
      yield* checkPolicy(viewer, rpc.annotations);
      return yield* effect;
    }),
);
