import { Effect, Schema } from "effect"
import {
  evaluateVideoAccess,
  evaluateViewerEntitlements,
  NotFoundError,
  PlanId,
  PublishStatus,
  StreamAssetId,
  SubscriptionId,
  SubscriptionSource,
  toCatalogVideoItem,
  TopicId,
  TopicSchema,
  UserId,
  VideoId,
  type DomainSubscription,
  type VideoWithPlans,
  type Viewer,
} from "@repo/domain"
import { Database } from "../database.js"

const videoWithPlansRow = Schema.Struct({
  id: VideoId,
  topicId: TopicId,
  uploadedByUserId: UserId,
  slug: Schema.String,
  title: Schema.String,
  description: Schema.String,
  durationSeconds: Schema.Int,
  thumbnailUrl: Schema.String,
  streamAssetId: StreamAssetId,
  publishStatus: PublishStatus,
  allowGuest: Schema.Boolean,
  viewCount: Schema.Int,
  createdAt: Schema.Date,
  publishedAt: Schema.NullOr(Schema.Date),
  requiredPlanIds: Schema.Array(PlanId),
})

const subscriptionRow = Schema.Struct({
  id: SubscriptionId,
  userId: UserId,
  planId: PlanId,
  startsAt: Schema.Date,
  expiresAt: Schema.Date,
  source: SubscriptionSource,
  externalRef: Schema.String,
  createdAt: Schema.Date,
})

const decodeTopics = Schema.decodeUnknownEffect(Schema.Array(TopicSchema))
const decodeTopic = Schema.decodeUnknownEffect(TopicSchema)
const decodeVideos = Schema.decodeUnknownEffect(Schema.Array(videoWithPlansRow))
const decodeSubscriptions = Schema.decodeUnknownEffect(Schema.Array(subscriptionRow))

const toVideoWithPlans = (row: typeof videoWithPlansRow.Type): VideoWithPlans => ({
  video: {
    id: row.id,
    topicId: row.topicId,
    uploadedByUserId: row.uploadedByUserId,
    slug: row.slug,
    title: row.title,
    description: row.description,
    durationSeconds: row.durationSeconds,
    thumbnailUrl: row.thumbnailUrl,
    streamAssetId: row.streamAssetId,
    publishStatus: row.publishStatus,
    allowGuest: row.allowGuest,
    viewCount: row.viewCount,
    createdAt: row.createdAt,
    publishedAt: row.publishedAt,
  },
  requiredPlanIds: row.requiredPlanIds,
})

export const findAllTopics = Effect.gen(function* () {
  const sql = yield* Database
  const rows = yield* sql`
    SELECT id, slug, name, description
    FROM topics
    ORDER BY name ASC
  `
  return yield* decodeTopics(rows)
}).pipe(Effect.orDie)

export const findTopicBySlug = (slug: string) =>
  Effect.gen(function* () {
    const sql = yield* Database
    const rows = yield* sql`
      SELECT id, slug, name, description
      FROM topics
      WHERE slug = ${slug}
    `.pipe(Effect.orDie)

    if (rows.length === 0) {
      return yield* new NotFoundError({ resource: "topic", id: slug })
    }
    return yield* decodeTopic(rows[0]).pipe(Effect.orDie)
  })

export const findPublishedVideos = (topicId?: TopicId) =>
  Effect.gen(function* () {
    const sql = yield* Database
    const rows =
      topicId !== undefined
        ? yield* sql`
            SELECT
              v.id,
              v.topic_id AS "topicId",
              v.uploaded_by_user_id AS "uploadedByUserId",
              v.slug,
              v.title,
              v.description,
              v.duration_seconds AS "durationSeconds",
              v.thumbnail_url AS "thumbnailUrl",
              v.stream_asset_id AS "streamAssetId",
              v.publish_status AS "publishStatus",
              v.allow_guest AS "allowGuest",
              v.view_count AS "viewCount",
              v.created_at AS "createdAt",
              v.published_at AS "publishedAt",
              COALESCE(
                ARRAY_AGG(vpa.plan_id ORDER BY vpa.plan_id) FILTER (WHERE vpa.plan_id IS NOT NULL),
                ARRAY[]::TEXT[]
              ) AS "requiredPlanIds"
            FROM videos v
            LEFT JOIN video_plan_access vpa ON vpa.video_id = v.id
            WHERE v.publish_status = 'published' AND v.topic_id = ${topicId}
            GROUP BY v.id
            ORDER BY v.published_at DESC NULLS LAST, v.created_at DESC
          `
        : yield* sql`
            SELECT
              v.id,
              v.topic_id AS "topicId",
              v.uploaded_by_user_id AS "uploadedByUserId",
              v.slug,
              v.title,
              v.description,
              v.duration_seconds AS "durationSeconds",
              v.thumbnail_url AS "thumbnailUrl",
              v.stream_asset_id AS "streamAssetId",
              v.publish_status AS "publishStatus",
              v.allow_guest AS "allowGuest",
              v.view_count AS "viewCount",
              v.created_at AS "createdAt",
              v.published_at AS "publishedAt",
              COALESCE(
                ARRAY_AGG(vpa.plan_id ORDER BY vpa.plan_id) FILTER (WHERE vpa.plan_id IS NOT NULL),
                ARRAY[]::TEXT[]
              ) AS "requiredPlanIds"
            FROM videos v
            LEFT JOIN video_plan_access vpa ON vpa.video_id = v.id
            WHERE v.publish_status = 'published'
            GROUP BY v.id
            ORDER BY v.published_at DESC NULLS LAST, v.created_at DESC
          `

    const decoded = yield* decodeVideos(rows)
    return decoded.map(toVideoWithPlans)
  }).pipe(Effect.orDie)

export const findActiveSubscriptionsForUser = (userId: UserId, at: Date) =>
  Effect.gen(function* () {
    const sql = yield* Database
    const rows = yield* sql`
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
    `
    const decoded: ReadonlyArray<DomainSubscription> = yield* decodeSubscriptions(rows)
    return decoded
  }).pipe(Effect.orDie)

export const listCatalogVideosForViewer = (viewer: Viewer, topicSlug?: string) =>
  Effect.gen(function* () {
    const now = yield* Effect.clockWith((clock) => clock.currentTimeMillis).pipe(
      Effect.map((ms) => new Date(ms))
    )

    const topicId = topicSlug ? (yield* findTopicBySlug(topicSlug)).id : undefined
    const videos = yield* findPublishedVideos(topicId)
    const subscriptions =
      viewer.kind === "member" ? yield* findActiveSubscriptionsForUser(viewer.user.id, now) : []

    return videos.flatMap((videoWithPlans) => {
      const decision = evaluateVideoAccess(videoWithPlans, viewer, subscriptions, now)
      if (decision.reason === "not_published") {
        return []
      }
      return [
        toCatalogVideoItem(videoWithPlans, {
          canAccess: decision.canAccess,
          reason: decision.reason,
        }),
      ]
    })
  })

export const getEntitlementsForViewer = (viewer: Viewer) =>
  Effect.gen(function* () {
    const now = yield* Effect.clockWith((clock) => clock.currentTimeMillis).pipe(
      Effect.map((ms) => new Date(ms))
    )
    const subscriptions =
      viewer.kind === "member" ? yield* findActiveSubscriptionsForUser(viewer.user.id, now) : []
    return evaluateViewerEntitlements(viewer, subscriptions, now)
  })
