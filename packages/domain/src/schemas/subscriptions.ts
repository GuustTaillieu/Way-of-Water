import { Schema as S } from "effect"
import { PlanId, SubscriptionId, SubscriptionSource, UserId } from "./common"

export const SubscriptionPlanSchema = S.Struct({
  id: PlanId,
  displayName: S.String,
  isActive: S.Boolean,
})
export type SubscriptionPlan = typeof SubscriptionPlanSchema.Type

export const SubscriptionSchema = S.Struct({
  id: SubscriptionId,
  userId: UserId,
  planId: PlanId,
  startsAt: S.DateFromString,
  expiresAt: S.DateFromString,
  source: SubscriptionSource,
  externalRef: S.String,
  createdAt: S.DateFromString,
})
export type Subscription = typeof SubscriptionSchema.Type

export const SubscriptionGiftSchema = S.Struct({
  subscriptionId: SubscriptionId,
  giftedByUserId: UserId,
  reason: S.String,
  createdAt: S.String,
})
export type SubscriptionGift = typeof SubscriptionGiftSchema.Type


// Payloads
export const GiftSubscriptionPayloadSchema = S.Struct({
  userId: UserId,
  planId: PlanId,
  startsAt: S.String,
  expiresAt: S.String,
  reason: S.String,
})
export type GiftSubscriptionPayload = typeof GiftSubscriptionPayloadSchema.Type


