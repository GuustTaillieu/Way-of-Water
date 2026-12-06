import { Effect, Schema } from "effect";
import type { SqlClient } from "effect/sql";
import {
  type CreateTopicPayload,
  type DeleteTopicPayload,
  type GetTopicBySlugPayload,
  type ListTopicsPayload,
  NotFoundError,
  TopicSchema,
  type UpdateTopicPayload,
} from "@repo/domain";
import { Database } from "../database.js";
import { withDbConflictOrError, withDbQueryError } from "../sqlError.js";

export const listTopics = ({ page = 0, limit = 20 }: ListTopicsPayload = {}) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(sql`
      SELECT ${columns(sql)}
      FROM topics
      ORDER BY name ASC
      LIMIT ${limit}
      OFFSET ${page * limit}
    `);
    return yield* decodeTopics(rows).pipe(Effect.orDie);
  });

export const getTopicBySlug = ({ slug }: GetTopicBySlugPayload) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(sql`
      SELECT ${columns(sql)}
      FROM topics
      WHERE slug = ${slug}
    `);

    if (rows.length > 0) {
      return yield* decodeTopic(rows[0]).pipe(Effect.orDie);
    }

    return yield* new NotFoundError({ id: slug, resource: "topic" });
  });

export const createTopic = ({ slug, name, description }: CreateTopicPayload) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const id = yield* Effect.sync(() => crypto.randomUUID());
    const rows = yield* withDbConflictOrError(
      `Topic slug "${slug}" already exists.`,
    )(sql`
      INSERT INTO topics (id, slug, name, description)
      VALUES (${id}, ${slug}, ${name}, ${description})
      RETURNING ${columns(sql)}
    `);
    return yield* decodeTopic(rows[0]).pipe(Effect.orDie);
  });

export const updateTopic = ({
  id,
  slug,
  name,
  description,
}: UpdateTopicPayload) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbConflictOrError(
      slug
        ? `Topic slug "${slug}" already exists.`
        : "Topic conflicts with an existing topic.",
    )(sql`
      UPDATE topics
      SET
        slug = COALESCE(${slug ?? null}, slug),
        name = COALESCE(${name ?? null}, name),
        description = COALESCE(${description ?? null}, description)
      WHERE id = ${id}
      RETURNING ${columns(sql)}
    `);
    if (rows.length > 0) {
      return yield* decodeTopic(rows[0]).pipe(Effect.orDie);
    }
    return yield* new NotFoundError({ id, resource: "topic" });
  });

export const deleteTopic = ({ id }: DeleteTopicPayload) =>
  Effect.gen(function* () {
    const sql = yield* Database;
    const rows = yield* withDbQueryError(sql`
      DELETE FROM topics
      WHERE id = ${id}
      RETURNING id
    `);
    if (rows.length > 0) {
      return;
    }
    return yield* new NotFoundError({ id, resource: "topic" });
  });

const columns = (sql: SqlClient.SqlClient) => sql`id, slug, name, description`;

const decodeTopics = Schema.decodeUnknownEffect(Schema.Array(TopicSchema));
const decodeTopic = Schema.decodeUnknownEffect(TopicSchema);
