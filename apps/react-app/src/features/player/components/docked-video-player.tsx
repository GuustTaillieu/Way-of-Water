import { useEffect } from "react"
import { useAtom } from "@effect/atom-react"
import { useMatch } from "@tanstack/react-router"
import {
  closePlayer,
  playerStateAtom,
  seekVideo,
  tickVideo,
  togglePlay,
} from "@/features/player/atoms/player"
import { VideoPlayer } from "@/features/player/components/video-player"
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition"

export function DockedVideoPlayer() {
  const [player, setPlayer] = useAtom(playerStateAtom)
  const transitionTo = usePageTransitionNavigate()
  const videoMatch = useMatch({ from: "/videos/$videoId", shouldThrow: false })

  useEffect(() => {
    if (!player.isPlaying || !player.isOpen) return
    const timer = window.setInterval(() => {
      setPlayer(tickVideo)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [player.isOpen, player.isPlaying, setPlayer])

  const isOnActiveDetailRoute = Boolean(
    videoMatch && videoMatch.params.videoId === player.activeVideo.id
  )

  if (!player.isOpen || isOnActiveDetailRoute) {
    return null
  }

  const expandToDetail = () => {
    void transitionTo({
      to: "/videos/$videoId",
      params: { videoId: player.activeVideo.id },
    })
  }

  return (
    <div
      data-slot="docked-video-player"
      className="fixed right-4 bottom-4 z-50 w-[min(336px,calc(100vw-2rem))] sm:right-6 sm:bottom-6"
    >
      <VideoPlayer
        mode="docked"
        video={player.activeVideo}
        isPlaying={player.isPlaying}
        currentTime={player.currentTime}
        isMuted={player.isMuted}
        onTogglePlay={() => setPlayer(togglePlay)}
      >
        <VideoPlayer.Media />
        <VideoPlayer.TopBar>
          <VideoPlayer.Title onClick={expandToDetail} />
          <VideoPlayer.CloseButton onClose={() => setPlayer(closePlayer)} />
        </VideoPlayer.TopBar>
        <VideoPlayer.PlayButton />
        <VideoPlayer.BottomBar
          onSeek={(nextTime) => setPlayer((prev) => seekVideo(prev, nextTime))}
          actions={<VideoPlayer.ExpandButton onExpand={expandToDetail} />}
        />
      </VideoPlayer>
    </div>
  )
}
