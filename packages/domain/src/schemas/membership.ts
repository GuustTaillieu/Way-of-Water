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
  startsAt: S.String,
  expiresAt: S.String,
  source: SubscriptionSource,
  externalRef: S.String,
  createdAt: S.String,
})
export type SubscriptionDto = typeof SubscriptionSchema.Type

export const SubscriptionGiftSchema = S.Struct({
  subscriptionId: SubscriptionId,
  giftedByUserId: UserId,
  reason: S.String,
  createdAt: S.String,
})
export type SubscriptionGiftDto = typeof SubscriptionGiftSchema.Type

export const GiftSubscriptionPayloadSchema = S.Struct({
  userId: UserId,
  planId: PlanId,
  startsAt: S.String,
  expiresAt: S.String,
  reason: S.String,
})
export type GiftSubscriptionPayload = typeof GiftSubscriptionPayloadSchema.Type

export const ViewerTiers = ["guest", "free_member", "spirit", "soul"] as const
export const ViewerTier = S.Literals(ViewerTiers)
export type ViewerTier = typeof ViewerTier.Type

export const ViewerEntitlementsSchema = S.Struct({
  tier: ViewerTier,
  canWatchAllPublishedVideos: S.Boolean,
  canMessageOwners: S.Boolean,
  canBookOwnerMeetings: S.Boolean,
})
export type ViewerEntitlements = typeof ViewerEntitlementsSchema.Type
