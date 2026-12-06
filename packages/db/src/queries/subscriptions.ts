import { Effect, Option, Schema } from "effect";
import {
  PlanId,
  type Subscription,
  SubscriptionId,
  SubscriptionSource,
  UserId,
} from "@repo/domain";
import { Database } from "../database.js";
import { withDbQueryError } from "../sqlError.js";

export const findActiveSubscriptionForUser = (userId: UserId, at: Date) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(sql`
      SELECT
        id,
        user_id AS "userId",
        plan_id AS "planId",
        starts_at AS "startsAt",
        expires_at AS "expiresAt",
        source,
        external_ref AS "externalRef",
        created_at AS "createdAt"
      FROM subscriptions
      WHERE user_id = ${userId}
        AND starts_at <= ${at}
        AND expires_at > ${at}
      ORDER BY expires_at DESC
      LIMIT 1
    `);
    const decoded = yield* decodeSubscriptions(rows).pipe(Effect.orDie);
    const [first] = decoded;

    return first ? Option.some(first) : Option.none<Subscription>();
  });

const subscriptionRow = Schema.Struct({
  id: SubscriptionId,
  userId: UserId,
  planId: PlanId,
  startsAt: Schema.Date,
  expiresAt: Schema.Date,
  source: SubscriptionSource,
  externalRef: Schema.String,
  createdAt: Schema.Date,
});

const decodeSubscriptions = Schema.decodeUnknownEffect(
  Schema.Array(subscriptionRow),
);
