import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react"
import { cn } from "@/features/shared/lib/utils"
import "./night-sky.css"

type StarTone = "brass" | "cream" | "ocean"

type StarSpec = {
  readonly tone: StarTone
  readonly feature: boolean
  readonly extra: boolean
  readonly style: CSSProperties
}

const DUST_BACKGROUND_IMAGE = [
  "radial-gradient(circle 0.9px at 75.49% 15.3%, color-mix(in srgb, var(--brass-bright) 30%, transparent) 0%, color-mix(in srgb, var(--brass-bright) 9%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1px at 41.95% 10.08%, color-mix(in srgb, var(--cream) 34%, transparent) 0%, color-mix(in srgb, var(--cream) 10%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1.1px at 13.65% 85.53%, color-mix(in srgb, var(--brass-bright) 40%, transparent) 0%, color-mix(in srgb, var(--brass-bright) 12%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1.25px at 70.53% 31.42%, color-mix(in srgb, var(--ocean-night) 46%, transparent) 0%, color-mix(in srgb, var(--ocean-night) 14%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1.4px at 81.47% 31.13%, color-mix(in srgb, var(--brass-bright) 52%, transparent) 0%, color-mix(in srgb, var(--brass-bright) 16%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1.6px at 64.78% 84.21%, color-mix(in srgb, var(--cream) 58%, transparent) 0%, color-mix(in srgb, var(--cream) 17%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 1.8px at 47.12% 51.23%, color-mix(in srgb, var(--brass-bright) 64%, transparent) 0%, color-mix(in srgb, var(--brass-bright) 19%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 2.1px at 46.17% 33.74%, color-mix(in srgb, var(--ocean-night) 70%, transparent) 0%, color-mix(in srgb, var(--ocean-night) 21%, transparent) 44%, transparent 100%)",
  "radial-gradient(circle 2.4px at 49.85% 89.7%, color-mix(in srgb, var(--brass-bright) 78%, transparent) 0%, color-mix(in srgb, var(--brass-bright) 23%, transparent) 44%, transparent 100%)",
].join(",")

const DUST_BACKGROUND_SIZE = [233, 271, 313, 359, 409, 463, 523, 601, 683]
  .map((prime) => `calc(${prime}px * var(--ns-tile, 1)) calc(${prime}px * var(--ns-tile, 1))`)
  .join(",")

const TONES: readonly StarTone[] = ["cream", "brass", "cream", "brass", "ocean"]

/** Deterministic star field matching Feelingfield's `.ns-star` custom properties cleanly across SSR & client. */
function buildStars(count: number): readonly StarSpec[] {
  let seed = 42197
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  return Array.from({ length: count }, (_, index) => {
    const tone = TONES[index % TONES.length] ?? "cream"
    const feature = index % 7 === 1
    const extra = !feature && index % 3 === 2
    const x = (4 + next() * 92).toFixed(2)
    const y = (2 + next() * 96).toFixed(2)
    const size = feature ? (1.9 + next() * 0.6).toFixed(2) : (1.0 + next() * 0.75).toFixed(2)
    const mn = (0.16 + next() * 0.28).toFixed(2)
    const mx = (feature ? 0.8 + next() * 0.2 : 0.48 + next() * 0.34).toFixed(2)
    const sw = (0.28 + next() * 0.65).toFixed(2)
    const dur = (13 + next() * 14).toFixed(2)
    const delay = (-next() * 24).toFixed(2)

    return {
      tone,
      feature,
      extra,
      style: {
        "--x": `${x}%`,
        "--y": `${y}%`,
        "--s": `${size}px`,
        "--mn": mn,
        "--mx": mx,
        "--sw": sw,
        "--d": `${dur}s`,
        "--dl": `${delay}s`,
      } as CSSProperties,
    }
  })
}

export type NightSkyVariant = "default" | "constellations" | "orbital" | "celestial"

export interface NightSkyProps {
  /** Sky ornament preset layered over Feelingfield's animated starfield. */
  readonly variant?: NightSkyVariant
  /** Toggle rare ambient shooting stars in the far layer. */
  readonly showMeteors?: boolean
  /** Keep all sky layers scoped inside a bounded parent section instead of viewport-fixed. */
  readonly contained?: boolean
  /** Optional custom star-sign SVGs rendered inside the near constellation layer. */
  readonly children?: ReactNode
  readonly className?: string
}

/**
 * Reverse-engineered Feelingfield `.night-sky` backdrop:
 * - Fixed slow-drifting violet/dawn atmospheric washes and rare meteors (`.night-sky__far`)
 * - Document-scrolling prime-tiled dust field, warm top lamp, twinkling diffraction stars,
 *   and viewport/tab-visibility pause culling (`.night-sky__near`)
 */
export function NightSky({
  variant = "default",
  showMeteors = true,
  contained = false,
  children,
  className,
}: NightSkyProps) {
  const skyRef = useRef<HTMLDivElement>(null)
  const stars = useMemo(() => buildStars(46), [])

  useEffect(() => {
    const sky = skyRef.current
    if (!sky) return

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    const syncVisibility = () => {
      sky.classList.toggle("is-paused", document.hidden)
    }
    syncVisibility()
    document.addEventListener("visibilitychange", syncVisibility)

    const starEntries = Array.from(sky.querySelectorAll<HTMLElement>(".ns-star")).map((el) => ({
      el,
      y: 0,
      off: false,
    }))

    let rafPending = false
    const updateViewportCulling = () => {
      rafPending = false
      const vh = window.innerHeight
      const minY = window.scrollY - vh * 0.5
      const maxY = window.scrollY + vh * 1.5
      for (const entry of starEntries) {
        const isOff = entry.y < minY || entry.y > maxY
        if (isOff !== entry.off) {
          entry.off = isOff
          entry.el.classList.toggle("ns-star--off", isOff)
        }
      }
    }

    const scheduleCull = () => {
      if (rafPending) return
      rafPending = true
      requestAnimationFrame(updateViewportCulling)
    }

    const measureStars = () => {
      const scrollY = window.scrollY
      for (const entry of starEntries) {
        entry.y = entry.el.getBoundingClientRect().top + scrollY
      }
      scheduleCull()
    }

    measureStars()
    window.addEventListener("scroll", scheduleCull, { passive: true })
    window.addEventListener("resize", measureStars, { passive: true })

    const resizeObserver =
      "ResizeObserver" in window ? new ResizeObserver(measureStars) : undefined
    resizeObserver?.observe(sky)

    return () => {
      document.removeEventListener("visibilitychange", syncVisibility)
      window.removeEventListener("scroll", scheduleCull)
      window.removeEventListener("resize", measureStars)
      resizeObserver?.disconnect()
    }
  }, [variant])

  const showConstellations =
    variant === "constellations" || variant === "celestial" || Boolean(children)
  const showOrbital = variant === "orbital" || variant === "celestial"

  return (
    <div
      ref={skyRef}
      data-night-sky
      data-variant={variant}
      data-contained={contained ? "" : undefined}
      aria-hidden="true"
      className={cn("night-sky", className)}
    >
      <div className="night-sky__far">
        <div className="night-sky__wash night-sky__wash--violet" />
        <div className="night-sky__wash night-sky__wash--dawn" />
        {showMeteors ? (
          <>
            <span
              className="ns-meteor"
              style={
                {
                  "--m-top": "12%",
                  "--m-left": "62%",
                  "--m-angle": "24deg",
                  "--m-len": "140px",
                  "--m-dur": "97s",
                  "--m-delay": "14s",
                  "--m-peak": "0.7",
                } as CSSProperties
              }
            />
            <span
              className="ns-meteor"
              style={
                {
                  "--m-top": "30%",
                  "--m-left": "18%",
                  "--m-angle": "28deg",
                  "--m-len": "150px",
                  "--m-dur": "131s",
                  "--m-delay": "61s",
                  "--m-peak": "0.6",
                } as CSSProperties
              }
            />
          </>
        ) : null}
      </div>

      <div className="night-sky__near">
        <div className="ns-lamp" />
        <div
          className="ns-dust"
          style={
            {
              backgroundImage: DUST_BACKGROUND_IMAGE,
              backgroundSize: DUST_BACKGROUND_SIZE,
            } as CSSProperties
          }
        />

        {stars.map((star, index) => (
          <span
            key={index}
            className={cn(
              "ns-star",
              `ns-star--${star.tone}`,
              star.feature && "ns-star--feature",
              star.extra && "ns-star--extra"
            )}
            style={star.style}
          />
        ))}

        {showOrbital ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <OrbitalArcs />
          </div>
        ) : null}

        {showConstellations ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[760px]">
            {children ?? <DefaultConstellations />}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function OrbitalArcs() {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="geometricPrecision"
      className="size-full opacity-95"
    >
      <g fill="none">
        {/* Top-right orbital cluster */}
        <circle
          cx="1160"
          cy="210"
          r="210"
          stroke="rgba(224,192,138,0.24)"
          strokeWidth="1.15"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="1160"
          cy="210"
          r="305"
          stroke="rgba(212,164,236,0.20)"
          strokeWidth="1.05"
          strokeDasharray="4 7"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="1160"
          cy="210"
          r="395"
          stroke="rgba(224,192,138,0.14)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />

        {/* Matching bottom-left orbital cluster */}
        <circle
          cx="280"
          cy="690"
          r="210"
          stroke="rgba(224,192,138,0.24)"
          strokeWidth="1.15"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="280"
          cy="690"
          r="305"
          stroke="rgba(212,164,236,0.20)"
          strokeWidth="1.05"
          strokeDasharray="3 8"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="280"
          cy="690"
          r="395"
          stroke="rgba(224,192,138,0.14)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <circle cx="978" cy="316" r="2.2" fill="rgba(246,227,176,0.72)" />
      <circle cx="892" cy="356" r="1.7" fill="rgba(212,164,236,0.68)" />
      <circle cx="462" cy="584" r="2.2" fill="rgba(246,227,176,0.72)" />
      <circle cx="548" cy="544" r="1.7" fill="rgba(212,164,236,0.68)" />
    </svg>
  )
}

/** Transparent ambient dusk-plum wash and orbital geometry designed to feather softly over the main NightSky. */
export function NightSkyOrbitalOverlay({
  className,
}: {
  readonly className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_44%_at_50%_48%,rgba(146,74,162,0.26)_0%,rgba(192,98,154,0.14)_34%,rgba(224,192,138,0.07)_56%,transparent_78%)]" />
      <OrbitalArcs />
    </div>
  )
}

const LEFT_PATH = "M110 175 L168 130 L234 150 L264 202"
const RIGHT_PATH = "M1196 168 L1258 134 L1322 172 L1292 222 L1228 206 Z"

function DefaultConstellations() {
  return (
    <svg viewBox="0 0 1440 760" preserveAspectRatio="xMidYMin slice" className="size-full">
      <path d={LEFT_PATH} pathLength={1} className="ns-constellation-line" />
      <circle
        r="2.2"
        fill="var(--brass-bright)"
        className="ns-constellation-tracer"
        style={{ offsetPath: `path("${LEFT_PATH}")` }}
      />
      {[
        [110, 175],
        [168, 130],
        [234, 150],
        [264, 202],
      ].map(([cx, cy], i) => (
        <circle key={`l-${i}`} cx={cx} cy={cy} r="1.8" fill="rgba(243,236,223,0.7)" />
      ))}

      <path
        d={RIGHT_PATH}
        pathLength={1}
        className="ns-constellation-line"
        style={{ "--ns-const-delay": "1.2s" } as CSSProperties}
      />
      <circle
        r="2.2"
        fill="var(--brass-bright)"
        className="ns-constellation-tracer"
        style={{ offsetPath: `path("${RIGHT_PATH}")`, "--ns-const-delay": "3s" } as CSSProperties}
      />
      {[
        [1196, 168],
        [1258, 134],
        [1322, 172],
        [1292, 222],
        [1228, 206],
      ].map(([cx, cy], i) => (
        <circle key={`r-${i}`} cx={cx} cy={cy} r="1.8" fill="rgba(243,236,223,0.7)" />
      ))}
    </svg>
  )
}
