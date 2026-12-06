import { Effect, Schema } from "effect";
import type { SqlClient } from "effect/sql";
import {
  CurrentViewer,
  type ListVideosPayload,
  PlanId,
  PublishStatus,
  StreamAssetId,
  TopicId,
  VideoId,
  can,
  PolicyAction,
} from "@repo/domain";
import { Database } from "../database.js";
import { withDbQueryError } from "../sqlError.js";
import { toListVideoResponse } from "@repo/domain";

export const findPublishedVideos = ({
  topicId,
  page = 0,
  limit = 20,
}: ListVideosPayload = {}) =>
  Effect.gen(function* () {
    const sql = yield* Database;

    const withTopic = topicId ? sql`AND v.topic_id = ${topicId}` : sql``;
    const rows = yield* withDbQueryError(sql`
      SELECT ${columns(sql)}
      FROM videos v
      LEFT JOIN video_plan_access vpa ON vpa.video_id = v.id
      WHERE v.publish_status = 'published' ${withTopic}
      GROUP BY v.id
      ORDER BY v.published_at DESC NULLS LAST, v.created_at DESC
      LIMIT ${limit} OFFSET ${page * limit}
    `);

    return yield* decodeVideoRows(rows).pipe(Effect.orDie);
  });

export const listVideos = (payload: ListVideosPayload = {}) =>
  Effect.gen(function* () {
    const viewer = yield* CurrentViewer;
    const videos = yield* findPublishedVideos(payload);

    return videos.map((video) => {
      const canAccess = can(viewer, PolicyAction.VideoWatch({ video }));
      return toListVideoResponse(video, canAccess);
    });
  });

const columns = (sql: SqlClient.SqlClient) => sql`
  v.id,
  v.topic_id AS "topicId",
  v.slug,
  v.title,
  v.description,
  v.stream_asset_id AS "streamAssetId",
  v.duration_seconds AS "durationSeconds",
  v.thumbnail_url AS "thumbnailUrl",
  v.publish_status AS "publishStatus",
  v.view_count AS "viewCount",
  v.published_at AS "publishedAt",
  v.allow_guest AS "allowGuest",
  COALESCE(
    ARRAY_AGG(vpa.plan_id ORDER BY vpa.plan_id) FILTER (WHERE vpa.plan_id IS NOT NULL),
    ARRAY[]::TEXT[]
  ) AS "requiredPlanIds"
`;

const videoRow = Schema.Struct({
  id: VideoId,
  topicId: TopicId,
  slug: Schema.String,
  title: Schema.String,
  description: Schema.String,
  streamAssetId: StreamAssetId,
  durationSeconds: Schema.Int,
  thumbnailUrl: Schema.String,
  publishStatus: PublishStatus,
  viewCount: Schema.Int,
  publishedAt: Schema.NullOr(Schema.Date),
  allowGuest: Schema.Boolean,
  requiredPlanIds: Schema.Array(PlanId),
});

const decodeVideoRows = Schema.decodeUnknownEffect(Schema.Array(videoRow));
