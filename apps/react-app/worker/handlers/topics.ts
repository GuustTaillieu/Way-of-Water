import { Effect, type Layer } from "effect";
import { TopicRpc } from "@repo/contracts/rpc";
import { TopicQueries } from "@repo/db";
import type { Database } from "@repo/db/database";
import { type DatabaseConnectionError } from "@repo/domain";

export const makeTopicHandlers = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  const withDatabase = Effect.provide(database, { local: true });

  return TopicRpc.toLayer({
    listTopics: (payload) =>
      TopicQueries.listTopics(payload).pipe(withDatabase),
    getTopicBySlug: (payload) =>
      TopicQueries.getTopicBySlug(payload).pipe(withDatabase),
    createTopic: (payload) =>
      TopicQueries.createTopic(payload).pipe(withDatabase),
    updateTopic: (payload) =>
      TopicQueries.updateTopic(payload).pipe(withDatabase),
    deleteTopic: (payload) =>
      TopicQueries.deleteTopic(payload).pipe(withDatabase),
  });
};
