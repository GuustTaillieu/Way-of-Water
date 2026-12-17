import { useCallback, useEffect, useRef, useState } from "react"
import { useAtomSet } from "@effect/atom-react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight02Icon,
  PlayIcon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons"
import { motion, useReducedMotion } from "motion/react"
import {
  DEFAULT_PRACTICE_VIDEO,
  WELCOME_VIDEO,
  closePlayer,
  formatTimecode,
  openVideo,
  playerStateAtom,
} from "@/features/player/atoms/player"
import { Button } from "@/features/shared/components/button"
import { ArtworkPicture } from "@/features/shared/components/crest-frame"
import { Slider } from "@/features/shared/components/slider"
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition"
import { cn } from "@/features/shared/lib/utils"
import { heroIntroPlayingAtom } from "@/features/welcome/atoms/hero"

const HERO_CONTROLS_IDLE_MS = 1800

export function WelcomeHero() {
  const setPlayer = useAtomSet(playerStateAtom)
  const setHeroIntroPlaying = useAtomSet(heroIntroPlayingAtom)
  const transitionTo = usePageTransitionNavigate()
  const reducedMotion = Boolean(useReducedMotion())

  const [isPlaying, setIsPlaying] = useState(false)
  const [introTime, setIntroTime] = useState(WELCOME_VIDEO.defaultTime)
  const [isMuted, setIsMuted] = useState(false)
  const [controlsAwake, setControlsAwake] = useState(false)
  const idleTimerRef = useRef<number | null>(null)

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = null
    }
  }, [])

  const wakeControls = useCallback(() => {
    if (!isPlaying) return
    setControlsAwake(true)
    clearIdleTimer()
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null
      setControlsAwake(false)
    }, HERO_CONTROLS_IDLE_MS)
  }, [clearIdleTimer, isPlaying])

  useEffect(() => {
    setHeroIntroPlaying(isPlaying)
  }, [isPlaying, setHeroIntroPlaying])

  useEffect(() => {
    return () => {
      setHeroIntroPlaying(false)
    }
  }, [setHeroIntroPlaying])

  useEffect(() => {
    if (!isPlaying) {
      clearIdleTimer()
      setControlsAwake(false)
      return
    }

    wakeControls()

    const timer = window.setInterval(() => {
      setIntroTime((prev) => {
        if (prev + 1 >= WELCOME_VIDEO.duration) {
          setIsPlaying(false)
          return WELCOME_VIDEO.defaultTime
        }
        return prev + 1
      })
    }, 1000)

    return () => {
      window.clearInterval(timer)
      clearIdleTimer()
    }
  }, [clearIdleTimer, isPlaying, wakeControls])

  const enterSanctuary = () => {
    setIsPlaying(false)
    setPlayer((prev) =>
      openVideo(prev, DEFAULT_PRACTICE_VIDEO, { autoplay: true })
    )
    void transitionTo({
      to: "/videos/$videoId",
      params: { videoId: DEFAULT_PRACTICE_VIDEO.id },
    })
  }

  const startIntro = () => {
    setPlayer(closePlayer)
    setIntroTime(WELCOME_VIDEO.defaultTime)
    setIsPlaying(true)
  }

  const pauseIntro = () => {
    setIsPlaying(false)
  }

  // Starts on the misty mountain vista, transitions into the Wudang deck scene,
  // and cross-fades back to the vista at the end or when paused
  const showGuidesScene =
    isPlaying && introTime >= 1 && introTime < WELCOME_VIDEO.duration - 3

  return (
    <section
      aria-labelledby="welcome-hero-heading"
      onPointerMove={wakeControls}
      onPointerEnter={wakeControls}
      onPointerLeave={() => {
        clearIdleTimer()
        setControlsAwake(false)
      }}
      className="relative isolate flex min-h-[min(86vh,820px)] flex-col items-center justify-center py-16 text-center sm:py-24"
    >
      {/* Layer 1 (Idle): Feathered misty mountain vista seamlessly melting into night sky */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isPlaying ? 0 : 1,
          scale: isPlaying && !reducedMotion ? 1.06 : 1,
        }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
        }
        className="pointer-events-none absolute -top-24 -bottom-24 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden mask-[radial-gradient(ellipse_54%_46%_at_50%_50%,#000_25%,rgba(0,0,0,0.55)_65%,transparent_96%)]"
      >
        <ArtworkPicture
          srcBase="/images/welcome/moonlit-vista"
          alt=""
          loading="eager"
          className="size-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_48%_at_50%_46%,rgba(224,192,138,0.12)_0%,rgba(6,6,26,0.34)_52%,rgba(6,6,26,0.88)_100%)]" />
      </motion.div>

      {/* Layer 2 (Playing): Elliptical vignette dissolves away into full widescreen video with soft vertical sky blend */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isPlaying ? 1 : 0 }}
        transition={
          reducedMotion ? { duration: 0 } : { duration: 0.7, ease: "easeOut" }
        }
        className="pointer-events-none absolute -top-24 -bottom-24 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden mask-[linear-gradient(180deg,transparent_0%,#000_6%,#000_92%,transparent_100%)]"
      >
        <motion.div
          animate={{
            scale: isPlaying && !reducedMotion ? 1.03 : 1,
          }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 1.1, ease: [0.22, 1, 0.36, 1] }
          }
          className="absolute inset-0"
        >
          <ArtworkPicture
            srcBase="/images/welcome/moonlit-vista"
            alt=""
            loading="eager"
            className="size-full object-cover object-center"
          />
        </motion.div>

        <motion.div
          initial={false}
          animate={{
            opacity: showGuidesScene ? 1 : 0,
            scale: showGuidesScene && !reducedMotion ? 1.03 : 1,
          }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 1.05, ease: "easeInOut" }
          }
          className="absolute inset-0"
        >
          <ArtworkPicture
            srcBase="/images/welcome/hero-wudang"
            alt=""
            loading="eager"
            className="size-full object-cover object-center"
          />
        </motion.div>
      </motion.div>

      {/* Click anywhere on the playing background video to pause and restore hero text */}
      {isPlaying ? (
        <button
          type="button"
          aria-label="Pause intro video"
          onClick={pauseIntro}
          className="absolute -inset-x-6 inset-y-0 z-10 cursor-pointer bg-transparent focus-visible:outline-none"
        />
      ) : null}

      {/* Hero copy & buttons: fade gracefully out when playing and return cleanly on pause/end */}
      <motion.div
        initial={false}
        animate={
          isPlaying
            ? {
                opacity: 0,
                y: reducedMotion ? 0 : -14,
                scale: reducedMotion ? 1 : 0.985,
              }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
        aria-hidden={isPlaying}
        className={cn(
          "relative z-10 flex max-w-3xl flex-col items-center gap-6",
          isPlaying ? "pointer-events-none" : "pointer-events-auto"
        )}
      >
        <h1
          id="welcome-hero-heading"
          className="font-serif text-5xl leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          Move like water,{" "}
          <span className="block italic text-[#f6e3b0]">
            rest in stillness.
          </span>
        </h1>

        <p className="max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
          Simple daily practices in movement, breath, and stillness, to help you
          slow down and feel at home in your body.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
          <Button
            variant="default"
            size="lg"
            tabIndex={isPlaying ? -1 : undefined}
            onClick={enterSanctuary}
          >
            Enter the sanctuary
            <Button.Icon preset="slide-right">
              <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
            </Button.Icon>
          </Button>

          <Button
            variant="outline"
            size="lg"
            tabIndex={isPlaying ? -1 : undefined}
            onClick={startIntro}
          >
            <Button.Icon preset="lift">
              <HugeiconsIcon icon={PlayIcon} strokeWidth={1.75} />
            </Button.Icon>
            Watch intro
          </Button>
        </div>

        <p className="text-xs text-muted-foreground sm:text-sm">
          Free foundational practices. No account required.
        </p>
      </motion.div>

      {/* Low-slung auto-hiding progress & mute bar while background video plays (no PiP) */}
      <motion.div
        initial={false}
        animate={
          isPlaying && controlsAwake
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: reducedMotion ? 0 : 8 }
        }
        transition={
          reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }
        }
        onClick={(event) => event.stopPropagation()}
        className={cn(
          "absolute inset-x-0 -bottom-10 sm:-bottom-12 z-20 mx-auto flex max-w-xl items-center gap-3 rounded-full border border-[rgba(224,192,138,0.2)] bg-[rgba(8,8,28,0.62)] px-4 py-2 backdrop-blur-xl",
          isPlaying && controlsAwake
            ? "pointer-events-auto"
            : "pointer-events-none"
        )}
      >
        <div className="min-w-0 flex-1">
          <Slider
            variant="brass"
            size="sm"
            min={0}
            max={WELCOME_VIDEO.duration}
            step={1}
            value={introTime}
            aria-label="Welcome intro playback progress"
            onValueChange={(next) => {
              if (typeof next === "number") {
                setIntroTime(next)
                wakeControls()
              }
            }}
          />
        </div>

        <span className="shrink-0 text-xs tabular-nums text-[#f9f2e4]/85">
          {formatTimecode(introTime)} / {formatTimecode(WELCOME_VIDEO.duration)}
        </span>

        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={isMuted ? "Unmute audio" : "Mute audio"}
          aria-pressed={isMuted}
          onClick={() => setIsMuted((muted) => !muted)}
        >
          <HugeiconsIcon
            icon={isMuted ? VolumeOffIcon : VolumeHighIcon}
            strokeWidth={1.75}
          />
        </Button>
      </motion.div>
    </section>
  )
}
