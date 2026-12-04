import type {
  AccessReason,
  CatalogVideoItem,
  PlanId,
  PublicVideoSummary,
  PublishStatus,
  StreamAssetId,
  SubscriptionId,
  SubscriptionSource,
  TopicId,
  UserId,
  VideoId,
  Viewer,
  ViewerEntitlements,
} from "./schemas"

export interface DomainSubscription {
  readonly id: SubscriptionId
  readonly userId: UserId
  readonly planId: PlanId
  readonly startsAt: Date
  readonly expiresAt: Date
  readonly source: SubscriptionSource
  readonly externalRef: string
  readonly createdAt: Date
}

export interface DomainVideo {
  readonly id: VideoId
  readonly topicId: TopicId
  readonly uploadedByUserId: UserId
  readonly slug: string
  readonly title: string
  readonly description: string
  readonly durationSeconds: number
  readonly thumbnailUrl: string
  readonly streamAssetId: StreamAssetId
  readonly publishStatus: PublishStatus
  readonly allowGuest: boolean
  readonly viewCount: number
  readonly createdAt: Date
  readonly publishedAt: Date | null
}

export interface VideoWithPlans {
  readonly video: DomainVideo
  readonly requiredPlanIds: ReadonlyArray<PlanId>
}

export type VideoAccessPolicyReason = AccessReason | "not_published"

export interface VideoAccessPolicyDecision {
  readonly canAccess: boolean
  readonly reason: VideoAccessPolicyReason
}

/**
 * Checks whether a subscription is active at the given instant `[startsAt, expiresAt)`.
 */
export const isSubscriptionActiveAt = (subscription: DomainSubscription, at: Date): boolean => {
  const time = at.getTime()
  return subscription.startsAt.getTime() <= time && time < subscription.expiresAt.getTime()
}

/**
 * Evaluates membership-tier entitlements for a viewer at a given instant:
 * - Guest & free member: free published videos only
 * - Spirit Member (`spirit`): all published videos
 * - Soul Member (`soul`): all published videos + personal owner messaging & meetings
 */
export const evaluateViewerEntitlements = (
  viewer: Viewer,
  activeSubscriptions: ReadonlyArray<DomainSubscription>,
  at: Date
): ViewerEntitlements => {
  if (viewer.kind === "guest") {
    return {
      tier: "guest",
      canWatchAllPublishedVideos: false,
      canMessageOwners: false,
      canBookOwnerMeetings: false,
    }
  }

  const activePlanIds: ReadonlySet<string> = new Set(
    activeSubscriptions
      .filter(
        (subscription) =>
          subscription.userId === viewer.user.id && isSubscriptionActiveAt(subscription, at)
      )
      .map((subscription) => subscription.planId)
  )

  if (activePlanIds.has("soul")) {
    return {
      tier: "soul",
      canWatchAllPublishedVideos: true,
      canMessageOwners: true,
      canBookOwnerMeetings: true,
    }
  }

  if (activePlanIds.has("spirit")) {
    return {
      tier: "spirit",
      canWatchAllPublishedVideos: true,
      canMessageOwners: false,
      canBookOwnerMeetings: false,
    }
  }

  return {
    tier: "free_member",
    canWatchAllPublishedVideos: false,
    canMessageOwners: false,
    canBookOwnerMeetings: false,
  }
}

/**
 * Evaluates whether a viewer may access a video based on publish status,
 * guest allowance, and active subscription plan grants.
 */
export const evaluateVideoAccess = (
  videoWithPlans: VideoWithPlans,
  viewer: Viewer,
  activeSubscriptions: ReadonlyArray<DomainSubscription>,
  at: Date
): VideoAccessPolicyDecision => {
  if (videoWithPlans.video.publishStatus !== "published") {
    return { canAccess: false, reason: "not_published" }
  }

  if (videoWithPlans.video.allowGuest) {
    return { canAccess: true, reason: "guest_allowed" }
  }

  if (viewer.kind === "guest") {
    return { canAccess: false, reason: "sign_in_required" }
  }

  const activePlanIds: ReadonlySet<string> = new Set(
    activeSubscriptions
      .filter(
        (subscription) =>
          subscription.userId === viewer.user.id && isSubscriptionActiveAt(subscription, at)
      )
      .map((subscription) => subscription.planId)
  )

  const hasMatchingPlan = videoWithPlans.requiredPlanIds.some((planId) =>
    activePlanIds.has(planId)
  )

  if (hasMatchingPlan) {
    return { canAccess: true, reason: "active_subscription" }
  }

  return { canAccess: false, reason: "subscription_required" }
}

/**
 * Maps an internal `VideoWithPlans` to a public/member-safe summary.
 * Explicitly omits `streamAssetId`.
 */
export const toPublicVideoSummary = (videoWithPlans: VideoWithPlans): PublicVideoSummary => {
  const { video, requiredPlanIds } = videoWithPlans
  return {
    id: video.id,
    topicId: video.topicId,
    slug: video.slug,
    title: video.title,
    description: video.description,
    durationSeconds: video.durationSeconds,
    thumbnailUrl: video.thumbnailUrl,
    publishStatus: video.publishStatus,
    allowGuest: video.allowGuest,
    viewCount: video.viewCount,
    publishedAt: video.publishedAt ? video.publishedAt.toISOString() : null,
    requiredPlanIds: [...requiredPlanIds],
  }
}

/**
 * Maps a published `VideoWithPlans` and its evaluated policy decision into a catalog item.
 */
export const toCatalogVideoItem = (
  videoWithPlans: VideoWithPlans,
  decision: { readonly canAccess: boolean; readonly reason: AccessReason }
): CatalogVideoItem => ({
  ...toPublicVideoSummary(videoWithPlans),
  canAccess: decision.canAccess,
  accessReason: decision.reason,
})
