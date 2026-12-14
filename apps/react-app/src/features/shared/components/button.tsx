import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import {
  animate,
  motion,
  useAnimate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
} from "motion/react"
import { cn } from "@/features/shared/lib/utils"

const buttonVariants = cva(
  [
    "group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[transform,border-color,box-shadow,background,color] duration-250 ease-out outline-none select-none",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20",
    "[&[data-pending]]:cursor-wait [&[data-pending]]:opacity-85",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "overflow-hidden border-(--brass) font-serif text-(--bg-deep)",
          "bg-[radial-gradient(120%_140%_at_50%_0%,#f6e3b0_0%,#e0c08a_45%,#c9a875_100%)]",
          "shadow-[0_8px_24px_rgba(3,3,16,0.45),inset_0_1px_0_rgba(255,248,228,0.72)]",
          "hover:-translate-y-px hover:border-(--brass-bright) hover:bg-[radial-gradient(120%_140%_at_50%_0%,#faecc6_0%,#ebd09d_48%,#d6b680_100%)] hover:shadow-[0_0_28px_rgba(224,192,138,0.34),0_12px_28px_rgba(3,3,16,0.52)]",
        ],
        flare: [
          "overflow-visible border-[rgba(233,199,123,0.34)] text-[#f9f2e4] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(224,178,108,0.20)_0%,rgba(132,90,56,0.16)_52%,rgba(34,27,66,0.56)_100%)]",
          "shadow-[0_10px_24px_rgba(3,3,16,0.46),inset_0_1px_4px_rgba(255,245,214,0.10)]",
          "hover:-translate-y-px",
          "aria-expanded:border-[rgba(233,199,123,0.72)]",
        ],
        sheen: [
          "overflow-hidden border-[rgba(233,199,123,0.62)] text-[#f9f2e4] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(224,178,108,0.30)_0%,rgba(148,100,62,0.24)_52%,rgba(44,34,82,0.52)_100%)]",
          "shadow-[0_0_26px_rgba(216,168,96,0.22),0_10px_24px_rgba(3,3,16,0.44),inset_0_2px_6px_rgba(255,245,214,0.16)]",
          "hover:-translate-y-px hover:border-[rgba(233,199,123,0.88)] hover:shadow-[0_0_34px_rgba(224,192,138,0.34),0_12px_28px_rgba(3,3,16,0.52),inset_0_2px_8px_rgba(255,245,214,0.22)]",
          "aria-expanded:border-[rgba(233,199,123,0.88)]",
        ],
        outline: [
          "overflow-hidden border-[rgba(201,168,117,0.46)] bg-[rgba(201,168,117,0.10)] text-foreground backdrop-blur-md",
          "shadow-[inset_0_1px_0_rgba(246,227,176,0.14)]",
          "hover:border-[rgba(233,199,123,0.82)] hover:bg-[rgba(224,192,138,0.18)] hover:text-[#f6e3b0] hover:shadow-[0_0_22px_rgba(224,192,138,0.2)]",
          "aria-expanded:bg-[rgba(224,192,138,0.18)] aria-expanded:text-[#f6e3b0]",
        ],
        secondary: [
          "overflow-hidden border-border bg-secondary text-secondary-foreground backdrop-blur-md",
          "hover:border-[rgba(224,192,138,0.35)] hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)]",
        ],
        success: [
          "overflow-hidden border-[rgba(116,214,168,0.44)] text-[#d4fae7] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(48,148,108,0.28)_0%,rgba(28,96,74,0.34)_55%,rgba(22,42,58,0.56)_100%)]",
          "shadow-[0_10px_24px_rgba(3,3,16,0.44),inset_0_1px_0_rgba(205,252,226,0.18)]",
          "hover:-translate-y-px hover:border-[rgba(134,230,185,0.78)] hover:bg-[linear-gradient(135deg,rgba(56,168,122,0.34)_0%,rgba(34,112,86,0.40)_55%,rgba(24,48,66,0.62)_100%)] hover:shadow-[0_0_26px_rgba(92,204,152,0.24),0_12px_28px_rgba(3,3,16,0.5)]",
        ],
        destructive: [
          "overflow-hidden bg-destructive/15 text-destructive border-destructive/35 backdrop-blur-md",
          "hover:bg-destructive/25 hover:border-destructive/60 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        ],
        ghost: [
          "border-0 bg-transparent text-muted-foreground",
          "hover:bg-[rgba(224,192,138,0.10)] hover:text-[#f6e3b0] hover:shadow-[0_0_18px_rgba(224,192,138,0.10)]",
          "aria-expanded:bg-[rgba(224,192,138,0.10)] aria-expanded:text-[#f6e3b0]",
        ],
        link: "rounded-none border-0 text-primary underline-offset-4 hover:underline",
        plain: "h-auto rounded-none border-0 bg-transparent px-0 text-inherit shadow-none",
      },
      size: {
        default: "h-10 gap-2 px-5 text-sm",
        xs: "h-7 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-xs",
        lg: "h-12 gap-2.5 px-7 text-base",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
      },
    },
    compoundVariants: [
      {
        variant: "plain",
        size: "default",
        class: "h-auto gap-1.5 px-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export type ButtonStatus = "idle" | "pending" | "success" | "error"
export type ButtonShakeIntensity = "subtle" | "medium" | "strong"
export type ButtonIconPreset =
  | "none"
  | "slide-right"
  | "slide-left"
  | "lift"
  | "fly-out"
  | "fly-cycle"

export type ButtonState = {
  readonly isHovered: boolean
  readonly isPressed: boolean
  readonly isPending: boolean
  readonly isDisabled: boolean
  readonly isHolding: boolean
  readonly status: ButtonStatus
  readonly error: unknown
}

const DEFAULT_BUTTON_STATE: ButtonState = {
  isHovered: false,
  isPressed: false,
  isPending: false,
  isDisabled: false,
  isHolding: false,
  status: "idle",
  error: undefined,
}

const ButtonStateContext = React.createContext<ButtonState>(DEFAULT_BUTTON_STATE)

function useButtonState() {
  return React.useContext(ButtonStateContext)
}

type HoldRegistration = {
  start: () => void
  cancel: () => void
}

type ButtonBehaviorContextValue = {
  readonly registerHold: (handlers: HoldRegistration | null) => void
  readonly setIsHolding: (holding: boolean) => void
  readonly pulseSuccess: () => void
  readonly triggerShake: (intensity: ButtonShakeIntensity, onEnd?: () => void) => void
}

const ButtonBehaviorContext = React.createContext<ButtonBehaviorContextValue | null>(null)

const BORDER_MASK_STYLE: React.CSSProperties = {
  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  maskComposite: "exclude",
}

const INNER_GLOW_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage:
    "radial-gradient(ellipse 96% 84% at 50% 50%, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.88) 72%, #000 100%)",
  maskImage:
    "radial-gradient(ellipse 96% 84% at 50% 50%, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.88) 72%, #000 100%)",
}

function MirroredBorderFlare({ isHovered }: { readonly isHovered: boolean }) {
  const flareRef = React.useRef<HTMLSpanElement | null>(null)
  const [aspect, setAspect] = React.useState(3.4)
  const angle = useMotionValue(0)

  React.useLayoutEffect(() => {
    const el = flareRef.current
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
    const controls = animate(angle, isHovered ? 180 : 0, {
      duration: isHovered ? 0.78 : 0.62,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => controls.stop()
  }, [angle, isHovered])

  // Conic angles evaluated on a 1:1 square and scaled horizontally by `aspect` keep glares ~73% of any button width.
  const conicFlare = useMotionTemplate`conic-gradient(from ${angle}deg at 50% 50%, rgba(255,244,212,0.92) 0deg, rgba(233,195,120,0.62) 20deg, rgba(216,174,102,0.22) 38deg, transparent 54deg, transparent 126deg, rgba(216,174,102,0.22) 142deg, rgba(233,195,120,0.62) 160deg, rgba(255,244,212,0.92) 180deg, rgba(233,195,120,0.62) 200deg, rgba(216,174,102,0.22) 218deg, transparent 234deg, transparent 306deg, rgba(216,174,102,0.22) 322deg, rgba(233,195,120,0.62) 340deg, rgba(255,244,212,0.92) 360deg)`
  const conicInnerGlow = useMotionTemplate`conic-gradient(from ${angle}deg at 50% 50%, rgba(248,214,142,0.32) 0deg, rgba(224,182,108,0.16) 28deg, transparent 58deg, transparent 122deg, rgba(224,182,108,0.16) 152deg, rgba(248,214,142,0.32) 180deg, rgba(224,182,108,0.16) 208deg, transparent 238deg, transparent 302deg, rgba(224,182,108,0.16) 332deg, rgba(248,214,142,0.32) 360deg)`

  return (
    <motion.span
      ref={flareRef}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: isHovered ? 0.98 : 0 }}
      transition={{ duration: isHovered ? 0.24 : 0.48, ease: "easeOut" }}
      className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit]"
    >
      {/* Subtle amber ambient glow emitted inward from both opposing border glares */}
      <span className="absolute inset-px overflow-hidden rounded-[inherit]">
        <span style={INNER_GLOW_MASK_STYLE} className="absolute inset-0 rounded-[inherit] blur-[8px]">
          <motion.span
            style={{ x: "-50%", scaleX: aspect, background: conicInnerGlow }}
            className="absolute inset-y-0 left-1/2 aspect-square"
          />
        </span>
      </span>

      <span className="absolute inset-0 rounded-[inherit] opacity-65 blur-[6px]">
        <span
          style={BORDER_MASK_STYLE}
          className="absolute inset-0 overflow-hidden rounded-[inherit] p-[2.5px]"
        >
          <motion.span
            style={{ x: "-50%", scaleX: aspect, background: conicFlare }}
            className="absolute inset-y-0 left-1/2 aspect-square"
          />
        </span>
      </span>

      <span
        style={BORDER_MASK_STYLE}
        className="absolute inset-0 overflow-hidden rounded-[inherit] p-[1.25px]"
      >
        <motion.span
          style={{ x: "-50%", scaleX: aspect, background: conicFlare }}
          className="absolute inset-y-0 left-1/2 aspect-square"
        />
      </span>
    </motion.span>
  )
}

const ICON_TRANSITION: Transition = { duration: 0.26, ease: [0.22, 1, 0.36, 1] }

function FlyPresetIcon({
  preset,
  isHovered,
  reducedMotion,
  children,
}: {
  readonly preset: "fly-out" | "fly-cycle"
  readonly isHovered: boolean
  readonly reducedMotion: boolean
  readonly children: React.ReactNode
}) {
  const hasMountedRef = React.useRef(false)
  const [flyOutScope, animateFlyOut] = useAnimate<HTMLSpanElement>()
  const [primaryScope, animatePrimary] = useAnimate<HTMLSpanElement>()
  const [secondaryScope, animateSecondary] = useAnimate<HTMLSpanElement>()

  React.useEffect(() => {
    if (reducedMotion) return
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    if (preset === "fly-out" && flyOutScope.current) {
      if (isHovered) {
        animateFlyOut(
          flyOutScope.current,
          { x: 12, y: -12, opacity: 0 },
          { duration: 0.22, ease: [0.4, 0, 0.2, 1] }
        )
      } else {
        animateFlyOut([
          [flyOutScope.current, { x: -12, y: 12, opacity: 0 }, { duration: 0 }],
          [flyOutScope.current, { x: 0, y: 0, opacity: 1 }, { duration: 0.3, ease: [0.22, 1, 0.36, 1] }],
        ])
      }
      return
    }

    if (preset === "fly-cycle" && primaryScope.current && secondaryScope.current) {
      if (isHovered) {
        animatePrimary([
          [primaryScope.current, { x: 0, y: 0, opacity: 1 }, { duration: 0 }],
          [primaryScope.current, { x: 12, y: -12, opacity: 0 }, { duration: 0.26, ease: [0.22, 1, 0.36, 1] }],
        ])
        animateSecondary([
          [secondaryScope.current, { x: -12, y: 12, opacity: 0 }, { duration: 0 }],
          [secondaryScope.current, { x: 0, y: 0, opacity: 1 }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] }],
        ])
      } else {
        animateSecondary([
          [secondaryScope.current, { x: 0, y: 0, opacity: 1 }, { duration: 0 }],
          [secondaryScope.current, { x: 12, y: -12, opacity: 0 }, { duration: 0.24, ease: [0.22, 1, 0.36, 1] }],
        ])
        animatePrimary([
          [primaryScope.current, { x: -12, y: 12, opacity: 0 }, { duration: 0 }],
          [primaryScope.current, { x: 0, y: 0, opacity: 1 }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] }],
        ])
      }
    }
  }, [animateFlyOut, animatePrimary, animateSecondary, flyOutScope, isHovered, preset, primaryScope, reducedMotion, secondaryScope])

  if (preset === "fly-out") {
    return (
      <motion.span
        ref={flyOutScope}
        initial={{ x: 0, y: 0, opacity: 1 }}
        className="inline-flex items-center justify-center"
      >
        {children}
      </motion.span>
    )
  }

  return (
    <span className="inline-grid place-items-center">
      <motion.span
        ref={primaryScope}
        initial={{ x: 0, y: 0, opacity: 1 }}
        className="col-start-1 row-start-1 inline-flex items-center justify-center"
      >
        {children}
      </motion.span>
      <motion.span
        ref={secondaryScope}
        aria-hidden="true"
        initial={{ x: -12, y: 12, opacity: 0 }}
        className="col-start-1 row-start-1 inline-flex items-center justify-center"
      >
        {children}
      </motion.span>
    </span>
  )
}

export type ButtonIconAnimate =
  | TargetAndTransition
  | ((state: ButtonState) => TargetAndTransition)

export type ButtonIconProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  preset?: ButtonIconPreset
  initial?: TargetAndTransition | boolean
  hover?: TargetAndTransition
  press?: TargetAndTransition
  animate?: ButtonIconAnimate
  transition?: Transition
  overflow?: "hidden" | "visible"
  children?: React.ReactNode | ((state: ButtonState) => React.ReactNode)
}

function ButtonIcon({
  preset = "none",
  initial,
  hover,
  press,
  animate: customAnimate,
  transition,
  overflow,
  className,
  children,
  ...props
}: ButtonIconProps) {
  const buttonState = useButtonState()
  const { isHovered, isPressed } = buttonState
  const reducedMotion = Boolean(useReducedMotion())

  const resolvedChildren = typeof children === "function" ? children(buttonState) : children
  const isFlyPreset = preset === "fly-out" || preset === "fly-cycle"
  const isClipped = overflow === "hidden" || (overflow !== "visible" && isFlyPreset)

  let motionTarget: TargetAndTransition | undefined
  if (!reducedMotion && !isFlyPreset) {
    if (customAnimate !== undefined || hover !== undefined || press !== undefined) {
      const baseTarget = typeof customAnimate === "function" ? customAnimate(buttonState) : customAnimate
      const restTarget = baseTarget ?? (typeof initial === "object" ? initial : { x: 0, y: 0, scale: 1, rotate: 0 })
      motionTarget = isPressed && press ? press : isHovered && hover ? hover : restTarget
    } else if (preset === "slide-right") {
      motionTarget = isHovered ? { x: 3.5, y: 0 } : { x: 0, y: 0 }
    } else if (preset === "slide-left") {
      motionTarget = isHovered ? { x: -3.5, y: 0 } : { x: 0, y: 0 }
    } else if (preset === "lift") {
      motionTarget = isHovered ? { x: 0, y: -2 } : { x: 0, y: 0 }
    }
  }

  return (
    <span
      data-slot="button-icon"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        isClipped && "-m-0.5 overflow-hidden p-0.5",
        className
      )}
      {...props}
    >
      {isFlyPreset ? (
        <FlyPresetIcon preset={preset} isHovered={isHovered} reducedMotion={reducedMotion}>
          {resolvedChildren}
        </FlyPresetIcon>
      ) : motionTarget ? (
        <motion.span
          initial={initial ?? false}
          animate={motionTarget}
          transition={transition ?? ICON_TRANSITION}
          className="inline-flex items-center justify-center"
        >
          {resolvedChildren}
        </motion.span>
      ) : (
        resolvedChildren
      )}
    </span>
  )
}

export type ButtonHoldProps = {
  duration?: number
  onConfirm: () => void
  onCancel?: () => void
  fillClassName?: string
}

function ButtonHold({
  duration = 1400,
  onConfirm,
  onCancel,
  fillClassName,
}: ButtonHoldProps) {
  const behavior = React.useContext(ButtonBehaviorContext)
  const { isDisabled, isPending } = useButtonState()
  const reducedMotion = useReducedMotion()
  const [fillScope, animateFill] = useAnimate<HTMLSpanElement>()
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const holdingRef = React.useRef(false)
  const onConfirmRef = React.useRef(onConfirm)
  const onCancelRef = React.useRef(onCancel)
  onConfirmRef.current = onConfirm
  onCancelRef.current = onCancel

  const cancel = React.useCallback(() => {
    if (!holdingRef.current) return
    holdingRef.current = false
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    behavior?.setIsHolding(false)
    if (fillScope.current) {
      animateFill(
        fillScope.current,
        { scaleX: 0 },
        { duration: reducedMotion ? 0 : 0.18, ease: "easeOut" }
      )
    }
    onCancelRef.current?.()
  }, [animateFill, behavior, fillScope, reducedMotion])

  const start = React.useCallback(() => {
    if (holdingRef.current || isDisabled || isPending) return
    holdingRef.current = true
    behavior?.setIsHolding(true)
    if (fillScope.current) {
      animateFill([
        [fillScope.current, { scaleX: 0, opacity: 1 }, { duration: 0 }],
        [fillScope.current, { scaleX: 1 }, { duration: Math.max(duration, 150) / 1000, ease: "linear" }],
      ])
    }
    timerRef.current = setTimeout(() => {
      holdingRef.current = false
      timerRef.current = null
      behavior?.setIsHolding(false)
      behavior?.pulseSuccess()
      if (fillScope.current) {
        animateFill(fillScope.current, { opacity: 0 }, { duration: 0.22 })
      }
      onConfirmRef.current()
    }, Math.max(duration, 150))
  }, [animateFill, behavior, duration, fillScope, isDisabled, isPending])

  React.useEffect(() => {
    if (!behavior) return
    behavior.registerHold({ start, cancel })
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      behavior.registerHold(null)
    }
  }, [behavior, cancel, start])

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
    >
      <motion.span
        ref={fillScope}
        initial={{ scaleX: 0, opacity: 0 }}
        style={{ transformOrigin: "left center" }}
        className={cn("block h-full w-full bg-current/25", fillClassName)}
      />
    </span>
  )
}

export type ButtonShakeProps = {
  when: unknown
  intensity?: ButtonShakeIntensity
  onShakeEnd?: () => void
}

function ButtonShake({ when, intensity = "medium", onShakeEnd }: ButtonShakeProps) {
  const behavior = React.useContext(ButtonBehaviorContext)
  const prevWhenRef = React.useRef<unknown>(when)
  const onShakeEndRef = React.useRef(onShakeEnd)
  onShakeEndRef.current = onShakeEnd

  React.useEffect(() => {
    if (!behavior) return
    if (Object.is(prevWhenRef.current, when)) return
    prevWhenRef.current = when
    if (!when) return
    behavior.triggerShake(intensity, onShakeEndRef.current)
  }, [behavior, intensity, when])

  return null
}

export type ButtonWhenProps = {
  status: ButtonStatus | readonly ButtonStatus[]
  className?: string
  children: React.ReactNode
}

function ButtonWhen({ status, className, children }: ButtonWhenProps) {
  const { status: currentStatus } = useButtonState()
  const reducedMotion = useReducedMotion()
  const matches = Array.isArray(status) ? status.includes(currentStatus) : status === currentStatus

  if (!matches) return null

  return (
    <motion.span
      key={currentStatus}
      initial={reducedMotion ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn("inline-flex items-center gap-[inherit]", className)}
    >
      {children}
    </motion.span>
  )
}

const SHAKE_OFFSETS: Record<ButtonShakeIntensity, number> = {
  subtle: 3,
  medium: 6,
  strong: 9,
}

function PendingStatusWatcher({
  pending,
  error,
  onComplete,
}: {
  readonly pending: boolean
  readonly error: unknown
  readonly onComplete: (error: unknown) => void
}) {
  const prevPendingRef = React.useRef(pending)
  const onCompleteRef = React.useRef(onComplete)
  onCompleteRef.current = onComplete

  React.useEffect(() => {
    const wasPending = prevPendingRef.current
    prevPendingRef.current = pending
    if (wasPending && !pending) {
      onCompleteRef.current(error)
    }
  }, [error, pending])

  return null
}

function mergeRefs<T>(...refs: ReadonlyArray<React.Ref<T> | undefined>) {
  return (value: T | null) => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === "function") {
        ref(value)
      } else {
        ;(ref as React.MutableRefObject<T | null>).current = value
      }
    }
  }
}

export type ButtonProps = Omit<React.ComponentProps<typeof ButtonPrimitive>, "children"> &
  VariantProps<typeof buttonVariants> & {
    status?: ButtonStatus
    children?: React.ReactNode | ((state: ButtonState) => React.ReactNode)
  }

function ButtonRoot({
  ref,
  className,
  variant = "default",
  size = "default",
  status: controlledStatus,
  children,
  disabled,
  onClick,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  ...props
}: ButtonProps) {
  const buttonElRef = React.useRef<HTMLButtonElement | null>(null)
  const [glazeScope, animateGlaze] = useAnimate<HTMLSpanElement>()
  const [isHovered, setIsHovered] = React.useState(false)
  const [isPressed, setIsPressed] = React.useState(false)
  const [isHolding, setIsHolding] = React.useState(false)
  const [autoStatus, setAutoStatus] = React.useState<ButtonStatus>("idle")
  const holdRef = React.useRef<HoldRegistration | null>(null)
  const pendingRef = React.useRef(false)
  const statusTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const reducedMotion = useReducedMotion()

  const isHoverFlare = variant === "flare"
  const isSheen = variant === "sheen"

  const scheduleAutoReset = React.useCallback((nextStatus: ButtonStatus, durationMs: number) => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    setAutoStatus(nextStatus)
    statusTimerRef.current = setTimeout(() => {
      setAutoStatus("idle")
      statusTimerRef.current = null
    }, durationMs)
  }, [])

  React.useEffect(() => {
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    }
  }, [])

  const handlePendingComplete = React.useCallback(
    (err: unknown) => {
      if (err) {
        scheduleAutoReset("error", 2000)
      } else {
        scheduleAutoReset("success", 1800)
      }
    },
    [scheduleAutoReset]
  )

  const triggerShake = React.useCallback(
    (intensity: ButtonShakeIntensity, onEnd?: () => void) => {
      const el = buttonElRef.current
      if (!el) return
      if (reducedMotion) {
        const controls = animate(
          el,
          { boxShadow: ["0 0 0 0 rgba(239,68,68,0)", "0 0 0 3px rgba(239,68,68,0.65)", "0 0 0 0 rgba(239,68,68,0)"] },
          { duration: 0.4 }
        )
        controls.then(() => onEnd?.())
        return
      }
      const d = SHAKE_OFFSETS[intensity]
      const controls = animate(
        el,
        { x: [0, -d, d, -d * 0.72, d * 0.72, -d * 0.35, 0] },
        { duration: 0.42, ease: "easeInOut" }
      )
      controls.then(() => onEnd?.())
    },
    [reducedMotion]
  )

  const registerHold = React.useCallback((handlers: HoldRegistration | null) => {
    holdRef.current = handlers
  }, [])

  const pulseSuccess = React.useCallback(() => {
    scheduleAutoReset("success", 1800)
  }, [scheduleAutoReset])

  const behaviorValue = React.useMemo<ButtonBehaviorContextValue>(
    () => ({ registerHold, setIsHolding, pulseSuccess, triggerShake }),
    [pulseSuccess, registerHold, triggerShake]
  )

  const handlePointerEnter: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerEnter?.(event)
    if (!disabled) setIsHovered(true)
    if (isSheen && !reducedMotion && glazeScope.current) {
      animateGlaze([
        [glazeScope.current, { x: "-140%", opacity: 0 }, { duration: 0 }],
        [glazeScope.current, { x: "260%", opacity: [0, 0.9, 0] }, { duration: 0.72, ease: [0.22, 1, 0.36, 1] }],
      ])
    }
  }

  const handlePointerLeave: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerLeave?.(event)
    setIsHovered(false)
    setIsPressed(false)
    holdRef.current?.cancel()
  }

  const handlePointerDown: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerDown?.(event)
    if (disabled || pendingRef.current || !event.isPrimary || event.button > 0) return
    setIsPressed(true)
    holdRef.current?.start()
  }

  const handlePointerUp: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerUp?.(event)
    setIsPressed(false)
    holdRef.current?.cancel()
  }

  const handlePointerCancel: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerCancel?.(event)
    setIsHovered(false)
    setIsPressed(false)
    holdRef.current?.cancel()
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (event) => {
    onKeyDown?.(event)
    if (disabled || pendingRef.current) return
    if ((event.key === " " || event.key === "Enter") && !event.repeat) {
      setIsPressed(true)
      holdRef.current?.start()
    }
  }

  const handleKeyUp: React.KeyboardEventHandler<HTMLButtonElement> = (event) => {
    onKeyUp?.(event)
    if (event.key === " " || event.key === "Enter") {
      setIsPressed(false)
      holdRef.current?.cancel()
    }
  }

  const handleClick: ButtonProps["onClick"] = (event, details) => {
    if (holdRef.current) {
      event.preventDefault()
      return
    }
    if (statusTimerRef.current) {
      clearTimeout(statusTimerRef.current)
      statusTimerRef.current = null
    }
    setAutoStatus("idle")
    return onClick?.(event, details)
  }

  return (
    <ButtonPrimitive
      ref={mergeRefs(ref, buttonElRef)}
      disabled={disabled}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {(uiState) => {
        pendingRef.current = uiState.pending
        const effectiveDisabled = Boolean(disabled) || uiState.disabled
        const resolvedStatus: ButtonStatus =
          controlledStatus ?? (uiState.pending ? "pending" : autoStatus)
        const stateValue: ButtonState = {
          isHovered: isHovered && !effectiveDisabled,
          isPressed: isPressed && !effectiveDisabled,
          isPending: uiState.pending,
          isDisabled: effectiveDisabled,
          isHolding,
          status: resolvedStatus,
          error: uiState.error,
        }

        const innerContent = typeof children === "function" ? children(stateValue) : children

        return (
          <ButtonBehaviorContext.Provider value={behaviorValue}>
            <ButtonStateContext.Provider value={stateValue}>
              <PendingStatusWatcher
                pending={uiState.pending}
                error={uiState.error}
                onComplete={handlePendingComplete}
              />
              {isHoverFlare && !reducedMotion ? (
                <MirroredBorderFlare isHovered={stateValue.isHovered} />
              ) : null}
              {isSheen ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
                >
                  <motion.span
                    ref={glazeScope}
                    initial={{ x: "-140%", opacity: 0 }}
                    className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[rgba(255,244,210,0.34)] to-transparent"
                  />
                </span>
              ) : null}
              {innerContent}
            </ButtonStateContext.Provider>
          </ButtonBehaviorContext.Provider>
        )
      }}
    </ButtonPrimitive>
  )
}

const Button = Object.assign(ButtonRoot, {
  Icon: ButtonIcon,
  Hold: ButtonHold,
  Shake: ButtonShake,
  When: ButtonWhen,
})

export {
  Button,
  ButtonHold,
  ButtonIcon,
  ButtonShake,
  ButtonWhen,
  buttonVariants,
  useButtonState,
}
