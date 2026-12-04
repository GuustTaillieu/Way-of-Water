import { Schema as S } from "effect"

export class UserCreationError extends S.TaggedError<UserCreationError>()(
  "UserCreationError",
  {
    email: S.String,
    name: S.String,
  },
  { httpApiStatus: 400 }
) {}

export class UserNotFoundError extends S.TaggedError<UserNotFoundError>()(
  "UserNotFoundError",
  {
    id: S.String,
    message: S.String,
  },
  { httpApiStatus: 404 }
) {}
