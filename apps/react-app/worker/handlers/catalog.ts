import { Effect, type Layer } from "effect"
import { CatalogRpc } from "@repo/contracts/rpc"
import { CatalogQueries } from "@repo/db"
import type { Database } from "@repo/db/database"
import { CurrentViewer, type DatabaseConnectionError } from "@repo/domain"

export const makeCatalogHandlers = (database: Layer.Layer<Database, DatabaseConnectionError>) => {
  const withDatabase = Effect.provide(database, { local: true })

  return CatalogRpc.toLayer({
    listTopics: () => CatalogQueries.findAllTopics.pipe(withDatabase),
    listVideos: (payload) =>
      Effect.gen(function* () {
        const viewer = yield* CurrentViewer
        return yield* CatalogQueries.listCatalogVideosForViewer(viewer, payload.topicSlug).pipe(
          withDatabase
        )
      }),
    getEntitlements: () =>
      Effect.gen(function* () {
        const viewer = yield* CurrentViewer
        return yield* CatalogQueries.getEntitlementsForViewer(viewer).pipe(withDatabase)
      }),
  })
}
