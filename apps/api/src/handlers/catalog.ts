import { Effect, type Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { WorkerApi } from "@repo/contracts/api"
import { CatalogQueries, type Database } from "@repo/db"
import { CurrentViewer, type DatabaseConnectionError } from "@repo/domain"

export const makeCatalogGroup = (database: Layer.Layer<Database, DatabaseConnectionError>) => {
  const withDatabase = Effect.provide(database, { local: true })

  return HttpApiBuilder.group(WorkerApi, "catalog", (handlers) =>
    handlers
      .handle("listTopics", () => CatalogQueries.findAllTopics.pipe(withDatabase))
      .handle("listVideos", ({ query }) =>
        Effect.gen(function* () {
          const viewer = yield* CurrentViewer
          return yield* CatalogQueries.listCatalogVideosForViewer(viewer, query.topicSlug).pipe(
            withDatabase
          )
        })
      )
      .handle("getEntitlements", () =>
        Effect.gen(function* () {
          const viewer = yield* CurrentViewer
          return yield* CatalogQueries.getEntitlementsForViewer(viewer).pipe(withDatabase)
        })
      )
  )
}
