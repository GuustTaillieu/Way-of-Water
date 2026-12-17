import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { cva, type VariantProps } from "class-variance-authority"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button, type ButtonProps } from "@/features/shared/components/button"
import { Card, type CardProps } from "@/features/shared/components/card"
import { ArtworkPicture } from "@/features/shared/components/crest-frame"
import { Divider } from "@/features/shared/components/divider"
import { cn } from "@/features/shared/lib/utils"

const guideMediaVariants = cva("relative overflow-hidden", {
  variants: {
    mediaAspect: {
      editorial: "aspect-[4/3.6]",
      portrait: "aspect-[3/4]",
    },
    frame: {
      bleed: "w-full rounded-t-[calc(1rem-1px)]",
      notched: "mx-[9px] mt-[9px] w-[calc(100%-18px)]",
    },
  },
  defaultVariants: {
    mediaAspect: "editorial",
    frame: "bleed",
  },
})

const NOTCHED_TOP_CORNERS_MASK: React.CSSProperties = {
  WebkitMaskImage:
    "radial-gradient(circle 16px at 0 0, transparent 15.75px, #000 16.25px), radial-gradient(circle 16px at 100% 0, transparent 15.75px, #000 16.25px)",
  maskImage:
    "radial-gradient(circle 16px at 0 0, transparent 15.75px, #000 16.25px), radial-gradient(circle 16px at 100% 0, transparent 15.75px, #000 16.25px)",
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
}

export type GuideCardMediaAspect = NonNullable<
  VariantProps<typeof guideMediaVariants>["mediaAspect"]
>

type GuideCardContextValue = {
  readonly isExpanded: boolean
  readonly toggle: () => void
  readonly storyId: string
}

const GuideCardContext = React.createContext<GuideCardContextValue | null>(null)

function useGuideCardContext() {
  const ctx = React.useContext(GuideCardContext)
  if (!ctx) {
    throw new Error("GuideCard subcomponents must be used within <GuideCard>")
  }
  return ctx
}

export type GuideCardProps = Omit<CardProps, "interactive"> & {
  readonly expanded?: boolean
  readonly defaultExpanded?: boolean
  readonly onExpandedChange?: (expanded: boolean) => void
}

function GuideCardRoot({
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  glow = "proximity",
  className,
  children,
  ...props
}: GuideCardProps) {
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    React.useState(defaultExpanded)
  const storyId = React.useId()

  const isControlled = expanded !== undefined
  const isExpanded = isControlled ? expanded : uncontrolledExpanded

  const toggle = React.useCallback(() => {
    const next = !isExpanded
    if (!isControlled) {
      setUncontrolledExpanded(next)
    }
    onExpandedChange?.(next)
  }, [isControlled, isExpanded, onExpandedChange])

  const contextValue = React.useMemo<GuideCardContextValue>(
    () => ({ isExpanded, toggle, storyId }),
    [isExpanded, storyId, toggle]
  )

  return (
    <GuideCardContext.Provider value={contextValue}>
      <Card
        glow={glow}
        interactive={false}
        data-slot="guide-card"
        data-expanded={isExpanded ? "true" : "false"}
        className={cn(
          "flex flex-col bg-[rgba(14,13,38,0.86)] p-0",
          className
        )}
        {...props}
      >
        {children}
      </Card>
    </GuideCardContext.Provider>
  )
}

export type GuideCardMediaProps = React.ComponentPropsWithoutRef<"div"> &
  VariantProps<typeof guideMediaVariants> & {
    readonly srcBase: string
    readonly fallbackExt?: "jpg" | "png"
    readonly alt: string
  }

function GuideCardMedia({
  srcBase,
  fallbackExt = "jpg",
  alt,
  mediaAspect = "editorial",
  frame = "bleed",
  style,
  className,
  children,
  ...props
}: GuideCardMediaProps) {
  return (
    <div
      data-slot="guide-card-media"
      data-frame={frame ?? "bleed"}
      style={
        frame === "notched"
          ? { ...NOTCHED_TOP_CORNERS_MASK, ...style }
          : style
      }
      className={cn(guideMediaVariants({ mediaAspect, frame }), className)}
      {...props}
    >
      <ArtworkPicture
        srcBase={srcBase}
        fallbackExt={fallbackExt}
        alt={alt}
        className="object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover/card:scale-[1.03] motion-reduce:transition-none"
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0",
          frame === "notched"
            ? "bg-[linear-gradient(180deg,transparent_62%,rgba(14,13,38,0.44)_100%)]"
            : "bg-[linear-gradient(180deg,transparent_44%,rgba(12,11,34,0.45)_76%,rgba(14,13,38,0.96)_100%)]"
        )}
      />
      {children}
    </div>
  )
}

function GuideCardDivider({
  className,
  ...props
}: React.ComponentProps<typeof Divider>) {
  return (
    <div
      data-slot="guide-card-divider"
      className={cn("relative z-20 mx-[9px] -mt-[7px] w-[calc(100%-18px)]", className)}
    >
      <Divider className="opacity-90" {...props} />
    </div>
  )
}

function GuideCardContent({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="guide-card-content"
      className={cn(
        "flex flex-1 flex-col gap-3 px-6 pt-1 pb-6 sm:px-7 sm:pb-7",
        className
      )}
      {...props}
    />
  )
}

function GuideCardEyebrow({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"span">) {
  return (
    <span
      data-slot="guide-card-eyebrow"
      className={cn(
        "text-[11px] font-medium tracking-[0.18em] text-(--brass-bright) uppercase",
        className
      )}
      {...props}
    />
  )
}

function GuideCardName({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      data-slot="guide-card-name"
      className={cn(
        "font-serif text-2xl leading-tight tracking-tight text-foreground sm:text-3xl",
        className
      )}
      {...props}
    />
  )
}

function GuideCardQuote({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="guide-card-quote"
      className={cn(
        "font-serif text-base leading-snug italic text-[#f6e3b0]/95 sm:text-[17px]",
        className
      )}
      {...props}
    />
  )
}

function GuideCardBio({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="guide-card-bio"
      className={cn(
        "text-sm leading-relaxed text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function GuideCardStory({
  className,
  children,
}: {
  readonly className?: string
  readonly children: React.ReactNode
}) {
  const { isExpanded, storyId } = useGuideCardContext()
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <AnimatePresence initial={false}>
      {isExpanded ? (
        <motion.div
          id={storyId}
          data-slot="guide-card-story"
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="pt-2">
            <Divider variant="single" align="left" className="mb-3 opacity-70" />
            <p
              className={cn(
                "text-sm leading-relaxed text-foreground/85",
                className
              )}
            >
              {children}
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export type GuideCardToggleProps = Omit<
  ButtonProps,
  "children" | "onClick"
> & {
  readonly expandLabel?: React.ReactNode
  readonly collapseLabel?: React.ReactNode
}

function GuideCardToggle({
  expandLabel = "Read story",
  collapseLabel = "Close story",
  variant = "ghost",
  size = "sm",
  className,
  ...props
}: GuideCardToggleProps) {
  const { isExpanded, toggle, storyId } = useGuideCardContext()

  return (
    <Button
      variant={variant}
      size={size}
      aria-expanded={isExpanded}
      aria-controls={storyId}
      onClick={toggle}
      className={cn(
        "-ml-2.5 mt-auto w-fit text-(--brass-bright) hover:text-[#f6e3b0]",
        className
      )}
      {...props}
    >
      <span>{isExpanded ? collapseLabel : expandLabel}</span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex transition-transform duration-300 ease-out motion-reduce:transition-none",
          isExpanded && "rotate-180"
        )}
      >
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={1.75} className="size-4" />
      </span>
    </Button>
  )
}

const GuideCard = Object.assign(GuideCardRoot, {
  Media: GuideCardMedia,
  Divider: GuideCardDivider,
  Content: GuideCardContent,
  Eyebrow: GuideCardEyebrow,
  Name: GuideCardName,
  Quote: GuideCardQuote,
  Bio: GuideCardBio,
  Story: GuideCardStory,
  Toggle: GuideCardToggle,
})

export {
  GuideCard,
  GuideCardBio,
  GuideCardContent,
  GuideCardDivider,
  GuideCardEyebrow,
  GuideCardMedia,
  GuideCardName,
  GuideCardQuote,
  GuideCardStory,
  GuideCardToggle,
}
