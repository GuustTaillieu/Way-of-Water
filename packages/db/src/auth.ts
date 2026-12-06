import { betterAuth } from "better-auth";
import { getSessionCookie } from "better-auth/cookies";
import {
  Config,
  ConfigProvider,
  Context,
  DateTime,
  Effect,
  Layer,
  Option,
  Redacted,
  Schema,
} from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { Pool } from "pg";
import {
  AnonymousUserSchema,
  ServiceUnavailableError,
  UserId,
  UserSchema,
  UserRole,
  type Viewer,
  UserWithSubscriptionSchema,
} from "@repo/domain";
import { findActiveSubscriptionForUser } from "./queries/subscriptions";
import { Database } from "./database";

export const createBetterAuth = (options: {
  readonly pool: Pool;
  readonly secret: string;
  readonly baseURL: string;
  readonly trustedOrigins: ReadonlyArray<string>;
}) =>
  betterAuth({
    database: options.pool,
    secret: options.secret,
    baseURL: options.baseURL,
    basePath: "/api/auth",
    trustedOrigins: [...options.trustedOrigins],
    emailAndPassword: {
      enabled: true,
    },
    user: {
      modelName: "users",
      fields: {
        name: "display_name",
        emailVerified: "email_verified",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
      additionalFields: {
        role: {
          type: "string",
          required: true,
          defaultValue: "member",
          // Clients cannot supply or escalate role during sign-up or profile updates.
          input: false,
        },
      },
    },
    session: {
      modelName: "auth_sessions",
      fields: {
        expiresAt: "expires_at",
        token: "token",
        createdAt: "created_at",
        updatedAt: "updated_at",
        ipAddress: "ip_address",
        userAgent: "user_agent",
        userId: "user_id",
      },
    },
    account: {
      modelName: "auth_accounts",
      fields: {
        accountId: "account_id",
        providerId: "provider_id",
        userId: "user_id",
        accessToken: "access_token",
        refreshToken: "refresh_token",
        idToken: "id_token",
        accessTokenExpiresAt: "access_token_expires_at",
        refreshTokenExpiresAt: "refresh_token_expires_at",
        scope: "scope",
        password: "password",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
    },
    verification: {
      modelName: "auth_verifications",
      fields: {
        identifier: "identifier",
        value: "value",
        expiresAt: "expires_at",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
    },
  });

export interface AuthSessionShape {
  readonly resolveCurrentUser: (
    headers: Headers,
  ) => Effect.Effect<Viewer, ServiceUnavailableError, Database>;
  readonly handleRequest: (
    request: Request,
  ) => Effect.Effect<Response, ServiceUnavailableError>;
}

export class AuthSession extends Context.Service<
  AuthSession,
  AuthSessionShape
>()("@repo/db/AuthSession") {}

const decodeUserId = Schema.decodeUnknownSync(UserId);
const decodeUserRole = Schema.decodeUnknownSync(UserRole);

export const hasSessionCookie = (headers: Headers): boolean =>
  getSessionCookie(headers) !== null;

export const makeAuthSessionLayer = (options: {
  readonly connectionString: string;
  readonly secret: string;
  readonly baseURL: string;
  readonly trustedOrigins: ReadonlyArray<string>;
}): Layer.Layer<AuthSession, ServiceUnavailableError> =>
  Layer.effect(
    AuthSession,
    Effect.gen(function* () {
      const pool = yield* Effect.acquireRelease(
        Effect.sync(
          () =>
            new Pool({ connectionString: options.connectionString, max: 1 }),
        ),
        (pgPool) => Effect.promise(() => pgPool.end()),
      );

      const auth = createBetterAuth({
        pool,
        secret: options.secret,
        baseURL: options.baseURL,
        trustedOrigins: options.trustedOrigins,
      });

      return {
        resolveCurrentUser: (headers) =>
          Effect.gen(function* () {
            const session = yield* Effect.tryPromise({
              try: () => auth.api.getSession({ headers }),
              catch: () =>
                new ServiceUnavailableError({
                  message: "Session verification unavailable.",
                }),
            });

            if (!session) {
              return AnonymousUserSchema.make({});
            }

            const rawRole: unknown =
              "role" in session.user ? session.user.role : "member";
            const userId = yield* Effect.try({
              try: () => decodeUserId(session.user.id),
              catch: () =>
                new ServiceUnavailableError({
                  message: "Invalid session user ID.",
                }),
            });
            const role = yield* Effect.try({
              try: () => decodeUserRole(rawRole),
              catch: () =>
                new ServiceUnavailableError({
                  message: "Invalid session user role.",
                }),
            });

            const now = yield* DateTime.nowAsDate;
            const subscription = yield* findActiveSubscriptionForUser(
              userId,
              now,
            ).pipe(
              Effect.catchTag("DatabaseConnectionError", (error) =>
                Effect.fail(
                  new ServiceUnavailableError({ message: error.message }),
                ),
              ),
            );

            if (Option.isSome(subscription)) {
              return UserWithSubscriptionSchema.make({
                id: userId,
                email: session.user.email,
                displayName: session.user.name,
                role,
                createdAt: new Date(session.user.createdAt),
                activeSubscription: subscription.value,
              });
            }

            return UserSchema.make({
              id: userId,
              email: session.user.email,
              displayName: session.user.name,
              role,
              createdAt: new Date(session.user.createdAt),
            });
          }),

        handleRequest: (request) =>
          Effect.tryPromise({
            try: () => auth.handler(request),
            catch: () =>
              new ServiceUnavailableError({
                message: "Authentication handler unavailable.",
              }),
          }),
      };
    }),
  );

const DEV_DEFAULT_AUTH_SECRET =
  "local-dev-better-auth-secret-way-of-water-32chars";

const nonEmptyStringConfig = (key: string) =>
  Config.option(Config.String(key)).pipe(
    Config.map(Option.filter((value) => value.trim().length > 0)),
  );

export const makeAuthSessionLayerFromEnv = (options: {
  readonly connectionString: string;
  readonly env: unknown;
  readonly defaultBaseURL: string;
  readonly defaultTrustedOrigins?: ReadonlyArray<string>;
}): Layer.Layer<AuthSession, ServiceUnavailableError> =>
  Layer.unwrap(
    Effect.gen(function* () {
      const environment = yield* nonEmptyStringConfig("ENVIRONMENT");
      const configuredSecret = yield* Config.option(
        Config.Redacted("BETTER_AUTH_SECRET"),
      );
      const nonEmptySecret = Option.filter(
        configuredSecret,
        (secret) => Redacted.value(secret).trim().length > 0,
      );
      const configuredBaseURL = yield* nonEmptyStringConfig("BETTER_AUTH_URL");
      const configuredCorsOrigin = yield* nonEmptyStringConfig("CORS_ORIGIN");

      const isProduction = Option.contains(environment, "production");
      if (isProduction && Option.isNone(nonEmptySecret)) {
        return yield* new ServiceUnavailableError({
          message: "BETTER_AUTH_SECRET is not configured.",
        });
      }

      const secret = Option.match(nonEmptySecret, {
        onNone: () => DEV_DEFAULT_AUTH_SECRET,
        onSome: Redacted.value,
      });

      const baseURL = Option.getOrElse(
        configuredBaseURL,
        () => options.defaultBaseURL,
      );
      const corsOrigin = Option.getOrElse(configuredCorsOrigin, () => baseURL);
      const trustedOrigins = Array.from(
        new Set([
          baseURL,
          ...(options.defaultTrustedOrigins ?? []),
          ...corsOrigin
            .split(",")
            .map((origin) => origin.trim())
            .filter(Boolean),
        ]),
      );

      return makeAuthSessionLayer({
        connectionString: options.connectionString,
        secret,
        baseURL,
        trustedOrigins,
      });
    }).pipe(
      Effect.provide(
        ConfigProvider.layer(ConfigProvider.fromUnknown(options.env)),
      ),
      Effect.mapError((error) =>
        error instanceof ServiceUnavailableError
          ? error
          : new ServiceUnavailableError({
              message: "Authentication configuration is invalid.",
            }),
      ),
    ),
  );

export const toWebHeaders = (
  headersRecord: Readonly<Record<string, string | undefined>>,
): Headers => {
  const headers = new Headers();
  for (const [key, value] of Object.entries(headersRecord)) {
    if (value !== undefined) {
      headers.set(key, value);
    }
  }
  return headers;
};

export const makeAuthHttpRoute = (
  auth: Layer.Layer<AuthSession, ServiceUnavailableError>,
) =>
  HttpRouter.add(
    "*",
    "/api/auth/*",
    Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      const webRequest = yield* HttpServerRequest.toWeb(request).pipe(
        Effect.mapError(
          () =>
            new ServiceUnavailableError({ message: "Invalid auth request." }),
        ),
      );
      const authSession = yield* AuthSession;
      const webResponse = yield* authSession.handleRequest(webRequest);
      return HttpServerResponse.fromWeb(webResponse);
    }).pipe(
      Effect.provide(auth, { local: true }),
      Effect.catch((error) =>
        Effect.succeed(
          HttpServerResponse.jsonUnsafe(
            { _tag: error._tag, message: error.message },
            { status: 503 },
          ),
        ),
      ),
    ),
  );
