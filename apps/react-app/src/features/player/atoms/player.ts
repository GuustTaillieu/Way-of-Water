import { Atom } from "effect/reactivity"

export type PracticeVideo = {
  readonly id: string
  readonly title: string
  readonly teacher: string
  readonly category: string
  readonly duration: number
  readonly defaultTime: number
  readonly posterBase: string
  readonly description: string
}

export const WELCOME_VIDEO: PracticeVideo = {
  id: "welcome-to-moonwell",
  title: "Welcome to Moonwell",
  teacher: "Alexander & Gustavo",
  category: "Welcome",
  duration: 120,
  defaultTime: 0,
  posterBase: "/images/welcome/moonlit-vista",
  description:
    "A warm 2-minute invitation into our Wudang movement, breathwork, and evening stillness practices.",
}

export const PRACTICE_VIDEOS: readonly PracticeVideo[] = [
  {
    id: "morning-dew-stillness",
    title: "Morning Dew & Stillness",
    teacher: "Gustavo",
    category: "Stillness",
    duration: 720,
    defaultTime: 252,
    posterBase: "/images/topics/stillness",
    description:
      "A gentle standing and breath ritual to settle the nervous system at first light.",
  },
  {
    id: "taoist-water-flow",
    title: "Taoist Water Flow",
    teacher: "Alexander",
    category: "Movement",
    duration: 960,
    defaultTime: 180,
    posterBase: "/images/topics/taoist",
    description:
      "Unforced spinal spirals and soft weight-shifting inspired by moving water.",
  },
  {
    id: "evening-spine-unwinding",
    title: "Evening Spine Unwinding",
    teacher: "Gustavo",
    category: "Rest",
    duration: 600,
    defaultTime: 192,
    posterBase: "/images/topics/evening",
    description:
      "Slow floor sequences and exhales to release the weight of the day.",
  },
] as const

export const DEFAULT_PRACTICE_VIDEO = PRACTICE_VIDEOS[0]!

const ALL_VIDEOS: readonly PracticeVideo[] = [WELCOME_VIDEO, ...PRACTICE_VIDEOS]

export type PlayerState = {
  readonly activeVideo: PracticeVideo
  readonly isOpen: boolean
  readonly isPlaying: boolean
  readonly currentTime: number
  readonly isMuted: boolean
}

export const playerStateAtom = Atom.make<PlayerState>({
  activeVideo: DEFAULT_PRACTICE_VIDEO,
  isOpen: false,
  isPlaying: false,
  currentTime: DEFAULT_PRACTICE_VIDEO.defaultTime,
  isMuted: false,
})

export function getPracticeVideo(id: string): PracticeVideo {
  return ALL_VIDEOS.find((video) => video.id === id) ?? DEFAULT_PRACTICE_VIDEO
}

export function clampPlaybackTime(time: number, duration: number) {
  if (!Number.isFinite(time) || duration <= 0) return 0
  return Math.max(0, Math.min(Math.round(time), duration))
}

export function openVideo(
  prev: PlayerState,
  video: PracticeVideo,
  options?: { readonly autoplay?: boolean; readonly startTime?: number }
): PlayerState {
  const isSameVideo = prev.activeVideo.id === video.id
  const nextTime =
    options?.startTime !== undefined
      ? clampPlaybackTime(options.startTime, video.duration)
      : isSameVideo
        ? prev.currentTime
        : video.defaultTime

  return {
    ...prev,
    activeVideo: video,
    isOpen: true,
    isPlaying: options?.autoplay ?? (isSameVideo ? prev.isPlaying : false),
    currentTime: nextTime,
  }
}

export function togglePlay(prev: PlayerState): PlayerState {
  const restarting = prev.currentTime >= prev.activeVideo.duration
  return {
    ...prev,
    isOpen: true,
    isPlaying: !prev.isPlaying,
    currentTime: restarting && !prev.isPlaying ? 0 : prev.currentTime,
  }
}

export function seekVideo(prev: PlayerState, time: number): PlayerState {
  return {
    ...prev,
    currentTime: clampPlaybackTime(time, prev.activeVideo.duration),
  }
}

export function tickVideo(prev: PlayerState): PlayerState {
  if (!prev.isPlaying || !prev.isOpen) return prev
  const nextTime = clampPlaybackTime(prev.currentTime + 1, prev.activeVideo.duration)
  return {
    ...prev,
    currentTime: nextTime,
    isPlaying: nextTime < prev.activeVideo.duration,
  }
}

export function toggleMute(prev: PlayerState): PlayerState {
  return {
    ...prev,
    isMuted: !prev.isMuted,
  }
}

export function closePlayer(prev: PlayerState): PlayerState {
  return {
    ...prev,
    isOpen: false,
    isPlaying: false,
  }
}

export function formatTimecode(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
