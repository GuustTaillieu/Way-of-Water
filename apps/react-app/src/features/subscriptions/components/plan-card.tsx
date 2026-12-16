import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Badge, type BadgeProps } from "@/features/shared/components/badge"
import { Card, type CardProps } from "@/features/shared/components/card"
import { StarIcon } from "@/features/shared/icons/star"
import { cn } from "@/features/shared/lib/utils"
import {
  PlanFeatureList,
  type PlanFeatureVariant,
} from "@/features/subscriptions/components/plan-feature-list"

export type PlanCardProps = CardProps

const emblemHaloVariants = cva(
  "pointer-events-none absolute inset-4 rounded-full opacity-0 blur-lg transition-opacity duration-400 ease-out group-hover/card:opacity-100 motion-reduce:transition-none",
  {
    variants: {
      effect: {
        dew: "bg-[radial-gradient(circle,rgba(205,220,248,0.18)_0%,rgba(148,176,232,0.06)_48%,transparent_74%)]",
        lotus:
          "bg-[radial-gradient(circle,rgba(246,227,176,0.20)_0%,rgba(224,186,112,0.06)_48%,transparent_74%)]",
        lantern:
          "bg-[radial-gradient(circle,rgba(233,190,120,0.26)_0%,rgba(164,132,240,0.12)_52%,transparent_76%)]",
      },
    },
    defaultVariants: {
      effect: "dew",
    },
  }
)

const emblemMotionVariants = cva(
  "relative z-10 size-full drop-shadow-[0_14px_22px_rgba(3,3,16,0.75)] transition-transform duration-400 ease-out motion-reduce:transition-none",
  {
    variants: {
      effect: {
        dew: "group-hover/card:-translate-y-2 group-hover/card:scale-[1.05]",
        lotus: "group-hover/card:-translate-y-2 group-hover/card:scale-[1.06]",
        lantern:
          "group-hover/card:-translate-y-2 group-hover/card:rotate-[1.75deg] group-hover/card:scale-[1.05]",
      },
    },
    defaultVariants: {
      effect: "dew",
    },
  }
)

export type PlanEmblemEffect = NonNullable<
  VariantProps<typeof emblemMotionVariants>["effect"]
>

type SparkleSpec = {
  readonly className: string
  readonly starClassName: string
  readonly duration: number
  readonly delay: number
}

const EMBLEM_SPARKLES: Record<PlanEmblemEffect, readonly SparkleSpec[]> = {
  dew: [
    {
      className: "top-2 right-2 sm:top-3 sm:right-3",
      starClassName: "size-3 text-[#e8eefb]",
      duration: 1.9,
      delay: 0.05,
    },
    {
      className: "bottom-5 left-2 sm:bottom-6 sm:left-3",
      starClassName: "size-2.5 text-(--brass-bright)",
      duration: 2.2,
      delay: 0.28,
    },
    {
      className: "top-5 left-3 sm:top-6 sm:left-4",
      starClassName: "size-2 text-[#dfe7fb]",
      duration: 1.75,
      delay: 0.45,
    },
  ],
  lotus: [
    {
      className: "top-1 left-4 sm:top-2 sm:left-5",
      starClassName: "size-3 text-(--brass-bright)",
      duration: 1.7,
      delay: 0.02,
    },
    {
      className: "top-2 right-3 sm:top-3 sm:right-4",
      starClassName: "size-3.5 text-[#fff2cc]",
      duration: 2.1,
      delay: 0.22,
    },
    {
      className: "bottom-6 left-1 sm:bottom-7 sm:left-2",
      starClassName: "size-2.5 text-(--brass-bright)",
      duration: 1.95,
      delay: 0.38,
    },
    {
      className: "bottom-5 right-1 sm:bottom-6 sm:right-2",
      starClassName: "size-2.5 text-[#f6e3b0]",
      duration: 2.3,
      delay: 0.14,
    },
  ],
  lantern: [
    {
      className: "top-2 left-3 sm:top-3 sm:left-4",
      starClassName: "size-3 text-[#f6e3b0]",
      duration: 1.85,
      delay: 0.08,
    },
    {
      className: "top-4 right-2 sm:top-5 sm:right-3",
      starClassName: "size-3 text-[#ddd4f8]",
      duration: 2.15,
      delay: 0.3,
    },
    {
      className: "bottom-6 left-2 sm:bottom-7 sm:left-3",
      starClassName: "size-2.5 text-(--brass-bright)",
      duration: 2.0,
      delay: 0.48,
    },
    {
      className: "bottom-5 right-3 sm:bottom-6 sm:right-4",
      starClassName: "size-2.5 text-[#f6e3b0]",
      duration: 1.75,
      delay: 0.18,
    },
  ],
}

const PlanCardHoverContext = React.createContext(false)

function PlanCardRoot({
  interactive = true,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ...props
}: PlanCardProps) {
  const [isHovered, setIsHovered] = React.useState(false)

  const handlePointerEnter: React.PointerEventHandler<HTMLDivElement> = (event) => {
    onPointerEnter?.(event)
    setIsHovered(true)
  }

  const handlePointerLeave: React.PointerEventHandler<HTMLDivElement> = (event) => {
    onPointerLeave?.(event)
    setIsHovered(false)
  }

  return (
    <PlanCardHoverContext.Provider value={isHovered}>
      <Card
        interactive={interactive}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "items-center px-6 pt-20 pb-7 text-center hover:-translate-y-1 sm:px-7 sm:pt-[88px] sm:pb-8",
          className
        )}
        {...props}
      >
        {children}
      </Card>
    </PlanCardHoverContext.Provider>
  )
}

function PlanCardEmblem({
  srcBase,
  alt = "",
  effect = "dew",
  className,
}: VariantProps<typeof emblemMotionVariants> & {
  readonly srcBase: string
  readonly alt?: string
  readonly className?: string
}) {
  const isHovered = React.useContext(PlanCardHoverContext)
  const reducedMotion = Boolean(useReducedMotion())
  const resolvedEffect: PlanEmblemEffect = effect ?? "dew"
  const sparkles = EMBLEM_SPARKLES[resolvedEffect]

  return (
    <div
      data-slot="plan-card-emblem"
      data-effect={resolvedEffect}
      className={cn(
        "pointer-events-none absolute -top-14 left-1/2 z-20 size-28 -translate-x-1/2 select-none sm:-top-[72px] sm:size-36",
        className
      )}
    >
      <div aria-hidden="true" className={emblemHaloVariants({ effect: resolvedEffect })} />

      {sparkles.map((sparkle) => (
        <motion.span
          key={sparkle.className}
          aria-hidden="true"
          initial={false}
          animate={
            isHovered && !reducedMotion
              ? {
                  opacity: [0.35, 1, 0.45],
                  scale: [0.75, 1.15, 0.82],
                  rotate: [0, 8, -4],
                }
              : { opacity: 0, scale: 0.35, rotate: 0 }
          }
          transition={
            isHovered && !reducedMotion
              ? {
                  duration: sparkle.duration,
                  delay: sparkle.delay,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }
              : { duration: 0.24, ease: "easeOut" }
          }
          className={cn("pointer-events-none absolute z-20", sparkle.className)}
        >
          <StarIcon className={sparkle.starClassName} />
        </motion.span>
      ))}

      <div className={emblemMotionVariants({ effect: resolvedEffect })}>
        <picture className="block size-full">
          <source srcSet={`${srcBase}.webp`} type="image/webp" />
          <img
            src={`${srcBase}.png`}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-contain"
          />
        </picture>
      </div>
    </div>
  )
}

function PlanCardBadge({ className, ...props }: BadgeProps) {
  return (
    <Badge
      data-slot="plan-card-badge"
      size="xs"
      className={cn("relative z-10 mb-2.5", className)}
      {...props}
    />
  )
}

function PlanCardHeader({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="plan-card-header"
      className={cn("relative z-10 flex w-full flex-col items-center gap-1.5", className)}
      {...props}
    />
  )
}

function PlanCardTitle({ className, ...props }: React.ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      data-slot="plan-card-title"
      className={cn(
        "font-serif text-xl leading-snug text-foreground transition-colors duration-400 ease-out group-hover/card:text-[#f6e3b0] sm:text-2xl",
        className
      )}
      {...props}
    />
  )
}

function PlanCardPrice({
  amount,
  unit,
  sublabel,
  className,
}: {
  readonly amount: string
  readonly unit?: string
  readonly sublabel?: string
  readonly className?: string
}) {
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <div
      data-slot="plan-card-price"
      className={cn("relative z-10 mt-1.5 flex flex-col items-center gap-1", className)}
    >
      <div className="flex items-baseline justify-center gap-1.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={amount}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="font-serif text-4xl tracking-tight text-foreground sm:text-[42px]"
          >
            {amount}
          </motion.span>
        </AnimatePresence>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </div>
      {sublabel ? (
        <span className="text-xs text-muted-foreground/90">{sublabel}</span>
      ) : null}
    </div>
  )
}

function PlanCardFeatures({
  variant = "default",
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"ul"> & {
  readonly variant?: PlanFeatureVariant
}) {
  return (
    <div
      data-slot="plan-card-features"
      className="relative z-10 mt-5 w-full border-t border-border/70 pt-5"
    >
      <PlanFeatureList variant={variant} className={className} {...props}>
        {children}
      </PlanFeatureList>
    </div>
  )
}

function PlanCardFooter({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="plan-card-footer"
      className={cn("relative z-10 mt-auto flex w-full flex-col pt-6", className)}
      {...props}
    />
  )
}

const PlanCard = Object.assign(PlanCardRoot, {
  Emblem: PlanCardEmblem,
  Badge: PlanCardBadge,
  Header: PlanCardHeader,
  Title: PlanCardTitle,
  Price: PlanCardPrice,
  Features: PlanCardFeatures,
  Feature: PlanFeatureList.Item,
  Footer: PlanCardFooter,
})

export {
  PlanCard,
  PlanCardBadge,
  PlanCardEmblem,
  PlanCardFeatures,
  PlanCardFooter,
  PlanCardHeader,
  PlanCardPrice,
  PlanCardTitle,
}
