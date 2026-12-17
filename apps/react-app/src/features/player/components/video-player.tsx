import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowExpand01Icon,
  Cancel01Icon,
  PauseIcon,
  PictureInPictureOnIcon,
  PlayIcon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons"
import { cva, type VariantProps } from "class-variance-authority"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react"
import { Button, type ButtonProps } from "@/features/shared/components/button"
import { ArtworkPicture } from "@/features/shared/components/crest-frame"
import { Slider } from "@/features/shared/components/slider"
import { cn } from "@/features/shared/lib/utils"
import {
  formatTimecode,
  type PracticeVideo,
} from "@/features/player/atoms/player"

export const VIDEO_PLAYER_LAYOUT_ID = "moonwell-video-surface"

export const VIDEO_PLAYER_SPRING: Transition = {
  type: "spring",
  stiffness: 255,
  damping: 30,
  mass: 0.9,
}

const CONTROLS_IDLE_MS = 2000

const videoPlayerStageVariants = cva(
  [
    "group/player relative isolate flex aspect-video w-full flex-col overflow-hidden border border-[rgba(224,192,138,0.28)] bg-(--bg-deep) text-[#f9f2e4]",
    "transition-[border-color,box-shadow] duration-300 ease-out hover:border-[rgba(233,199,123,0.50)]",
  ],
  {
    variants: {
      mode: {
        docked:
          "rounded-xl shadow-[0_20px_50px_rgba(3,3,16,0.74),0_0_28px_rgba(224,192,138,0.10)]",
        stage:
          "rounded-xl shadow-[0_28px_72px_rgba(3,3,16,0.78),0_0_48px_rgba(224,192,138,0.12)]",
      },
    },
    defaultVariants: {
      mode: "stage",
    },
  }
)

export type VideoPlayerMode = NonNullable<
  VariantProps<typeof videoPlayerStageVariants>["mode"]
>

type FeedbackPulse = {
  readonly id: number
  readonly kind: "play" | "pause"
}

type VideoPlayerContextValue = {
  readonly mode: VideoPlayerMode
  readonly video: PracticeVideo
  readonly isPlaying: boolean
  readonly controlsVisible: boolean
  readonly cleanPreview: boolean
  readonly hasStarted: boolean
  readonly currentTime: number
  readonly isMuted: boolean
  readonly pulse: FeedbackPulse | null
  readonly onTogglePlay?: () => void
}

const VideoPlayerContext = React.createContext<VideoPlayerContextValue | null>(
  null
)

function useVideoPlayerContext() {
  const ctx = React.useContext(VideoPlayerContext)
  if (!ctx) {
    throw new Error("VideoPlayer subcomponents must be used within <VideoPlayer>")
  }
  return ctx
}

export type VideoPlayerProps = {
  readonly mode?: VideoPlayerMode
  readonly video: PracticeVideo
  readonly isPlaying: boolean
  readonly currentTime: number
  readonly isMuted?: boolean
  readonly cleanPreview?: boolean
  readonly onTogglePlay?: () => void
  readonly layoutId?: string | null
  readonly className?: string
  readonly children: React.ReactNode
}

function VideoPlayerRoot({
  mode = "stage",
  video,
  isPlaying,
  currentTime,
  isMuted = false,
  cleanPreview = false,
  onTogglePlay,
  layoutId = VIDEO_PLAYER_LAYOUT_ID,
  className,
  children,
}: VideoPlayerProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const [controlsAwake, setControlsAwake] = React.useState(false)
  const [isFocusWithin, setIsFocusWithin] = React.useState(false)
  const [hasStarted, setHasStarted] = React.useState(
    () => isPlaying || currentTime > video.defaultTime
  )
  const [pulse, setPulse] = React.useState<FeedbackPulse | null>(null)

  const playerRef = React.useRef<HTMLElement | null>(null)
  const idleTimerRef = React.useRef<number | null>(null)
  const prevIsPlayingRef = React.useRef(isPlaying)
  const pulseSeqRef = React.useRef(0)

  const hasVisibleFocusWithin = React.useCallback(() => {
    const activeEl = document.activeElement
    return Boolean(
      activeEl instanceof Element &&
        playerRef.current?.contains(activeEl) &&
        activeEl.matches(":focus-visible")
    )
  }, [])

  const clearIdleTimer = React.useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = null
    }
  }, [])

  const scheduleAutoHide = React.useCallback(
    (delayMs = CONTROLS_IDLE_MS) => {
      clearIdleTimer()
      idleTimerRef.current = window.setTimeout(() => {
        idleTimerRef.current = null
        setControlsAwake(false)
      }, delayMs)
    },
    [clearIdleTimer]
  )

  const wakeControls = React.useCallback(() => {
    setControlsAwake(true)
    if (isPlaying) {
      scheduleAutoHide()
    } else {
      clearIdleTimer()
    }
  }, [clearIdleTimer, isPlaying, scheduleAutoHide])

  React.useEffect(() => {
    const prev = prevIsPlayingRef.current
    if (prev !== isPlaying) {
      prevIsPlayingRef.current = isPlaying
      pulseSeqRef.current += 1
      setPulse({ id: pulseSeqRef.current, kind: isPlaying ? "play" : "pause" })

      if (isPlaying) {
        setHasStarted(true)
        // Unmounting the centered Play button resets activeElement without firing onBlur.
        setIsFocusWithin(hasVisibleFocusWithin())
        scheduleAutoHide(1800)
      } else {
        clearIdleTimer()
        setControlsAwake(true)
      }
    }
  }, [clearIdleTimer, hasVisibleFocusWithin, isPlaying, scheduleAutoHide])

  React.useEffect(() => {
    return () => clearIdleTimer()
  }, [clearIdleTimer])

  const controlsVisible =
    (!cleanPreview || hasStarted) && (!isPlaying || controlsAwake || isFocusWithin)

  const contextValue = React.useMemo<VideoPlayerContextValue>(
    () => ({
      mode,
      video,
      isPlaying,
      controlsVisible,
      cleanPreview,
      hasStarted,
      currentTime,
      isMuted,
      pulse,
      onTogglePlay,
    }),
    [
      cleanPreview,
      controlsVisible,
      currentTime,
      hasStarted,
      isMuted,
      isPlaying,
      mode,
      onTogglePlay,
      pulse,
      video,
    ]
  )

  return (
    <VideoPlayerContext.Provider value={contextValue}>
      <motion.section
        ref={playerRef}
        data-slot="video-player"
        data-mode={mode}
        data-playing={isPlaying ? "true" : "false"}
        data-controls-visible={controlsVisible ? "true" : "false"}
        aria-label={`${video.title} video player`}
        layoutId={layoutId ?? undefined}
        layout
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                layout: VIDEO_PLAYER_SPRING,
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 },
              }
        }
        onPointerEnter={wakeControls}
        onPointerMove={wakeControls}
        onPointerLeave={() => {
          clearIdleTimer()
          setControlsAwake(false)
        }}
        onFocusCapture={(event) => {
          if (
            event.target instanceof Element &&
            event.target.matches(":focus-visible")
          ) {
            clearIdleTimer()
            setIsFocusWithin(true)
          }
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocusWithin(false)
            if (isPlaying) scheduleAutoHide(1200)
          }
        }}
        className={cn(videoPlayerStageVariants({ mode }), className)}
      >
        {onTogglePlay ? (
          <div
            aria-hidden="true"
            onClick={onTogglePlay}
            className="pointer-events-auto absolute inset-0 z-10 cursor-pointer"
          />
        ) : null}
        {children}
      </motion.section>
    </VideoPlayerContext.Provider>
  )
}

function VideoPlayerMedia({
  className,
  children,
}: {
  readonly className?: string
  readonly children?: React.ReactNode
}) {
  const { video, isPlaying, controlsVisible, cleanPreview, hasStarted } =
    useVideoPlayerContext()
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <div
      data-slot="video-player-media"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden",
        className
      )}
    >
      <ArtworkPicture
        srcBase={video.posterBase}
        alt={video.title}
        loading="eager"
        className={cn(
          "size-full object-cover transition-transform duration-1000 ease-out motion-reduce:transition-none",
          isPlaying ? "scale-[1.05] brightness-105" : "scale-[1.01] brightness-95"
        )}
      />

      {children}

      {isPlaying && !reducedMotion ? (
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.22, 0.42, 0.22], scale: [1, 1.04, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(246,227,176,0.22)_0%,rgba(93,143,184,0.12)_42%,transparent_72%)]"
        />
      ) : null}

      {/* Soft twilight tint while paused so title and center Play remain legible */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none",
          cleanPreview && !hasStarted
            ? "bg-[rgba(6,6,26,0.18)]"
            : "bg-[rgba(6,6,26,0.34)]",
          isPlaying ? "opacity-0" : "opacity-100"
        )}
      />

      {/* Edge scrims for top/bottom chrome that fade cleanly out during unobstructed playback */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,26,0.72)_0%,transparent_34%,transparent_54%,rgba(6,6,26,0.88)_100%)] transition-opacity duration-300 ease-out motion-reduce:transition-none",
          controlsVisible ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  )
}

function VideoPlayerTopBar({
  className,
  children,
}: {
  readonly className?: string
  readonly children: React.ReactNode
}) {
  const { mode, controlsVisible } = useVideoPlayerContext()

  return (
    <motion.div
      layout="position"
      data-slot="video-player-top-bar"
      className={cn(
        "relative z-20 flex items-center justify-between gap-2 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        mode === "docked" ? "px-3.5 pt-2.5" : "px-5 pt-4 sm:px-6 sm:pt-5",
        controlsVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-1 opacity-0",
        className
      )}
    >
      {children}
    </motion.div>
  )
}

function VideoPlayerTitle({
  onClick,
  className,
}: {
  readonly onClick?: () => void
  readonly className?: string
}) {
  const { mode, video } = useVideoPlayerContext()

  const content = (
    <span
      className={cn(
        "truncate font-serif tracking-tight text-[#f9f2e4] drop-shadow-[0_2px_8px_rgba(3,3,16,0.85)]",
        mode === "docked" ? "text-xs sm:text-sm" : "text-base sm:text-lg"
      )}
    >
      {video.title}
    </span>
  )

  if (onClick) {
    return (
      <Button
        variant="plain"
        onClick={onClick}
        className={cn("min-w-0 justify-start hover:text-[#f6e3b0]", className)}
      >
        {content}
      </Button>
    )
  }

  return <div className={cn("min-w-0 truncate", className)}>{content}</div>
}

function VideoPlayerPlayButton({
  onToggle,
  className,
}: {
  readonly onToggle?: () => void
  readonly className?: string
}) {
  const { mode, isPlaying, video, pulse, onTogglePlay } =
    useVideoPlayerContext()
  const reducedMotion = Boolean(useReducedMotion())
  const handleToggle = onToggle ?? onTogglePlay

  return (
    <motion.div
      layout="position"
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
    >
      {!isPlaying && handleToggle ? (
        <Button
          variant="flare"
          size={mode === "docked" ? "icon" : "icon-lg"}
          aria-label={`Play ${video.title}`}
          onClick={handleToggle}
          className={cn("pointer-events-auto", className)}
        >
          <HugeiconsIcon
            icon={PlayIcon}
            strokeWidth={1.75}
            className={cn(
              mode === "docked" ? "size-4.5" : "size-5.5 sm:size-6",
              "translate-x-[1px]"
            )}
          />
        </Button>
      ) : null}

      <AnimatePresence>
        {pulse && !reducedMotion ? (
          <motion.span
            key={pulse.id}
            aria-hidden="true"
            initial={{ opacity: 0.85, scale: 0.82 }}
            animate={{ opacity: 0, scale: 1.28 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className={cn(
              "pointer-events-none absolute flex items-center justify-center rounded-full bg-[rgba(12,12,38,0.56)] text-[#f6e3b0] backdrop-blur-sm",
              mode === "docked" ? "size-11" : "size-14 sm:size-16"
            )}
          >
            <HugeiconsIcon
              icon={pulse.kind === "play" ? PlayIcon : PauseIcon}
              strokeWidth={1.75}
              className={cn(
                mode === "docked" ? "size-4.5" : "size-5.5 sm:size-6",
                pulse.kind === "play" && "translate-x-[1px]"
              )}
            />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}

function VideoPlayerChromeButton({
  className,
  children,
  ...props
}: Omit<ButtonProps, "variant" | "size">) {
  const { mode } = useVideoPlayerContext()

  return (
    <Button
      variant="ghost"
      size={mode === "docked" ? "icon-xs" : "icon-sm"}
      className={cn(
        "text-[#f9f2e4]/90 drop-shadow-[0_1px_4px_rgba(3,3,16,0.9)] hover:text-[#f6e3b0]",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
}

function VideoPlayerBarPlayButton({
  onToggle,
}: {
  readonly onToggle?: () => void
}) {
  const { isPlaying, onTogglePlay } = useVideoPlayerContext()
  const handleToggle = onToggle ?? onTogglePlay
  if (!handleToggle) return null

  return (
    <VideoPlayerChromeButton
      aria-label={isPlaying ? "Pause" : "Play"}
      aria-pressed={isPlaying}
      onClick={handleToggle}
    >
      <HugeiconsIcon
        icon={isPlaying ? PauseIcon : PlayIcon}
        strokeWidth={1.85}
      />
    </VideoPlayerChromeButton>
  )
}

function VideoPlayerBottomBar({
  onSeek,
  actions,
  className,
}: {
  readonly onSeek: (nextTime: number) => void
  readonly actions?: React.ReactNode
  readonly className?: string
}) {
  const { mode, video, currentTime, controlsVisible, onTogglePlay } =
    useVideoPlayerContext()

  return (
    <motion.div
      layout="position"
      data-slot="video-player-bottom-bar"
      className={cn(
        "relative z-20 mt-auto flex items-center gap-2 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
        mode === "docked"
          ? "px-3 pb-2"
          : "gap-3 px-5 pb-4 sm:px-6 sm:pb-5",
        controlsVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-1 opacity-0",
        className
      )}
    >
      {onTogglePlay ? <VideoPlayerBarPlayButton /> : null}

      <div className="min-w-0 flex-1">
        <Slider
          variant="brass"
          size={mode === "docked" ? "sm" : "default"}
          min={0}
          max={video.duration}
          step={1}
          value={currentTime}
          aria-label={`${video.title} playback progress`}
          onValueChange={(next) => {
            if (typeof next === "number") onSeek(next)
          }}
        />
      </div>

      <span
        data-slot="video-player-timecode"
        className={cn(
          "shrink-0 font-sans tabular-nums text-[#f9f2e4]/90 drop-shadow-[0_1px_4px_rgba(3,3,16,0.9)]",
          mode === "docked" ? "text-[11px]" : "text-xs sm:text-sm"
        )}
      >
        {formatTimecode(currentTime)} / {formatTimecode(video.duration)}
      </span>

      {actions ? (
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      ) : null}
    </motion.div>
  )
}

function VideoPlayerCloseButton({
  onClose,
}: {
  readonly onClose: () => void
}) {
  return (
    <VideoPlayerChromeButton
      aria-label="Close mini-player"
      onClick={onClose}
    >
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.85} />
    </VideoPlayerChromeButton>
  )
}

function VideoPlayerExpandButton({
  onExpand,
}: {
  readonly onExpand: () => void
}) {
  return (
    <VideoPlayerChromeButton
      aria-label="Expand to practice page"
      onClick={onExpand}
    >
      <HugeiconsIcon icon={ArrowExpand01Icon} strokeWidth={1.85} />
    </VideoPlayerChromeButton>
  )
}

function VideoPlayerDockButton({
  onDock,
}: {
  readonly onDock: () => void
}) {
  return (
    <VideoPlayerChromeButton
      aria-label="Dock to mini-player"
      onClick={onDock}
    >
      <HugeiconsIcon icon={PictureInPictureOnIcon} strokeWidth={1.75} />
    </VideoPlayerChromeButton>
  )
}

function VideoPlayerMuteButton({
  onToggleMute,
}: {
  readonly onToggleMute: () => void
}) {
  const { isMuted } = useVideoPlayerContext()

  return (
    <VideoPlayerChromeButton
      aria-label={isMuted ? "Unmute audio" : "Mute audio"}
      aria-pressed={isMuted}
      onClick={onToggleMute}
    >
      <HugeiconsIcon
        icon={isMuted ? VolumeOffIcon : VolumeHighIcon}
        strokeWidth={1.75}
      />
    </VideoPlayerChromeButton>
  )
}

const VideoPlayer = Object.assign(VideoPlayerRoot, {
  Media: VideoPlayerMedia,
  TopBar: VideoPlayerTopBar,
  Title: VideoPlayerTitle,
  PlayButton: VideoPlayerPlayButton,
  BarPlayButton: VideoPlayerBarPlayButton,
  BottomBar: VideoPlayerBottomBar,
  ChromeButton: VideoPlayerChromeButton,
  CloseButton: VideoPlayerCloseButton,
  ExpandButton: VideoPlayerExpandButton,
  DockButton: VideoPlayerDockButton,
  MuteButton: VideoPlayerMuteButton,
})

export { VideoPlayer, videoPlayerStageVariants }
