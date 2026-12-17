import { useEffect } from "react"
import { useAtom } from "@effect/atom-react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft02Icon,
  PictureInPictureOnIcon,
} from "@hugeicons/core-free-icons"
import { Badge } from "@/features/shared/components/badge"
import { Button } from "@/features/shared/components/button"
import { Card } from "@/features/shared/components/card"
import { ArtworkPicture } from "@/features/shared/components/crest-frame"
import { Divider } from "@/features/shared/components/divider"
import {
  PageFade,
  usePageTransitionNavigate,
} from "@/features/shared/lib/page-transition"
import {
  PRACTICE_VIDEOS,
  formatTimecode,
  getPracticeVideo,
  openVideo,
  playerStateAtom,
  seekVideo,
  toggleMute,
  togglePlay,
} from "@/features/player/atoms/player"
import { VideoPlayer } from "@/features/player/components/video-player"

export const Route = createFileRoute("/videos/$videoId")({
  component: VideoDetailPage,
})

function VideoDetailPage() {
  const { videoId } = Route.useParams()
  const navigate = useNavigate()
  const transitionTo = usePageTransitionNavigate()
  const [player, setPlayer] = useAtom(playerStateAtom)

  const video = getPracticeVideo(videoId)
  const isSynced = player.activeVideo.id === video.id

  useEffect(() => {
    setPlayer((prev) =>
      prev.activeVideo.id === video.id && prev.isOpen
        ? prev
        : openVideo(prev, video)
    )
  }, [setPlayer, video])

  const dockToCorner = () => {
    setPlayer((prev) => openVideo(prev, video))
    void transitionTo({ to: "/" })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 pt-2">
      <PageFade className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={dockToCorner}>
          <Button.Icon preset="slide-left">
            <HugeiconsIcon icon={ArrowLeft02Icon} strokeWidth={1.75} />
          </Button.Icon>
          Back to sanctuary
        </Button>

        <Button variant="outline" size="sm" onClick={dockToCorner}>
          <HugeiconsIcon icon={PictureInPictureOnIcon} strokeWidth={1.75} />
          Dock to mini-player
        </Button>
      </PageFade>

      <VideoPlayer
        mode="stage"
        video={video}
        isPlaying={isSynced ? player.isPlaying : false}
        currentTime={isSynced ? player.currentTime : video.defaultTime}
        isMuted={player.isMuted}
        onTogglePlay={() => setPlayer(togglePlay)}
      >
        <VideoPlayer.Media />
        <VideoPlayer.TopBar>
          <VideoPlayer.Title />
          <Badge variant="outline" size="xs">
            {video.category}
          </Badge>
        </VideoPlayer.TopBar>
        <VideoPlayer.PlayButton />
        <VideoPlayer.BottomBar
          onSeek={(nextTime) => setPlayer((prev) => seekVideo(prev, nextTime))}
          actions={
            <>
              <VideoPlayer.MuteButton
                onToggleMute={() => setPlayer(toggleMute)}
              />
              <VideoPlayer.DockButton onDock={dockToCorner} />
            </>
          }
        />
      </VideoPlayer>

      <PageFade delay={0.08} className="flex flex-col gap-10">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <Badge variant="amethyst" size="xs">
              {video.category}
            </Badge>
            <span>Guided by {video.teacher}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatTimecode(video.duration)}</span>
          </div>

          <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
            {video.title}
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {video.description}
          </p>
        </header>

        <Divider>
          <Divider.Text className="text-xs font-medium tracking-[0.16em] text-(--brass-bright) uppercase">
            More practices
          </Divider.Text>
        </Divider>

        <Card.Group className="grid gap-4 sm:grid-cols-3">
          {PRACTICE_VIDEOS.map((item) => {
            const isCurrent = item.id === video.id
            return (
              <Card
                key={item.id}
                interactive
                variant={isCurrent ? "featured" : "default"}
                onClick={() => {
                  setPlayer((prev) => openVideo(prev, item, { autoplay: true }))
                  void navigate({
                    to: "/videos/$videoId",
                    params: { videoId: item.id },
                  })
                }}
                className="overflow-hidden p-3.5"
              >
                <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-xl border border-border/70">
                  <ArtworkPicture srcBase={item.posterBase} alt={item.title} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] tracking-[0.12em] text-(--brass-bright) uppercase">
                    {item.category}
                  </span>
                  <span className="font-serif text-base text-foreground">
                    {item.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.teacher} · {formatTimecode(item.duration)}
                  </span>
                </div>
              </Card>
            )
          })}
        </Card.Group>
      </PageFade>
    </div>
  )
}
