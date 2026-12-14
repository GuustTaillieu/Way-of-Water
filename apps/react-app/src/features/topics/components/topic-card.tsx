import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Button, type ButtonProps } from "@/features/shared/components/button"
import { Card, type CardProps } from "@/features/shared/components/card"
import {
  ArtworkPicture,
  CrestFrame,
  type CrestFrameProps,
} from "@/features/shared/components/crest-frame"
import { cn } from "@/features/shared/lib/utils"

export type TopicCardVariant = "crest" | "fade"

const TopicCardContext = React.createContext<{ readonly variant: TopicCardVariant }>({
  variant: "crest",
})

const LEFT_FADE_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(90deg, #000 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,0.36) 52%, rgba(0,0,0,0.08) 74%, transparent 94%)",
  maskImage:
    "linear-gradient(90deg, #000 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,0.36) 52%, rgba(0,0,0,0.08) 74%, transparent 94%)",
}

export type TopicCardProps = CardProps & {
  layout?: TopicCardVariant
}

function TopicCardRoot({
  interactive = true,
  layout = "crest",
  className,
  children,
  ...props
}: TopicCardProps) {
  const contextValue = React.useMemo(() => ({ variant: layout }), [layout])

  return (
    <TopicCardContext.Provider value={contextValue}>
      <Card
        interactive={interactive}
        data-layout={layout}
        className={cn(
          "flex-row items-center gap-4 py-4 sm:gap-5 sm:py-5",
          layout === "fade"
            ? "min-h-[104px] pr-5 pl-[32%] sm:min-h-[112px] sm:pr-6 sm:pl-[30%]"
            : "px-5 sm:px-6",
          className
        )}
        {...props}
      >
        {children}
      </Card>
    </TopicCardContext.Provider>
  )
}

function TopicCardCrest({
  srcBase,
  fallbackExt = "jpg",
  alt = "",
  className,
  children,
  ...props
}: CrestFrameProps) {
  const { variant } = React.useContext(TopicCardContext)

  if (variant === "fade") {
    return (
      <div
        aria-hidden="true"
        data-slot="topic-card-backdrop"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
      >
        <div
          style={LEFT_FADE_MASK_STYLE}
          className={cn("absolute inset-y-0 left-0 w-[48%] sm:w-[46%]", className)}
        >
          {srcBase ? (
            <ArtworkPicture
              srcBase={srcBase}
              fallbackExt={fallbackExt}
              alt=""
              className="scale-[1.06] opacity-90 brightness-95 transition-[scale,opacity,filter] duration-700 ease-out group-hover/card:scale-[1.12] group-hover/card:opacity-100 group-hover/card:brightness-105 motion-reduce:transition-none"
            />
          ) : (
            children
          )}
        </div>
      </div>
    )
  }

  return (
    <CrestFrame
      srcBase={srcBase}
      fallbackExt={fallbackExt}
      alt={alt}
      className={cn("size-16 sm:size-[76px]", className)}
      {...props}
    >
      {children}
    </CrestFrame>
  )
}

function TopicCardBody({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="topic-card-body"
      className={cn("relative z-10 flex min-w-0 flex-1 flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function TopicCardTitle({ className, ...props }: React.ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      data-slot="topic-card-title"
      className={cn(
        "truncate font-serif text-lg leading-snug text-foreground transition-colors duration-250 group-hover/card:text-[#f6e3b0] sm:text-xl",
        className
      )}
      {...props}
    />
  )
}

function TopicCardDescription({ className, ...props }: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="topic-card-description"
      className={cn("line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm", className)}
      {...props}
    />
  )
}

export type TopicCardActionProps = Omit<ButtonProps, "children"> & {
  icon?: React.ReactNode
  children?: React.ReactNode
}

function TopicCardAction({
  variant = "ghost",
  size,
  className,
  icon,
  children,
  ...props
}: TopicCardActionProps) {
  const hasLabel = children !== undefined && children !== null && children !== ""

  return (
    <Button
      variant={variant}
      size={size ?? (hasLabel ? "sm" : "icon-sm")}
      data-slot="topic-card-action"
      className={cn(
        // Stretched pseudo-element turns the whole card into a single semantic button/link target
        "static z-10 border-0 focus-visible:border-transparent focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0",
        "after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
        variant === "ghost" &&
          "group-hover/card:bg-[rgba(224,192,138,0.10)] group-hover/card:shadow-[0_0_18px_rgba(224,192,138,0.10)]",
        "group-hover/card:text-[#f6e3b0] focus-visible:text-[#f6e3b0]",
        className
      )}
      {...props}
    >
      {hasLabel ? <span>{children}</span> : null}
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 transition-transform duration-300 ease-out group-hover/card:translate-x-0.5 motion-reduce:transition-none"
      >
        {icon ?? <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.75} className="size-4" />}
      </span>
    </Button>
  )
}

const TopicCard = Object.assign(TopicCardRoot, {
  Crest: TopicCardCrest,
  Body: TopicCardBody,
  Title: TopicCardTitle,
  Description: TopicCardDescription,
  Action: TopicCardAction,
})

export {
  TopicCard,
  TopicCardAction,
  TopicCardBody,
  TopicCardCrest,
  TopicCardDescription,
  TopicCardTitle,
}
