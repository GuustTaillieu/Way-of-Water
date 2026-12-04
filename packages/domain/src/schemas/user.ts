import { Context, Schema as S } from "effect"
import { UserId, UserRole } from "./common"

export const CreateUserSchema = S.Struct({
  email: S.String.pipe(
    S.check(
      S.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
        message: "Invalid email format",
      })
    )
  ),
  name: S.String.pipe(S.check(S.isMinLength(1, { message: "Name is required" }))),
})
export type CreateUser = typeof CreateUserSchema.Type

export const UserProfileSchema = S.Struct({
  id: UserId,
  email: S.String,
  displayName: S.String,
  role: UserRole,
  createdAt: S.DateFromString,
})
export type UserProfile = typeof UserProfileSchema.Type

export interface DomainUser {
  readonly id: UserId
  readonly email: string
  readonly displayName: string
  readonly role: UserRole
  readonly createdAt: Date
}

export type Viewer =
  | { readonly kind: "guest" }
  | { readonly kind: "member"; readonly user: DomainUser }

/**
 * Request-scoped viewer resolved strictly by verified auth middleware
 * (never from untrusted query/body parameters).
 */
export class CurrentViewer extends Context.Service<CurrentViewer, Viewer>()(
  "@repo/domain/CurrentViewer"
) {}
