import { env } from "cloudflare:workers";
import { Effect, Layer } from "effect";
import { makeCloudflare } from "@repo/cloudflare";
import { makeAuthSessionLayerFromEnv } from "@repo/db/auth";

const { hyperdrive } = makeCloudflare<Env>(() => env);

export const AuthenticateLive = Layer.unwrap(
  Effect.gen(function* () {
    const { connectionString } = yield* hyperdrive(
      (bindings) => bindings.HYPERDRIVE,
    );
    return makeAuthSessionLayerFromEnv({
      connectionString,
      env,
      defaultBaseURL: "http://localhost:3001",
      defaultTrustedOrigins: ["http://localhost:3001", "http://localhost:5173"],
    });
  }),
);
