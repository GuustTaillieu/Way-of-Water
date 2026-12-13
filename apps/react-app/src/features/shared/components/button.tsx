import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import {
  motion,
  useAnimate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { cn } from "@/features/shared/lib/utils"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[transform,border-color,box-shadow,background,color] duration-250 ease-out outline-none select-none",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20",
    "[&[data-pending]]:cursor-wait [&[data-pending]]:opacity-85",
    "[&:not([data-pending])_[data-show=pending]]:hidden [&[data-pending]_[data-show=idle]]:hidden",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "[&_svg[data-icon=inline-end]]:transition-transform [&_svg[data-icon=inline-end]]:duration-300 group-hover/button:[&_svg[data-icon=inline-end]]:translate-x-0.5",
  ],
  {
    variants: {
      variant: {
        default: [
          "overflow-visible border-[rgba(233,199,123,0.34)] text-[#f9f2e4] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(224,178,108,0.20)_0%,rgba(132,90,56,0.16)_52%,rgba(34,27,66,0.56)_100%)]",
          "shadow-[0_10px_24px_rgba(3,3,16,0.46),inset_0_1px_4px_rgba(255,245,214,0.10)]",
          "hover:-translate-y-px",
          "aria-expanded:border-[rgba(233,199,123,0.72)]",
        ],
        "amber-glass": [
          "overflow-visible border-[rgba(233,199,123,0.34)] text-[#f9f2e4] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(224,178,108,0.20)_0%,rgba(132,90,56,0.16)_52%,rgba(34,27,66,0.56)_100%)]",
          "shadow-[0_10px_24px_rgba(3,3,16,0.46),inset_0_1px_4px_rgba(255,245,214,0.10)]",
          "hover:-translate-y-px",
          "aria-expanded:border-[rgba(233,199,123,0.72)]",
        ],
        "amber-sweep": [
          "overflow-hidden border-[rgba(233,199,123,0.62)] text-[#f9f2e4] backdrop-blur-md",
          "bg-[linear-gradient(135deg,rgba(224,178,108,0.30)_0%,rgba(148,100,62,0.24)_52%,rgba(44,34,82,0.52)_100%)]",
          "shadow-[0_0_26px_rgba(216,168,96,0.22),0_10px_24px_rgba(3,3,16,0.44),inset_0_2px_6px_rgba(255,245,214,0.16)]",
          "hover:-translate-y-px hover:border-[rgba(233,199,123,0.88)] hover:shadow-[0_0_34px_rgba(224,192,138,0.34),0_12px_28px_rgba(3,3,16,0.52),inset_0_2px_8px_rgba(255,245,214,0.22)]",
          "aria-expanded:border-[rgba(233,199,123,0.88)]",
        ],
        parchment: [
          "overflow-visible rounded-[3px] border-0 bg-transparent font-serif text-[#1a1529]",
          "hover:-translate-y-px",
        ],
        outline: [
          "overflow-hidden border-[rgba(201,168,117,0.46)] bg-[rgba(201,168,117,0.10)] text-foreground backdrop-blur-md",
          "shadow-[inset_0_1px_0_rgba(246,227,176,0.14)]",
          "hover:border-[rgba(233,199,123,0.82)] hover:bg-[rgba(224,192,138,0.18)] hover:text-[#f6e3b0] hover:shadow-[0_0_22px_rgba(224,192,138,0.2)]",
          "aria-expanded:bg-[rgba(224,192,138,0.18)] aria-expanded:text-[#f6e3b0]",
        ],
        brass: [
          "overflow-hidden border-(--brass) font-serif text-(--bg-deep)",
          "bg-[radial-gradient(120%_140%_at_50%_0%,#f6e3b0_0%,#e0c08a_45%,#c9a875_100%)]",
          "shadow-[0_8px_24px_rgba(3,3,16,0.45),inset_0_1px_0_rgba(255,248,228,0.72)]",
          "hover:-translate-y-px hover:border-(--brass-bright) hover:bg-[radial-gradient(120%_140%_at_50%_0%,#faecc6_0%,#ebd09d_48%,#d6b680_100%)] hover:shadow-[0_0_28px_rgba(224,192,138,0.34),0_12px_28px_rgba(3,3,16,0.52)]",
        ],
        secondary: [
          "overflow-hidden border-border bg-secondary text-secondary-foreground backdrop-blur-md",
          "hover:border-[rgba(224,192,138,0.35)] hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)]",
        ],
        ghost: [
          "border-0 bg-transparent text-muted-foreground",
          "hover:bg-[rgba(224,192,138,0.10)] hover:text-[#f6e3b0] hover:shadow-[0_0_18px_rgba(224,192,138,0.10)]",
          "aria-expanded:bg-[rgba(224,192,138,0.10)] aria-expanded:text-[#f6e3b0]",
        ],
        destructive: [
          "bg-destructive/15 text-destructive border-destructive/30",
          "hover:bg-destructive/25 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        ],
        link: "rounded-none border-0 text-primary underline-offset-4 hover:underline",
        plain: "h-auto rounded-none border-0 bg-transparent px-0 text-inherit shadow-none",
      },
      size: {
        default:
          "h-10 gap-2 px-5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-3 text-xs has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-xs has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        lg: "h-12 gap-2.5 px-7 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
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

const BORDER_MASK_STYLE: React.CSSProperties = {
  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  maskComposite: "exclude",
}

function ParchmentPaperLayer() {
  const rawId = React.useId()
  const filterId = `parchment-deckle-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-8%" y="-14%" width="116%" height="128%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Displacement filter lives only on this backing sheet so label text stays crisp */}
      <span
        style={{ filter: `url(#${filterId})` }}
        className="absolute inset-0 block rounded-[3px] bg-[linear-gradient(165deg,#f5e8c8_0%,#ebd8a6_55%,#dec58a_100%)] shadow-[0_6px_16px_rgba(3,3,16,0.48),inset_0_0_16px_rgba(148,104,42,0.34),inset_0_0_2px_rgba(104,70,28,0.42)] transition-[filter,background] duration-250 group-hover/button:bg-[linear-gradient(165deg,#faefd2_0%,#f1e0b2_55%,#e5cd96_100%)]"
      />
    </span>
  )
}

function MirroredBorderFlare({ angle }: { readonly angle: ReturnType<typeof useMotionValue<number>> }) {
  // Subtle symmetrical shimmer mirrored 180deg across center along the pill border only
  const conicFlare = useMotionTemplate`conic-gradient(from ${angle}deg at 50% 50%, rgba(248,232,188,0.56) 0deg, rgba(224,186,112,0.30) 14deg, rgba(201,168,117,0.08) 38deg, transparent 68deg, transparent 142deg, rgba(201,168,117,0.08) 162deg, rgba(248,232,188,0.56) 180deg, rgba(224,186,112,0.30) 194deg, rgba(201,168,117,0.08) 218deg, transparent 248deg, transparent 322deg, rgba(201,168,117,0.08) 342deg, rgba(248,232,188,0.56) 360deg)`

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/button:opacity-85"
    >
      <span className="absolute inset-0 rounded-[inherit] opacity-40 blur-[4px]">
        <motion.span
          style={{ ...BORDER_MASK_STYLE, background: conicFlare }}
          className="absolute inset-0 rounded-[inherit] p-[1.5px]"
        />
      </span>

      <motion.span
        style={{ ...BORDER_MASK_STYLE, background: conicFlare }}
        className="absolute inset-0 rounded-[inherit] p-[1px]"
      />
    </span>
  )
}

function Button({
  className,
  variant = "default",
  size = "default",
  children,
  onPointerEnter,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants>) {
  const [glazeScope, animateGlaze] = useAnimate<HTMLSpanElement>()
  const rawAngle = useMotionValue(-45)
  const smoothAngle = useSpring(rawAngle, { stiffness: 200, damping: 28, mass: 0.5 })
  const continuousAngleRef = React.useRef(-45)
  const reducedMotion = useReducedMotion()

  const isCursorGlass = (variant === "default" || variant === "amber-glass") && typeof children !== "function"
  const isSweepGlass = variant === "amber-sweep" && typeof children !== "function"
  const isParchment = variant === "parchment" && typeof children !== "function"
  const needsLayerWrap = isCursorGlass || isSweepGlass || isParchment

  const updatePointerAngle = (event: React.PointerEvent<HTMLButtonElement>, snap = false) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const halfW = rect.width / 2
    const halfH = rect.height / 2
    if (halfW <= 0 || halfH <= 0) return

    const nx = (event.clientX - (rect.left + halfW)) / halfW
    const ny = (event.clientY - (rect.top + halfH)) / halfH

    // Keep flare steady inside the central label zone so slight middle jitters never flip the angle
    if (!snap && Math.hypot(nx, ny) < 0.35) return
    if (snap && Math.hypot(nx, ny) < 0.08) return

    const targetDeg = (Math.atan2(ny, nx) * 180) / Math.PI + 90
    if (snap) {
      continuousAngleRef.current = targetDeg
      rawAngle.jump(targetDeg)
      smoothAngle.jump(targetDeg)
      return
    }

    const delta = ((targetDeg - continuousAngleRef.current + 540) % 360) - 180
    continuousAngleRef.current += delta
    rawAngle.set(continuousAngleRef.current)
  }

  const handlePointerEnter: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerEnter?.(event)
    if (isCursorGlass && !reducedMotion) {
      updatePointerAngle(event, true)
    }
    if (isSweepGlass && !reducedMotion && glazeScope.current) {
      // One-way forward sweep from left to right; never rewinds when un-hovering
      animateGlaze([
        [glazeScope.current, { x: "-140%", opacity: 0 }, { duration: 0 }],
        [glazeScope.current, { x: "260%", opacity: [0, 0.9, 0] }, { duration: 0.72, ease: [0.22, 1, 0.36, 1] }],
      ])
    }
  }

  const handlePointerMove: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerMove?.(event)
    if (isCursorGlass && !reducedMotion) {
      updatePointerAngle(event)
    }
  }

  return (
    <ButtonPrimitive
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {needsLayerWrap ? (
        <>
          {isCursorGlass && !reducedMotion ? <MirroredBorderFlare angle={smoothAngle} /> : null}
          {isSweepGlass ? (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
              <motion.span
                ref={glazeScope}
                initial={{ x: "-140%", opacity: 0 }}
                className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[rgba(255,244,210,0.34)] to-transparent"
              />
            </span>
          ) : null}
          {isParchment ? <ParchmentPaperLayer /> : null}
          <span className="relative z-10 inline-flex items-center [flex-direction:inherit] [align-items:inherit] [justify-content:inherit] gap-[inherit]">
            {children}
          </span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
