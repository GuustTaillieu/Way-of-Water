import { useState } from "react"
import { useAtomRefresh, useAtomValue } from "@effect/atom-react"
import { Cause, Option } from "effect"
import { AsyncResult } from "effect/reactivity"
import { createFileRoute } from "@tanstack/react-router"
import { Alert, Button, Card, Chip, Separator, Spinner } from "@heroui/react"
import type { AccessReason, CatalogVideoItem } from "@repo/domain"
import { catalogVideosAtom, topicsAtom } from "@/atoms"
import { AuthPanel } from "@/components/AuthPanel"

export const Route = createFileRoute("/")({
  component: HomePage,
})

const formatDuration = (durationSeconds: number): string => {
  const minutes = Math.floor(durationSeconds / 60)
  const seconds = durationSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

const ACCESS_LABELS: Readonly<Record<AccessReason, string>> = {
  guest_allowed: "Free practice",
  active_subscription: "Included in your membership",
  sign_in_required: "Locked · Sign in or upgrade",
  subscription_required: "Locked · Spirit or Soul membership required",
}

const ACCESS_CHIP_COLORS: Readonly<
  Record<AccessReason, "success" | "accent" | "warning" | "default">
> = {
  guest_allowed: "success",
  active_subscription: "accent",
  sign_in_required: "warning",
  subscription_required: "warning",
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      className="h-3.5 w-3.5"
    >
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

function VideoCard({
  video,
  topicName,
}: {
  readonly video: CatalogVideoItem
  readonly topicName: string
}) {
  const isLocked = !video.canAccess

  return (
    <Card className={isLocked ? "h-full justify-between opacity-90" : "h-full justify-between"}>
      <Card.Header className="space-y-2">
        <div className="flex w-full items-center justify-between gap-2 text-xs text-muted">
          <span>{topicName}</span>
          <span>{formatDuration(video.durationSeconds)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Card.Title className="text-lg">{video.title}</Card.Title>
          {isLocked ? (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs text-muted"
              title="Spirit or Soul subscription required"
            >
              <LockIcon />
              Locked
            </span>
          ) : null}
        </div>
        <Card.Description>{video.description}</Card.Description>
      </Card.Header>

      <Card.Footer className="flex flex-wrap items-center justify-between gap-2 pt-3">
        <Chip size="sm" variant="soft" color={ACCESS_CHIP_COLORS[video.accessReason]}>
          <Chip.Label>{ACCESS_LABELS[video.accessReason]}</Chip.Label>
        </Chip>
        <span className="text-xs text-muted">
          {video.canAccess ? "Ready to practice" : "Upgrade to Spirit or Soul"}
        </span>
      </Card.Footer>
    </Card>
  )
}

function HomePage() {
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string | undefined>(undefined)

  const topicsResult = useAtomValue(topicsAtom)
  const videosAtom = catalogVideosAtom(selectedTopicSlug)
  const videosResult = useAtomValue(videosAtom)
  const refreshVideos = useAtomRefresh(videosAtom)

  const topics = Option.getOrElse(AsyncResult.value(topicsResult), () => [])
  const videosOption = AsyncResult.value(videosResult)
  const videosError =
    videosResult._tag === "Failure" && !videosResult.waiting
      ? extractErrorMessage(videosResult.cause)
      : undefined

  const topicNameById = new Map(topics.map((topic) => [topic.id, topic.name]))

  return (
    <div className="space-y-6">
      <Card>
        <Card.Header className="space-y-2">
          <Card.Title className="text-2xl font-semibold tracking-tight">Way of Water</Card.Title>
          <Card.Description className="text-sm">
            A quiet sanctuary for unhurried movement, breath, and contemplative study.
          </Card.Description>
        </Card.Header>
      </Card>

      <AuthPanel onSessionChanged={refreshVideos} />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedTopicSlug === undefined ? "primary" : "secondary"}
            onPress={() => setSelectedTopicSlug(undefined)}
          >
            All practices
          </Button>
          {topics.map((topic) => (
            <Button
              key={topic.id}
              size="sm"
              variant={selectedTopicSlug === topic.slug ? "primary" : "secondary"}
              onPress={() => setSelectedTopicSlug(topic.slug)}
            >
              {topic.name}
            </Button>
          ))}
        </div>

        <Separator />

        {Option.isNone(videosOption) ? (
          videosError ? (
            <Alert status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>Unable to load practices</Alert.Title>
                <Alert.Description>{videosError}</Alert.Description>
              </Alert.Content>
            </Alert>
          ) : (
            <Card>
              <Card.Content className="flex flex-row items-center gap-3 py-6">
                <Spinner size="sm" />
                <span className="text-sm text-muted">Gathering published practices…</span>
              </Card.Content>
            </Card>
          )
        ) : videosOption.value.length === 0 ? (
          <Card>
            <Card.Content className="py-6">
              <p className="text-sm text-muted">
                No published practices in this topic yet. Run{" "}
                <code className="rounded bg-surface-secondary px-1.5 py-0.5 text-xs">
                  bun run db:seed:test
                </code>{" "}
                to load test practices.
              </p>
            </Card.Content>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {videosOption.value.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                topicName={topicNameById.get(video.topicId) ?? "Practice"}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function extractErrorMessage(cause: Cause.Cause<unknown>): string {
  const err = Cause.findErrorOption(cause)
  if (Option.isSome(err) && typeof err.value === "object" && err.value !== null && "message" in err.value) {
    return String(err.value.message)
  }
  return "Could not load practices right now."
}
