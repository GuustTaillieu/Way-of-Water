import { Effect, type Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { WorkerApi } from "@repo/contracts/api";
import { TopicQueries, type Database } from "@repo/db";
import { type DatabaseConnectionError } from "@repo/domain";

export const makeTopicsGroup = (
  database: Layer.Layer<Database, DatabaseConnectionError>,
) => {
  const withDatabase = Effect.provide(database, { local: true });

  return HttpApiBuilder.group(WorkerApi, "topics", (handlers) =>
    handlers
      .handle("list", ({ query }) =>
        TopicQueries.listTopics(query).pipe(withDatabase),
      )
      .handle("getBySlug", ({ params }) =>
        TopicQueries.getTopicBySlug(params).pipe(withDatabase),
      )
      .handle("create", ({ payload }) =>
        TopicQueries.createTopic(payload).pipe(withDatabase),
      )
      .handle("update", ({ payload, params: { id } }) =>
        TopicQueries.updateTopic({ ...payload, id }).pipe(withDatabase),
      )
      .handle("delete", ({ params }) =>
        TopicQueries.deleteTopic(params).pipe(withDatabase),
      ),
  );
};
