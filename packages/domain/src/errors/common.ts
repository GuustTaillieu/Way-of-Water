import { Schema as S } from "effect"
import { PlanId, VideoId } from "../schemas/common"

/**
 * Error when database connection fails.
 *
 * HTTP Status: 503 Service Unavailable
 */
export class DatabaseConnectionError extends S.TaggedError<DatabaseConnectionError>()(
  "DatabaseConnectionError",
  { message: S.String },
  { httpApiStatus: 503 }
) {}

export class ServiceUnavailableError extends S.TaggedError<ServiceUnavailableError>()(
  "ServiceUnavailableError",
  { message: S.String },
  { httpApiStatus: 503 }
) {}

export class UnauthorizedError extends S.TaggedError<UnauthorizedError>()(
  "UnauthorizedError",
  { message: S.String },
  { httpApiStatus: 401 }
) {}

export class ForbiddenError extends S.TaggedError<ForbiddenError>()(
  "ForbiddenError",
  { message: S.String },
  { httpApiStatus: 403 }
) {}

export class SubscriptionRequiredError extends S.TaggedError<SubscriptionRequiredError>()(
  "SubscriptionRequiredError",
  {
    videoId: VideoId,
    requiredPlanIds: S.Array(PlanId),
    message: S.String,
  },
  { httpApiStatus: 403 }
) {}

export class NotFoundError extends S.TaggedError<NotFoundError>()(
  "NotFoundError",
  {
    resource: S.String,
    id: S.String,
  },
  { httpApiStatus: 404 }
) {}

export class ConflictError extends S.TaggedError<ConflictError>()(
  "ConflictError",
  { message: S.String },
  { httpApiStatus: 409 }
) {}
