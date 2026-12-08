import { describe, expect, it } from "bun:test";
import { Context, Effect, Exit, Schema } from "effect";
import {
  AnonymousUserSchema,
  authorize,
  can,
  checkPolicy,
  PlanId,
  PolicyAction,
  RequiredPolicy,
  StreamAssetId,
  SubscriptionId,
  TopicId,
  toListVideoResponse,
  toPublicVideo,
  UserId,
  UserRole,
  UserSchema,
  UserWithSubscriptionSchema,
  VideoId,
  type Subscription,
  type Video,
} from "../src";

const decodeUserId = Schema.decodeUnknownSync(UserId);
const decodePlanId = Schema.decodeUnknownSync(PlanId);
const decodeSubscriptionId = Schema.decodeUnknownSync(SubscriptionId);
const decodeTopicId = Schema.decodeUnknownSync(TopicId);
const decodeVideoId = Schema.decodeUnknownSync(VideoId);
const decodeStreamAssetId = Schema.decodeUnknownSync(StreamAssetId);

const guestViewer = AnonymousUserSchema.make({});

const makeUser = (role: UserRole = "member", id = "user-1") =>
  UserSchema.make({
    id: decodeUserId(id),
    email: `${id}@example.com`,
    displayName: "Member",
    role,
    createdAt: new Date("2026-10-01T00:00:00.000Z"),
  });

const makeSubscription = (plan: string): Subscription => ({
  id: decodeSubscriptionId("11111111-1111-4111-8111-111111111111"),
  userId: decodeUserId("user-1"),
  planId: decodePlanId(plan),
  startsAt: new Date("2026-11-01T00:00:00.000Z"),
  expiresAt: new Date("2026-12-01T00:00:00.000Z"),
  source: "stripe",
  externalRef: "cs_test_1",
  createdAt: new Date("2026-11-01T00:00:00.000Z"),
});

const makeSubscribedViewer = (plan: string, role: UserRole = "member") =>
  UserWithSubscriptionSchema.make({
    id: decodeUserId("user-1"),
    email: "user-1@example.com",
    displayName: "Member",
    role,
    createdAt: new Date("2026-10-01T00:00:00.000Z"),
    activeSubscription: makeSubscription(plan),
  });

const makeVideo = (overrides: Partial<Video> = {}): Video => ({
  id: decodeVideoId("video-1"),
  topicId: decodeTopicId("topic-1"),
  slug: "morning-breathwork",
  title: "Morning Breathwork",
  description: "Guided breathing session",
  streamAssetId: decodeStreamAssetId("secret-bunny-guid-123"),
  durationSeconds: 900,
  thumbnailUrl: "https://cdn.example.com/thumb.jpg",
  publishStatus: "published",
  viewCount: 12,
  publishedAt: new Date("2026-11-02T00:00:00.000Z"),
  allowGuest: false,
  requiredPlanIds: [decodePlanId("spirit"), decodePlanId("soul")],
  ...overrides,
});

describe("domain/accessPolicy", () => {
  it("enforces video publish status, guest flag, and plan grants via PolicyAction.VideoWatch", async () => {
    const draftGuest = makeVideo({ publishStatus: "draft", allowGuest: true });
    const guestOpen = makeVideo({
      publishStatus: "published",
      allowGuest: true,
    });
    const spiritOnly = makeVideo({ requiredPlanIds: [decodePlanId("spirit")] });

    expect(can(guestViewer, PolicyAction.VideoWatch({ video: draftGuest }))).toBe(false);
    expect(can(makeSubscribedViewer("soul"), PolicyAction.VideoWatch({ video: draftGuest }))).toBe(false);

    expect(can(guestViewer, PolicyAction.VideoWatch({ video: guestOpen }))).toBe(true);
    expect(can(makeUser(), PolicyAction.VideoWatch({ video: guestOpen }))).toBe(true);

    expect(can(guestViewer, PolicyAction.VideoWatch({ video: spiritOnly }))).toBe(false);
    expect(can(makeUser(), PolicyAction.VideoWatch({ video: spiritOnly }))).toBe(false);
    expect(can(makeSubscribedViewer("spirit"), PolicyAction.VideoWatch({ video: spiritOnly }))).toBe(true);
    expect(can(makeSubscribedViewer("soul"), PolicyAction.VideoWatch({ video: spiritOnly }))).toBe(false);

    const denied = await Effect.runPromiseExit(
      authorize(makeUser(), PolicyAction.VideoWatch({ video: spiritOnly })),
    );
    expect(Exit.isFailure(denied)).toBe(true);

    const allowed = await Effect.runPromiseExit(
      authorize(makeSubscribedViewer("spirit"), PolicyAction.VideoWatch({ video: spiritOnly })),
    );
    expect(Exit.isSuccess(allowed)).toBe(true);
  });

  it("evaluates role and ownership permissions with can and authorize", async () => {
    const member = makeUser("member", "user-1");
    const otherMember = makeUser("member", "user-2");
    const admin = makeUser("admin", "user-admin");
    const owner = makeUser("owner", "user-owner");

    expect(can(guestViewer, PolicyAction.AdminGiftSub())).toBe(false);
    expect(can(member, PolicyAction.AdminGiftSub())).toBe(false);
    expect(can(admin, PolicyAction.AdminGiftSub())).toBe(true);
    expect(can(owner, PolicyAction.TopicCreate())).toBe(true);

    expect(can(member, PolicyAction.MessageDelete({ authorId: member.id }))).toBe(true);
    expect(can(otherMember, PolicyAction.MessageDelete({ authorId: member.id }))).toBe(false);
    expect(can(admin, PolicyAction.MessageDelete({ authorId: member.id }))).toBe(true);

    const denied = await Effect.runPromiseExit(
      authorize(member, PolicyAction.AdminGiftSub()),
    );
    expect(Exit.isFailure(denied)).toBe(true);

    const allowed = await Effect.runPromiseExit(
      authorize(admin, PolicyAction.AdminGiftSub()),
    );
    expect(Exit.isSuccess(allowed)).toBe(true);
  });

  it("enforces RequiredPolicy endpoint annotations with 401 vs 403", async () => {
    const member = makeUser("member", "user-1");
    const admin = makeUser("admin", "user-admin");
    const annotations = Context.add(
      Context.empty(),
      RequiredPolicy,
      PolicyAction.TopicCreate(),
    );

    const noPolicyGuest = await Effect.runPromiseExit(
      checkPolicy(guestViewer, Context.empty()),
    );
    expect(Exit.isFailure(noPolicyGuest)).toBe(true);
    if (Exit.isFailure(noPolicyGuest)) {
      expect(noPolicyGuest.cause.reasons[0]).toMatchObject({
        _tag: "Fail",
        error: { _tag: "UnauthorizedError" },
      });
    }

    const noPolicyMember = await Effect.runPromiseExit(
      checkPolicy(member, Context.empty()),
    );
    expect(Exit.isSuccess(noPolicyMember)).toBe(true);
    if (Exit.isSuccess(noPolicyMember)) {
      expect(noPolicyMember.value).toEqual(member);
    }

    const guestResult = await Effect.runPromiseExit(
      checkPolicy(guestViewer, annotations),
    );
    expect(Exit.isFailure(guestResult)).toBe(true);
    if (Exit.isFailure(guestResult)) {
      expect(guestResult.cause.reasons[0]).toMatchObject({
        _tag: "Fail",
        error: { _tag: "UnauthorizedError" },
      });
    }

    const memberResult = await Effect.runPromiseExit(
      checkPolicy(member, annotations),
    );
    expect(Exit.isFailure(memberResult)).toBe(true);
    if (Exit.isFailure(memberResult)) {
      expect(memberResult.cause.reasons[0]).toMatchObject({
        _tag: "Fail",
        error: { _tag: "ForbiddenError" },
      });
    }

    const adminResult = await Effect.runPromiseExit(
      checkPolicy(admin, annotations),
    );
    expect(Exit.isSuccess(adminResult)).toBe(true);
  });

  it("never exposes streamAssetId in public video summaries or list items", () => {
    const video = makeVideo();
    const summary = toPublicVideo(video);
    const listItem = toListVideoResponse(video, true);

    expect("streamAssetId" in summary).toBe(false);
    expect("streamAssetId" in listItem).toBe(false);
    expect(listItem.canAccess).toBe(true);
    expect(listItem.id).toBe(video.id);
  });
});
