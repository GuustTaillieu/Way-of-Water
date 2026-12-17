import { describe, expect, it } from "bun:test"
import { AtomRegistry } from "effect/reactivity"
import {
  PRACTICE_VIDEOS,
  WELCOME_VIDEO,
  closePlayer,
  formatTimecode,
  getPracticeVideo,
  openVideo,
  playerStateAtom,
  seekVideo,
  tickVideo,
  toggleMute,
  togglePlay,
} from "../src/features/player/atoms/player"
import { createSliderController } from "../src/features/shared/components/slider"
import { pageExitingAtom } from "../src/features/shared/lib/page-transition"

describe("player state atom & helpers", () => {
  it("formats timecodes as mm:ss", () => {
    expect(formatTimecode(0)).toBe("00:00")
    expect(formatTimecode(252)).toBe("04:12")
    expect(formatTimecode(720)).toBe("12:00")
    expect(formatTimecode(-5)).toBe("00:00")
  })

  it("manages play, seek, tick, mute, video switch, and close via AtomRegistry", () => {
    const registry = AtomRegistry.make()
    const [first, second] = PRACTICE_VIDEOS

    try {
      const initial = registry.get(playerStateAtom)
      expect(initial.activeVideo.id).toBe(first!.id)
      expect(initial.isOpen).toBe(false)
      expect(initial.isPlaying).toBe(false)
      expect(initial.currentTime).toBe(252)

      registry.set(playerStateAtom, togglePlay(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).isOpen).toBe(true)
      expect(registry.get(playerStateAtom).isPlaying).toBe(true)

      registry.set(playerStateAtom, tickVideo(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).currentTime).toBe(253)

      // Clamp seek below 0 and above duration, and stop playing when tick hits duration
      registry.set(playerStateAtom, seekVideo(registry.get(playerStateAtom), -10))
      expect(registry.get(playerStateAtom).currentTime).toBe(0)

      registry.set(
        playerStateAtom,
        seekVideo(registry.get(playerStateAtom), first!.duration - 1)
      )
      expect(registry.get(playerStateAtom).currentTime).toBe(first!.duration - 1)

      registry.set(playerStateAtom, tickVideo(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).currentTime).toBe(first!.duration)
      expect(registry.get(playerStateAtom).isPlaying).toBe(false)

      // Restarting from end rewinds to 0 cleanly
      registry.set(playerStateAtom, togglePlay(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).isPlaying).toBe(true)
      expect(registry.get(playerStateAtom).currentTime).toBe(0)

      registry.set(playerStateAtom, toggleMute(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).isMuted).toBe(true)

      registry.set(
        playerStateAtom,
        openVideo(registry.get(playerStateAtom), second!, { autoplay: true })
      )
      expect(registry.get(playerStateAtom).activeVideo.id).toBe(second!.id)
      expect(registry.get(playerStateAtom).currentTime).toBe(second!.defaultTime)

      registry.set(playerStateAtom, closePlayer(registry.get(playerStateAtom)))
      expect(registry.get(playerStateAtom).isOpen).toBe(false)
      expect(registry.get(playerStateAtom).isPlaying).toBe(false)

      expect(getPracticeVideo("welcome-to-moonwell").id).toBe(WELCOME_VIDEO.id)
      expect(getPracticeVideo("unknown-id").id).toBe(first!.id)
    } finally {
      registry.dispose()
    }
  })

  it("exposes createSliderController cleanly from shared slider primitive", () => {
    const controller = createSliderController<number>()
    expect(typeof controller.setValue).toBe("function")
    expect(typeof controller.focus).toBe("function")
  })

  it("initializes pageExitingAtom cleanly to false", () => {
    const registry = AtomRegistry.make()
    try {
      expect(registry.get(pageExitingAtom)).toBe(false)
    } finally {
      registry.dispose()
    }
  })
})
