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

const BORDER_MASK_STYLE: React.CSSProperties = {
  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  maskComposite: "exclude",
}

const cardVariants = cva(
  [
    "group/card relative isolate flex flex-col rounded-2xl border text-card-foreground transition-[transform,translate,border-color,box-shadow,background-color] duration-300 ease-out",
    "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
  ],
  {
    variants: {
      variant: {
        default: [
          "border-[rgba(224,192,138,0.18)] bg-[rgba(20,18,50,0.68)] backdrop-blur-xl",
          "shadow-[0_12px_32px_rgba(3,3,16,0.42),inset_0_1px_0_rgba(255,245,214,0.08)]",
        ],
        glass: [
          "border-[rgba(224,192,138,0.24)] bg-[rgba(24,20,54,0.52)] backdrop-blur-xl",
          "shadow-[0_14px_36px_rgba(3,3,16,0.46),inset_0_1px_0_rgba(255,245,214,0.12)]",
        ],
        outline: [
          "border-[rgba(201,168,117,0.26)] bg-transparent backdrop-blur-sm",
          "shadow-[inset_0_1px_0_rgba(246,227,176,0.08)]",
        ],
        ghost: "border-transparent bg-transparent shadow-none",
      },
      interactive: {
        true: "cursor-pointer hover:-translate-y-0.5 hover:border-[rgba(233,199,123,0.42)] hover:shadow-[0_18px_40px_rgba(3,3,16,0.56),inset_0_1px_0_rgba(255,245,214,0.14)]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      interactive: false,
    },
  }
)

export type CardGlowMode = "none" | "proximity" | "flare" | "hover-loop"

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

function CardProximityGlowLayer() {
  return (
    <div
      aria-hidden="true"
      style={{ opacity: "var(--card-glow-alpha, 0)" }}
      className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] transition-opacity duration-200"
    >
      <div
        style={{
          ...BORDER_MASK_STYLE,
          background:
            "radial-gradient(220px circle at var(--card-glow-x, -999px) var(--card-glow-y, -999px), rgba(246, 227, 176, 0.72), rgba(224, 186, 112, 0.24) 44%, transparent 72%)",
        }}
        className="absolute inset-0 rounded-[inherit] p-[1.25px]"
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

export type CardProps = React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    glow?: CardGlowMode
  }

function CardRoot({
  ref,
  variant = "default",
  interactive = false,
  glow,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ...props
}: CardProps) {
  const group = React.useContext(CardGroupContext)
  const localRef = React.useRef<HTMLDivElement | null>(null)
  const [isHovered, setIsHovered] = React.useState(false)

  const resolvedGlow: CardGlowMode = glow ?? (group ? "proximity" : "none")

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
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(cardVariants({ variant, interactive, className }))}
      {...props}
    >
      {resolvedGlow === "proximity" ? <CardProximityGlowLayer /> : null}
      {resolvedGlow === "flare" || resolvedGlow === "hover-loop" ? (
        <CardAnimatedFlareLayer mode={resolvedGlow} isHovered={isHovered} />
      ) : null}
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

const Card = Object.assign(CardRoot, {
  Group: CardGroup,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Action: CardAction,
  Content: CardContent,
  Footer: CardFooter,
})

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardGroup,
  CardHeader,
  CardTitle,
  cardVariants,
}
