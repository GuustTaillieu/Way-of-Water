import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { WorkerApi } from "@repo/contracts/api";
import type { Database } from "@repo/db/database";
import type { DatabaseConnectionError } from "@repo/domain";
import { VideoQueries } from "@repo/db";

export const makeVideoGroup = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  // Each handler gets a fresh layer, even when several requests overlap.
  const withDatabase = Effect.provide(database, { local: true });

  return HttpApiBuilder.group(WorkerApi, "videos", (handlers) =>
    handlers.handle("list", ({ query }) =>
      VideoQueries.listVideos(query).pipe(withDatabase),
    ),
  );
};
