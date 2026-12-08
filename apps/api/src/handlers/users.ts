import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { WorkerApi } from "@repo/contracts/api";
import type { Database } from "@repo/db/database";
import { UserQueries } from "@repo/db/queries";
import { AuthenticatedUser, type DatabaseConnectionError } from "@repo/domain";

export const makeUsersGroup = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  // Each handler gets a fresh layer, even when several requests overlap.
  const withDatabase = Effect.provide(database, { local: true });

  return HttpApiBuilder.group(WorkerApi, "users", (handlers) =>
    handlers
      .handle("list", ({ query }) =>
        UserQueries.listUsers(query).pipe(
          Effect.map((users) => ({ users, total: users.length })),
          withDatabase,
        ),
      )
      .handle("get", ({ params }) =>
        UserQueries.findUserById(params).pipe(withDatabase),
      )
      .handle("updateProfile", ({ payload }) =>
        Effect.gen(function* () {
          const user = yield* AuthenticatedUser;
          return yield* UserQueries.updateProfile(user.id, payload).pipe(
            withDatabase,
          );
        }),
      ),
  );
};
