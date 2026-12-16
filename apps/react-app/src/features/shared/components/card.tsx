import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { cn } from "@/features/shared/lib/utils"
import { StarIcon } from "../icons/star"

const BORDER_MASK_STYLE: React.CSSProperties = {
  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  maskComposite: "exclude",
}

const NOTCH_RADIUS = 20

function buildNotchedPath(w: number, h: number, radius: number, inset: number) {
  const r = Math.max(1, radius - inset)
  return [
    `M ${radius} ${inset}`,
    `H ${w - radius}`,
    `A ${r} ${r} 0 0 0 ${w - inset} ${radius}`,
    `V ${h - radius}`,
    `A ${r} ${r} 0 0 0 ${w - radius} ${h - inset}`,
    `H ${radius}`,
    `A ${r} ${r} 0 0 0 ${inset} ${h - radius}`,
    `V ${radius}`,
    `A ${r} ${r} 0 0 0 ${radius} ${inset}`,
    "Z",
  ].join(" ")
}

function useElementSize<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    const update = () => {
      const nextWidth = Math.round(el.clientWidth)
      const nextHeight = Math.round(el.clientHeight)
      setSize((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight }
      )
    }

    update()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, size }
}

const CARD_SURFACE_FILL = {
  default: "bg-[rgba(20,18,50,0.68)] backdrop-blur-xl",
  glass: "bg-[rgba(24,20,54,0.52)] backdrop-blur-xl",
  outline: "bg-transparent backdrop-blur-sm",
  ghost: "bg-transparent",
  featured:
    "bg-[radial-gradient(125%_85%_at_50%_0%,rgba(224,192,138,0.18)_0%,rgba(34,27,68,0.80)_46%,rgba(18,15,44,0.86)_100%)] backdrop-blur-xl",
  luxe:
    "bg-[radial-gradient(120%_80%_at_50%_0%,rgba(108,82,192,0.16)_0%,rgba(28,21,64,0.78)_46%,rgba(16,13,42,0.86)_100%)] backdrop-blur-xl",
} as const

const cardVariants = cva(
  [
    "group/card relative isolate flex flex-col text-card-foreground transition-[transform,translate,border-color,box-shadow,background-color] duration-400 ease-out",
    "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
  ],
  {
    variants: {
      variant: {
        default: "",
        glass: "",
        outline: "",
        ghost: "",
        featured: "",
        luxe: "",
      },
      interactive: {
        true: "cursor-pointer hover:-translate-y-0.5",
        false: "",
      },
      shape: {
        rounded: "rounded-2xl border",
        notched:
          "rounded-none border-0 bg-transparent bg-none shadow-none backdrop-blur-none",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        shape: "rounded",
        className: [
          CARD_SURFACE_FILL.default,
          "border-[rgba(224,192,138,0.18)] shadow-[0_12px_32px_rgba(3,3,16,0.42),inset_0_1px_0_rgba(255,245,214,0.08)]",
        ],
      },
      {
        variant: "glass",
        shape: "rounded",
        className: [
          CARD_SURFACE_FILL.glass,
          "border-[rgba(224,192,138,0.24)] shadow-[0_14px_36px_rgba(3,3,16,0.46),inset_0_1px_0_rgba(255,245,214,0.12)]",
        ],
      },
      {
        variant: "outline",
        shape: "rounded",
        className: [
          CARD_SURFACE_FILL.outline,
          "border-[rgba(201,168,117,0.26)] shadow-[inset_0_1px_0_rgba(246,227,176,0.08)]",
        ],
      },
      {
        variant: "ghost",
        shape: "rounded",
        className: [CARD_SURFACE_FILL.ghost, "border-transparent shadow-none"],
      },
      {
        variant: "featured",
        shape: "rounded",
        className: [
          CARD_SURFACE_FILL.featured,
          "border-[rgba(224,192,138,0.44)] shadow-[0_18px_48px_rgba(3,3,16,0.58),0_0_36px_rgba(224,192,138,0.14),inset_0_1px_0_rgba(255,245,214,0.20)]",
        ],
      },
      {
        variant: "luxe",
        shape: "rounded",
        className: [
          CARD_SURFACE_FILL.luxe,
          "border-[rgba(158,140,216,0.26)] shadow-[0_16px_42px_rgba(3,3,16,0.54),0_0_24px_rgba(132,104,218,0.09),inset_0_1px_0_rgba(224,212,255,0.14)]",
        ],
      },
      {
        interactive: true,
        shape: "rounded",
        className:
          "hover:border-[rgba(233,199,123,0.42)] hover:shadow-[0_18px_40px_rgba(3,3,16,0.56),inset_0_1px_0_rgba(255,245,214,0.14)]",
      },
      {
        variant: "luxe",
        interactive: true,
        shape: "rounded",
        className:
          "hover:border-[rgba(208,186,255,0.62)] hover:shadow-[0_24px_56px_rgba(3,3,16,0.68),0_0_48px_rgba(148,112,248,0.28),0_0_18px_rgba(233,199,123,0.10),inset_0_1px_0_rgba(244,234,255,0.34)]",
      },
    ],
    defaultVariants: {
      variant: "default",
      interactive: false,
      shape: "rounded",
    },
  }
)

const cardSurfaceVariants = cva(
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
  {
    variants: {
      variant: CARD_SURFACE_FILL,
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardSpotlightVariants = cva(
  "size-full opacity-0 transition-opacity duration-400 ease-out group-hover/card:opacity-100 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "bg-[radial-gradient(96%_68%_at_50%_0%,rgba(205,220,248,0.12)_0%,rgba(168,188,230,0.04)_44%,transparent_76%)]",
        glass:
          "bg-[radial-gradient(96%_68%_at_50%_0%,rgba(205,220,248,0.12)_0%,rgba(168,188,230,0.04)_44%,transparent_76%)]",
        outline:
          "bg-[radial-gradient(96%_68%_at_50%_0%,rgba(205,220,248,0.12)_0%,rgba(168,188,230,0.04)_44%,transparent_76%)]",
        ghost:
          "bg-[radial-gradient(96%_68%_at_50%_0%,rgba(205,220,248,0.12)_0%,rgba(168,188,230,0.04)_44%,transparent_76%)]",
        featured:
          "bg-[radial-gradient(112%_72%_at_50%_0%,rgba(246,227,176,0.12)_0%,rgba(224,186,112,0.04)_48%,transparent_78%)]",
        luxe:
          "bg-[radial-gradient(108%_76%_at_50%_0%,rgba(196,164,255,0.24)_0%,rgba(233,199,123,0.08)_38%,rgba(124,86,228,0.08)_58%,transparent_80%)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardNotchedOuterStrokeVariants = cva(
  "transition-colors duration-400 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "stroke-[rgba(224,192,138,0.34)] group-hover/card:stroke-[rgba(246,227,176,0.66)]",
        glass:
          "stroke-[rgba(224,192,138,0.34)] group-hover/card:stroke-[rgba(246,227,176,0.66)]",
        outline:
          "stroke-[rgba(224,192,138,0.34)] group-hover/card:stroke-[rgba(246,227,176,0.66)]",
        ghost:
          "stroke-[rgba(224,192,138,0.28)] group-hover/card:stroke-[rgba(246,227,176,0.58)]",
        featured:
          "stroke-[rgba(233,199,123,0.62)] group-hover/card:stroke-[rgba(246,227,176,0.92)]",
        luxe:
          "stroke-[rgba(176,158,236,0.48)] group-hover/card:stroke-[rgba(218,200,255,0.88)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardNotchedOuterGlowVariants = cva(
  "opacity-0 blur-[3px] transition-opacity duration-400 ease-out group-hover/card:opacity-100 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "stroke-[rgba(246,227,176,0.24)]",
        glass: "stroke-[rgba(246,227,176,0.24)]",
        outline: "stroke-[rgba(246,227,176,0.24)]",
        ghost: "stroke-[rgba(246,227,176,0.18)]",
        featured: "stroke-[rgba(233,199,123,0.34)]",
        luxe: "stroke-[rgba(164,132,248,0.42)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardNotchedInnerStrokeVariants = cva(
  "transition-colors duration-400 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "stroke-[rgba(224,192,138,0.22)] group-hover/card:stroke-[rgba(246,227,176,0.42)]",
        glass:
          "stroke-[rgba(224,192,138,0.22)] group-hover/card:stroke-[rgba(246,227,176,0.42)]",
        outline:
          "stroke-[rgba(224,192,138,0.22)] group-hover/card:stroke-[rgba(246,227,176,0.42)]",
        ghost:
          "stroke-[rgba(224,192,138,0.20)] group-hover/card:stroke-[rgba(246,227,176,0.38)]",
        featured:
          "stroke-[rgba(224,192,138,0.24)] group-hover/card:stroke-[rgba(246,227,176,0.44)]",
        luxe:
          "stroke-[rgba(188,168,248,0.22)] group-hover/card:stroke-[rgba(218,200,255,0.46)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardNotchedStarVariants = cva(
  "pointer-events-none z-10 size-3.5 transition-transform duration-400 ease-out group-hover/card:scale-110 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "text-(--brass-bright)",
        glass: "text-(--brass-bright)",
        outline: "text-(--brass-bright)",
        ghost: "text-(--brass-bright)",
        featured: "text-(--brass-bright)",
        luxe: "text-[#ddd4f8] drop-shadow-[0_0_8px_rgba(164,132,248,0.48)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardProximityGlowVariants = cva(
  "absolute inset-0 rounded-[inherit] p-[1.25px]",
  {
    variants: {
      variant: {
        default:
          "bg-[radial-gradient(220px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(246,227,176,0.72),rgba(224,186,112,0.24)_44%,transparent_72%)]",
        glass:
          "bg-[radial-gradient(220px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(246,227,176,0.72),rgba(224,186,112,0.24)_44%,transparent_72%)]",
        outline:
          "bg-[radial-gradient(220px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(246,227,176,0.72),rgba(224,186,112,0.24)_44%,transparent_72%)]",
        ghost:
          "bg-[radial-gradient(220px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(246,227,176,0.72),rgba(224,186,112,0.24)_44%,transparent_72%)]",
        featured:
          "bg-[radial-gradient(220px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(246,227,176,0.72),rgba(224,186,112,0.24)_44%,transparent_72%)]",
        luxe:
          "bg-[radial-gradient(240px_circle_at_var(--card-glow-x,-999px)_var(--card-glow-y,-999px),rgba(214,192,255,0.85),rgba(156,118,246,0.32)_44%,transparent_72%)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const cardFiligreeVariants = cva(
  "pointer-events-none z-0 transition-colors duration-300",
  {
    variants: {
      variant: {
        notched: "absolute inset-[9px]",
        straight: "absolute inset-[8px] rounded-[11px] border",
      },
      tone: {
        brass: "text-[rgba(224,192,138,0.36)] group-hover/card:text-[rgba(246,227,176,0.56)]",
        amethyst:
          "text-[rgba(188,168,248,0.34)] group-hover/card:text-[rgba(214,196,255,0.62)]",
      },
    },
    compoundVariants: [
      {
        variant: "straight",
        tone: "brass",
        className:
          "border-[rgba(224,192,138,0.28)] group-hover/card:border-[rgba(246,227,176,0.44)]",
      },
      {
        variant: "straight",
        tone: "amethyst",
        className:
          "border-[rgba(176,158,236,0.15)] group-hover/card:border-[rgba(214,196,255,0.48)]",
      },
    ],
    defaultVariants: {
      variant: "notched",
      tone: "brass",
    },
  }
)

export type CardGlowMode = "none" | "proximity" | "flare" | "hover-loop"
export type CardVariant = NonNullable<VariantProps<typeof cardVariants>["variant"]>
export type CardShape = NonNullable<VariantProps<typeof cardVariants>["shape"]>
export type CardFiligreeTone = NonNullable<
  VariantProps<typeof cardFiligreeVariants>["tone"]
>
export type CardFiligreeVariant = NonNullable<
  VariantProps<typeof cardFiligreeVariants>["variant"]
>

type CardGroupContextValue = {
  readonly registerCard: (el: HTMLElement | null) => () => void
}

const CardGroupContext = React.createContext<CardGroupContextValue | null>(null)

export type CardGroupProps = React.ComponentPropsWithoutRef<"div"> & {
  proximityRadius?: number
}

function CardGroup({
  proximityRadius = 260,
  className,
  children,
  ...props
}: CardGroupProps) {
  const cardsRef = React.useRef(new Set<HTMLElement>())

  const registerCard = React.useCallback((el: HTMLElement | null) => {
    if (!el) return () => {}
    cardsRef.current.add(el)
    return () => {
      cardsRef.current.delete(el)
    }
  }, [])

  React.useEffect(() => {
    const updateCards = (clientX: number, clientY: number) => {
      for (const el of cardsRef.current) {
        const rect = el.getBoundingClientRect()
        const dx = Math.max(rect.left - clientX, 0, clientX - rect.right)
        const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom)
        const dist = Math.hypot(dx, dy)
        const alpha = dist >= proximityRadius ? 0 : Math.max(0, 1 - dist / proximityRadius)

        el.style.setProperty("--card-glow-x", `${clientX - rect.left}px`)
        el.style.setProperty("--card-glow-y", `${clientY - rect.top}px`)
        el.style.setProperty("--card-glow-alpha", (alpha * 0.72).toFixed(3))
      }
    }

    const clearCards = () => {
      for (const el of cardsRef.current) {
        el.style.setProperty("--card-glow-alpha", "0")
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      updateCards(event.clientX, event.clientY)
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerleave", clearCards)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerleave", clearCards)
    }
  }, [proximityRadius])

  const contextValue = React.useMemo<CardGroupContextValue>(
    () => ({ registerCard }),
    [registerCard]
  )

  return (
    <CardGroupContext.Provider value={contextValue}>
      <div data-slot="card-group" className={cn("relative", className)} {...props}>
        {children}
      </div>
    </CardGroupContext.Provider>
  )
}

function CardProximityGlowLayer({ variant }: { readonly variant: CardVariant }) {
  return (
    <div
      aria-hidden="true"
      style={{ opacity: "var(--card-glow-alpha, 0)" }}
      className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] transition-opacity duration-200"
    >
      <div
        style={BORDER_MASK_STYLE}
        className={cardProximityGlowVariants({ variant })}
      />
    </div>
  )
}

function CardAnimatedFlareLayer({
  mode,
  isHovered,
}: {
  readonly mode: "flare" | "hover-loop"
  readonly isHovered: boolean
}) {
  const layerRef = React.useRef<HTMLDivElement | null>(null)
  const [aspect, setAspect] = React.useState(4.2)
  const angle = useMotionValue(mode === "hover-loop" ? -32 : 0)
  const speedRef = React.useRef(0)
  const hoveredRef = React.useRef(isHovered)
  hoveredRef.current = isHovered
  const reducedMotion = Boolean(useReducedMotion())

  React.useLayoutEffect(() => {
    const el = layerRef.current
    if (!el) return
    const update = () => {
      if (el.offsetHeight > 0) {
        setAspect(Math.max(1, el.offsetWidth / el.offsetHeight))
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    speedRef.current = 0
  }, [mode, reducedMotion])

  React.useEffect(() => {
    if (reducedMotion || mode !== "flare") return

    const controls = animate(angle, isHovered ? 180 : 0, {
      duration: isHovered ? 0.82 : 0.64,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => controls.stop()
  }, [angle, isHovered, mode, reducedMotion])

  useAnimationFrame((_, delta) => {
    if (reducedMotion || mode !== "hover-loop") return
    const dt = Math.min(delta, 50) / 1000
    const targetSpeed = hoveredRef.current ? 46 : 0
    const easeRate = hoveredRef.current ? 4.8 : 3.6
    speedRef.current += (targetSpeed - speedRef.current) * (1 - Math.exp(-dt * easeRate))

    if (speedRef.current > 0.08) {
      angle.set((angle.get() + speedRef.current * dt) % 360)
    }
  })

  const conicRim = useMotionTemplate`conic-gradient(from ${angle}deg at 50% 50%, rgba(255,244,212,0.90) 0deg, rgba(233,195,120,0.52) 22deg, rgba(216,174,102,0.16) 42deg, transparent 58deg, transparent 122deg, rgba(216,174,102,0.16) 138deg, rgba(233,195,120,0.52) 158deg, rgba(255,244,212,0.90) 180deg, rgba(233,195,120,0.52) 202deg, rgba(216,174,102,0.16) 222deg, transparent 238deg, transparent 302deg, rgba(216,174,102,0.16) 318deg, rgba(233,195,120,0.52) 338deg, rgba(255,244,212,0.90) 360deg)`

  return (
    <motion.div
      ref={layerRef}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: isHovered ? 0.94 : 0 }}
      transition={
        mode === "hover-loop"
          ? { duration: isHovered ? 0.45 : 0.65, ease: [0.22, 1, 0.36, 1] }
          : { duration: isHovered ? 0.25 : 0.45, ease: "easeOut" }
      }
      className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit]"
    >
      <div className="absolute inset-0 rounded-[inherit] opacity-45 blur-[5px]">
        <div
          style={BORDER_MASK_STYLE}
          className="absolute inset-0 overflow-hidden rounded-[inherit] p-[2px]"
        >
          <motion.div
            style={{ x: "-50%", scaleX: aspect, background: conicRim }}
            className="absolute inset-y-0 left-1/2 aspect-square"
          />
        </div>
      </div>
      <div
        style={BORDER_MASK_STYLE}
        className="absolute inset-0 overflow-hidden rounded-[inherit] p-[1.25px]"
      >
        <motion.div
          style={{ x: "-50%", scaleX: aspect, background: conicRim }}
          className="absolute inset-y-0 left-1/2 aspect-square"
        />
      </div>
    </motion.div>
  )
}

function CardLuxeSheen() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-400 ease-out group-hover/card:opacity-100 motion-reduce:transition-none"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(232,216,255,0.22)_0%,rgba(164,130,248,0.08)_34%,transparent_64%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_92%,rgba(233,199,123,0.08)_0%,rgba(132,96,228,0.06)_36%,transparent_66%)]" />
    </div>
  )
}

function CardSpotlightLayer({
  variant,
  rounded = true,
}: {
  readonly variant: CardVariant
  readonly rounded?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="card-spotlight"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden",
        rounded && "rounded-[inherit]"
      )}
    >
      <div className={cardSpotlightVariants({ variant })} />
    </div>
  )
}

function CardNotchedShell({
  variant,
  spotlight,
}: {
  readonly variant: CardVariant
  readonly spotlight: boolean
}) {
  const { ref, size } = useElementSize<HTMLDivElement>()
  const innerGap = 25
  const innerInset = 6
  const hasSize = size.width > innerGap * 2 && size.height > innerGap * 2
  const outerStrokeClass = cardNotchedOuterStrokeVariants({ variant })
  const outerGlowClass = cardNotchedOuterGlowVariants({ variant })
  const innerStrokeClass = cardNotchedInnerStrokeVariants({ variant })
  const starClass = cardNotchedStarVariants({ variant })
  const outerPath = hasSize
    ? buildNotchedPath(size.width, size.height, NOTCH_RADIUS, 0.625)
    : undefined

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        data-slot="card-surface"
        style={{
          clipPath: hasSize
            ? `path("${buildNotchedPath(size.width, size.height, NOTCH_RADIUS, 0)}")`
            : undefined,
        }}
        className={cn(cardSurfaceVariants({ variant }), !hasSize && "opacity-0")}
      >
        {variant === "luxe" ? <CardLuxeSheen /> : null}
        {spotlight ? <CardSpotlightLayer variant={variant} rounded={false} /> : null}
      </div>

      {hasSize && outerPath ? (
        <svg
          data-slot="card-notched-frame"
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 block size-full overflow-visible"
        >
          <path
            d={outerPath}
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
            className={outerGlowClass}
          />
          <path
            d={outerPath}
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
            className={outerStrokeClass}
          />
          <line
            x1={innerGap}
            y1={innerInset}
            x2={size.width - innerGap}
            y2={innerInset}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className={innerStrokeClass}
          />
          <line
            x1={innerGap}
            y1={size.height - innerInset}
            x2={size.width - innerGap}
            y2={size.height - innerInset}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className={innerStrokeClass}
          />
          <line
            x1={innerInset}
            y1={innerGap}
            x2={innerInset}
            y2={size.height - innerGap}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className={innerStrokeClass}
          />
          <line
            x1={size.width - innerInset}
            y1={innerGap}
            x2={size.width - innerInset}
            y2={size.height - innerGap}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className={innerStrokeClass}
          />
        </svg>
      ) : null}

      <StarIcon className={cn("absolute top-1.5 left-1.5 -translate-x-1/2 -translate-y-1/2", starClass)} />
      <StarIcon className={cn("absolute top-1.5 right-1.5 translate-x-1/2 -translate-y-1/2", starClass)} />
      <StarIcon className={cn("absolute bottom-1.5 left-1.5 -translate-x-1/2 translate-y-1/2", starClass)} />
      <StarIcon className={cn("absolute right-1.5 bottom-1.5 translate-x-1/2 translate-y-1/2", starClass)} />
    </div>
  )
}

export type CardProps = React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    glow?: CardGlowMode
    spotlight?: boolean
  }

function CardRoot({
  ref,
  variant = "default",
  interactive = false,
  glow,
  shape = "rounded",
  spotlight = false,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ...props
}: CardProps) {
  const group = React.useContext(CardGroupContext)
  const localRef = React.useRef<HTMLDivElement | null>(null)
  const [isHovered, setIsHovered] = React.useState(false)

  const resolvedVariant: CardVariant = variant ?? "default"
  const resolvedShape: CardShape = shape ?? "rounded"
  const isNotched = resolvedShape === "notched"
  const resolvedGlow: CardGlowMode = isNotched
    ? "none"
    : (glow ?? (group ? "proximity" : "none"))

  React.useEffect(() => {
    if (!group || resolvedGlow !== "proximity") return
    return group.registerCard(localRef.current)
  }, [group, resolvedGlow])

  // Track standalone mouse position smoothly when proximity is used outside <Card.Group>
  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (event) => {
    if (resolvedGlow !== "proximity" || group) return
    const el = localRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--card-glow-x", `${event.clientX - rect.left}px`)
    el.style.setProperty("--card-glow-y", `${event.clientY - rect.top}px`)
    el.style.setProperty("--card-glow-alpha", "0.72")
  }

  const handlePointerEnter: React.PointerEventHandler<HTMLDivElement> = (event) => {
    onPointerEnter?.(event)
    setIsHovered(true)
  }

  const handlePointerLeave: React.PointerEventHandler<HTMLDivElement> = (event) => {
    onPointerLeave?.(event)
    setIsHovered(false)
    if (resolvedGlow === "proximity" && !group && localRef.current) {
      localRef.current.style.setProperty("--card-glow-alpha", "0")
    }
  }

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node
      if (!ref) return
      if (typeof ref === "function") {
        ref(node)
      } else {
        ;(ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      }
    },
    [ref]
  )

  return (
    <div
      ref={setRefs}
      data-slot="card"
      data-glow={resolvedGlow}
      data-shape={resolvedShape}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(
        cardVariants({
          variant: resolvedVariant,
          interactive,
          shape: resolvedShape,
        }),
        className
      )}
      {...props}
    >
      {resolvedGlow === "proximity" ? (
        <CardProximityGlowLayer variant={resolvedVariant} />
      ) : null}
      {resolvedGlow === "flare" || resolvedGlow === "hover-loop" ? (
        <CardAnimatedFlareLayer mode={resolvedGlow} isHovered={isHovered} />
      ) : null}

      {isNotched ? (
        <CardNotchedShell variant={resolvedVariant} spotlight={spotlight} />
      ) : (
        <>
          {resolvedVariant === "luxe" ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
            >
              <CardLuxeSheen />
            </div>
          ) : null}
          {spotlight ? <CardSpotlightLayer variant={resolvedVariant} /> : null}
        </>
      )}

      {children}
    </div>
  )
}

function CardHeader({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 px-6 pt-6", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("font-serif text-lg leading-snug text-foreground", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-xs leading-relaxed text-muted-foreground sm:text-sm", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div data-slot="card-content" className={cn("px-6 py-4", className)} {...props} />
  )
}

function CardFooter({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center gap-3 px-6 pb-6", className)}
      {...props}
    />
  )
}

function CardFiligree({
  tone = "brass",
  variant,
  showCornerStars,
  className,
}: VariantProps<typeof cardFiligreeVariants> & {
  readonly showCornerStars?: boolean
  readonly className?: string
}) {
  const { ref, size } = useElementSize<HTMLDivElement>()
  const resolvedTone: CardFiligreeTone = tone ?? "brass"
  const resolvedVariant: CardFiligreeVariant =
    variant ?? (resolvedTone === "amethyst" ? "straight" : "notched")
  const withStars = showCornerStars ?? resolvedTone !== "amethyst"
  const notchRadius = 16
  const hasSize = size.width > notchRadius * 2 && size.height > notchRadius * 2

  if (resolvedVariant === "straight") {
    return (
      <div
        aria-hidden="true"
        data-slot="card-filigree"
        data-tone={resolvedTone}
        data-variant="straight"
        className={cn(cardFiligreeVariants({ variant: "straight", tone: resolvedTone }), className)}
      />
    )
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="card-filigree"
      data-tone={resolvedTone}
      data-variant="notched"
      className={cn(cardFiligreeVariants({ variant: "notched", tone: resolvedTone }), className)}
    >
      {hasSize ? (
        <svg
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          fill="none"
          className="block size-full"
        >
          <path
            d={buildNotchedPath(size.width, size.height, notchRadius, 0.5)}
            stroke="currentColor"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : null}

      {withStars ? (
        <>
          <StarIcon className="absolute -top-px -left-px size-3 text-(--brass-bright)" />
          <StarIcon className="absolute -top-px -right-px size-3 text-(--brass-bright)" />
          <StarIcon className="absolute -bottom-px -left-px size-3 text-(--brass-bright)" />
          <StarIcon className="absolute -right-px -bottom-px size-3 text-(--brass-bright)" />
        </>
      ) : null}
    </div>
  )
}

const Card = Object.assign(CardRoot, {
  Group: CardGroup,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Action: CardAction,
  Content: CardContent,
  Footer: CardFooter,
  Filigree: CardFiligree,
})

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFiligree,
  CardFooter,
  CardGroup,
  CardHeader,
  CardTitle,
  cardFiligreeVariants,
  cardVariants,
}
