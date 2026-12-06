import { Schema as S } from "effect"

export const SignupPayloadSchema = S.Struct({
  email: S.String.pipe(
    S.check(
      S.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
        message: "Invalid email format",
      })
    )
  ),
  name: S.String.pipe(S.check(S.isMinLength(1, { message: "Name is required" }))),
  password: S.String.pipe(
    S.check(S.isMinLength(8, { message: "Password must be at least 8 characters long" }))
  ),
})
export type SignupPayload = typeof SignupPayloadSchema.Type

export const SigninPayloadSchema = S.Struct({
  email: S.String.pipe(
    S.check(
      S.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
        message: "Invalid email format",
      })
    )
  ),
  password: S.String.pipe(
    S.check(S.isMinLength(8, { message: "Password must be at least 8 characters long" }))
  ),
})
export type SigninPayload = typeof SigninPayloadSchema.Type
