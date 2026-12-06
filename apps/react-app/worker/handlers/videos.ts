import { Effect, type Layer } from "effect";
import { VideoRpc } from "@repo/contracts/rpc";
import { VideoQueries } from "@repo/db";
import type { Database } from "@repo/db/database";
import { type DatabaseConnectionError } from "@repo/domain";

export const makeVideoHandlers = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  const withDatabase = Effect.provide(database, { local: true });

  return VideoRpc.toLayer({
    listVideos: (payload) =>
      VideoQueries.listVideos(payload).pipe(withDatabase),
  });
};
