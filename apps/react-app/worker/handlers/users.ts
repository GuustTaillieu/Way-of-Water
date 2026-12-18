import { Effect, type Layer } from "effect";
import { UsersRpc } from "@repo/contracts/rpc";
import type { Database } from "@repo/db/database";
import { UserQueries } from "@repo/db/queries";
import {
  AuthenticatedUser,
  CurrentViewer,
  type DatabaseConnectionError,
} from "@repo/domain";

export const makeUsersHandlers = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  // Each decoded call owns its connection, including calls in the same batch.
  const withDatabase = Effect.provide(database, { local: true });

  return UsersRpc.toLayer({
    getCurrentViewer: () =>
      Effect.gen(function* () {
        return yield* CurrentViewer;
      }),
    listUsers: (payload) =>
      UserQueries.listUsers(payload).pipe(
        Effect.map((users) => ({ users, total: users.length })),
        withDatabase,
      ),
    getUser: (payload) => UserQueries.findUserById(payload).pipe(withDatabase),
    updateProfile: (payload) =>
      Effect.gen(function* () {
        const user = yield* AuthenticatedUser;
        return yield* UserQueries.updateProfile(user.id, payload).pipe(
          withDatabase,
        );
      }),
  });
};
