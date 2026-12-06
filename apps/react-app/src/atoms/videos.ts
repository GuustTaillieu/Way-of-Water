import { Atom } from "effect/reactivity"
import type { TopicId } from "@repo/domain"
import { TopicClient, VideoClient } from "./rpc"

const topicKeys = ["topics"]
const videoKeys = ["videos"]

export const topicsAtom = TopicClient.query("listTopics", {}, { reactivityKeys: topicKeys })

export const videosAtom = Atom.family((topicId?: TopicId) =>
  VideoClient.query(
    "listVideos",
    topicId ? { topicId } : {},
    { reactivityKeys: topicId ? [...videoKeys, topicId] : videoKeys }
  )
)
