import { Atom } from "effect/reactivity"
import { CatalogClient } from "./rpc"

const catalogKeys = ["catalog"]

export const topicsAtom = CatalogClient.query("listTopics", undefined, {
  reactivityKeys: catalogKeys,
})

export const entitlementsAtom = CatalogClient.query("getEntitlements", undefined, {
  reactivityKeys: catalogKeys,
})

export const catalogVideosAtom = Atom.family((topicSlug: string | undefined) =>
  CatalogClient.query(
    "listVideos",
    topicSlug !== undefined && topicSlug.length > 0 ? { topicSlug } : {},
    { reactivityKeys: catalogKeys }
  )
)
