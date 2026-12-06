import { Effect } from "effect";
import { SqlError } from "effect/sql";
import { ConflictError, DatabaseConnectionError } from "@repo/domain";

/**
 * Logs SQL failures on the server for operators while exposing only a safe
 * `DatabaseConnectionError` to callers.
 */
export const withDbQueryError = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, DatabaseConnectionError, R> =>
  effect.pipe(
    Effect.tapError((error) => Effect.logError("Database query failed", error)),
    Effect.mapError(
      () => new DatabaseConnectionError({ message: "Database query failed." }),
    ),
  );

/**
 * Maps unique-constraint violations to `ConflictError` without logging them as
 * outages, while logging and converting all other SQL failures to
 * `DatabaseConnectionError`.
 */
export const withDbConflictOrError =
  (conflictMessage: string) =>
  <A, E, R>(
    effect: Effect.Effect<A, E, R>,
  ): Effect.Effect<A, ConflictError | DatabaseConnectionError, R> =>
    effect.pipe(
      Effect.mapError((error) =>
        SqlError.isSqlError(error) && error.reason._tag === "UniqueViolation"
          ? new ConflictError({ message: conflictMessage })
          : error,
      ),
      Effect.tapError((error) =>
        error instanceof ConflictError
          ? Effect.void
          : Effect.logError("Database query failed", error),
      ),
      Effect.mapError((error) =>
        error instanceof ConflictError
          ? error
          : new DatabaseConnectionError({ message: "Database query failed." }),
      ),
    );
