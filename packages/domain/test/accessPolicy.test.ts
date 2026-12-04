import { describe, expect, it } from "bun:test"
import { Schema } from "effect"
import {
  evaluateVideoAccess,
  evaluateViewerEntitlements,
  PlanId,
  StreamAssetId,
  SubscriptionId,
  toCatalogVideoItem,
  TopicId,
  UserId,
  VideoId,
  type DomainSubscription,
  type DomainUser,
  type VideoWithPlans,
  type Viewer,
} from "../src"

const decodeUserId = Schema.decodeUnknownSync(UserId)
const decodePlanId = Schema.decodeUnknownSync(PlanId)
const decodeSubscriptionId = Schema.decodeUnknownSync(SubscriptionId)
const decodeTopicId = Schema.decodeUnknownSync(TopicId)
const decodeVideoId = Schema.decodeUnknownSync(VideoId)
const decodeStreamAssetId = Schema.decodeUnknownSync(StreamAssetId)

const now = new Date("2026-12-01T12:00:00.000Z")

const memberUser: DomainUser = {
  id: decodeUserId("user-1"),
  email: "member@example.com",
  displayName: "Calm Practitioner",
  role: "member",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
}

const memberViewer: Viewer = { kind: "member", user: memberUser }
const guestViewer: Viewer = { kind: "guest" }

const makeVideo = (overrides: {
  readonly publishStatus?: "draft" | "published"
  readonly allowGuest?: boolean
  readonly requiredPlanIds?: ReadonlyArray<string>
}): VideoWithPlans => ({
  video: {
    id: decodeVideoId("vid-1"),
    topicId: decodeTopicId("taoist-flow"),
    uploadedByUserId: decodeUserId("owner-1"),
    slug: "morning-softness",
    title: "Morning Softness",
    description: "Unhurried Taoist flow.",
    durationSeconds: 900,
    thumbnailUrl: "https://cdn.example.com/thumb.jpg",
    streamAssetId: decodeStreamAssetId("secret-bunny-guid-123"),
    publishStatus: overrides.publishStatus ?? "published",
    allowGuest: overrides.allowGuest ?? false,
    viewCount: 12,
    createdAt: new Date("2026-11-01T00:00:00.000Z"),
    publishedAt:
      (overrides.publishStatus ?? "published") === "published"
        ? new Date("2026-11-02T00:00:00.000Z")
        : null,
  },
  requiredPlanIds: (overrides.requiredPlanIds ?? ["spirit", "soul"]).map((id) =>
    decodePlanId(id)
  ),
})

const makeSubscription = (overrides: {
  readonly userId?: string
  readonly planId?: string
  readonly startsAt?: Date
  readonly expiresAt?: Date
}): DomainSubscription => ({
  id: decodeSubscriptionId("sub-1"),
  userId: decodeUserId(overrides.userId ?? "user-1"),
  planId: decodePlanId(overrides.planId ?? "spirit"),
  startsAt: overrides.startsAt ?? new Date("2026-11-01T00:00:00.000Z"),
  expiresAt: overrides.expiresAt ?? new Date("2027-01-01T00:00:00.000Z"),
  source: "stripe",
  externalRef: "cs_test_1",
  createdAt: new Date("2026-11-01T00:00:00.000Z"),
})

describe("domain/accessPolicy", () => {
  it("denies draft videos regardless of guest flag or active subscription", () => {
    const draftGuest = makeVideo({ publishStatus: "draft", allowGuest: true })
    const sub = makeSubscription({ planId: "soul" })

    expect(evaluateVideoAccess(draftGuest, guestViewer, [], now)).toEqual({
      canAccess: false,
      reason: "not_published",
    })
    expect(evaluateVideoAccess(draftGuest, memberViewer, [sub], now)).toEqual({
      canAccess: false,
      reason: "not_published",
    })
  })

  it("allows published guest-open videos for both guests and members", () => {
    const openVideo = makeVideo({ publishStatus: "published", allowGuest: true })

    expect(evaluateVideoAccess(openVideo, guestViewer, [], now)).toEqual({
      canAccess: true,
      reason: "guest_allowed",
    })
    expect(evaluateVideoAccess(openVideo, memberViewer, [], now)).toEqual({
      canAccess: true,
      reason: "guest_allowed",
    })
  })

  it("requires sign-in for guests on member-only published videos", () => {
    const memberVideo = makeVideo({ publishStatus: "published", allowGuest: false })

    expect(evaluateVideoAccess(memberVideo, guestViewer, [], now)).toEqual({
      canAccess: false,
      reason: "sign_in_required",
    })
  })

  it("grants video access to both Spirit and Soul subscribers", () => {
    const video = makeVideo({ requiredPlanIds: ["spirit", "soul"] })

    expect(
      evaluateVideoAccess(video, memberViewer, [makeSubscription({ planId: "spirit" })], now)
    ).toEqual({ canAccess: true, reason: "active_subscription" })

    expect(
      evaluateVideoAccess(video, memberViewer, [makeSubscription({ planId: "soul" })], now)
    ).toEqual({ canAccess: true, reason: "active_subscription" })
  })

  it("evaluates Spirit vs Soul vs free member vs guest entitlements", () => {
    expect(evaluateViewerEntitlements(guestViewer, [], now)).toEqual({
      tier: "guest",
      canWatchAllPublishedVideos: false,
      canMessageOwners: false,
      canBookOwnerMeetings: false,
    })

    expect(
      evaluateViewerEntitlements(
        memberViewer,
        [makeSubscription({ planId: "soul", expiresAt: now })],
        now
      )
    ).toEqual({
      tier: "free_member",
      canWatchAllPublishedVideos: false,
      canMessageOwners: false,
      canBookOwnerMeetings: false,
    })

    expect(
      evaluateViewerEntitlements(memberViewer, [makeSubscription({ planId: "spirit" })], now)
    ).toEqual({
      tier: "spirit",
      canWatchAllPublishedVideos: true,
      canMessageOwners: false,
      canBookOwnerMeetings: false,
    })

    expect(
      evaluateViewerEntitlements(memberViewer, [makeSubscription({ planId: "soul" })], now)
    ).toEqual({
      tier: "soul",
      canWatchAllPublishedVideos: true,
      canMessageOwners: true,
      canBookOwnerMeetings: true,
    })
  })

  it("never serializes streamAssetId into CatalogVideoItem", () => {
    const video = makeVideo({ allowGuest: true })
    const item = toCatalogVideoItem(video, { canAccess: true, reason: "guest_allowed" })

    expect("streamAssetId" in item).toBe(false)
    expect(JSON.stringify(item)).not.toContain("secret-bunny-guid-123")
  })
})
