import { Effect, Schema } from "effect"
import { Atom } from "effect/reactivity"
import { viewerAtom } from "@/features/auth/atoms/viewer"
import { authClient } from "@/lib/auth-client"

export class AuthActionError extends Schema.TaggedError<AuthActionError>()(
  "AuthActionError",
  { message: Schema.String }
) {}

export type AuthAction =
  | { readonly kind: "signIn"; readonly email: string; readonly password: string }
  | {
      readonly kind: "signUp"
      readonly name: string
      readonly email: string
      readonly password: string
    }
  | { readonly kind: "signOut" }

export const authActionAtom = Atom.fn<AuthAction>()((action, get) =>
  Effect.gen(function* () {
    switch (action.kind) {
      case "signIn": {
        const result = yield* Effect.tryPromise({
          try: () =>
            authClient.signIn.email({
              email: action.email.trim(),
              password: action.password,
            }),
          catch: () =>
            new AuthActionError({
              message: "Unable to reach the authentication server.",
            }),
        })
        if (result.error) {
          return yield* new AuthActionError({
            message: result.error.message ?? "Unable to sign in.",
          })
        }
        get.refresh(viewerAtom)
        return
      }
      case "signUp": {
        const result = yield* Effect.tryPromise({
          try: () =>
            authClient.signUp.email({
              name: action.name.trim(),
              email: action.email.trim(),
              password: action.password,
            }),
          catch: () =>
            new AuthActionError({
              message: "Unable to reach the authentication server.",
            }),
        })
        if (result.error) {
          return yield* new AuthActionError({
            message: result.error.message ?? "Unable to create account.",
          })
        }
        get.refresh(viewerAtom)
        return
      }
      case "signOut": {
        const result = yield* Effect.tryPromise({
          try: () => authClient.signOut(),
          catch: () =>
            new AuthActionError({
              message: "Unable to reach the authentication server.",
            }),
        })
        if (result.error) {
          return yield* new AuthActionError({
            message: result.error.message ?? "Unable to sign out.",
          })
        }
        get.refresh(viewerAtom)
        return
      }
    }
  })
)
