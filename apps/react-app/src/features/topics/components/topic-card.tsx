import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button, type ButtonProps } from "@/features/shared/components/button";
import { Card, type CardProps } from "@/features/shared/components/card";
import {
  ArtworkPicture,
  CrestFrame,
  type CrestFrameProps,
} from "@/features/shared/components/crest-frame";
import { cn } from "@/features/shared/lib/utils";

const topicCardVariants = cva("", {
  variants: {
    layout: {
      crest:
        "grid grid-cols-[auto_1fr_auto] items-center gap-x-3.5 gap-y-3 p-4 sm:flex sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-5",
      fade: "min-h-[176px] flex-row items-end gap-3 px-4 pt-24 pb-4 sm:min-h-[112px] sm:items-center sm:gap-5 sm:py-5 sm:pr-6 sm:pl-[30%]",
    },
  },
  defaultVariants: {
    layout: "crest",
  },
});

const topicCardBodyVariants = cva(
  "relative z-10 flex min-w-0 flex-1 flex-col gap-0.5",
  {
    variants: {
      layout: {
        crest: "col-span-full row-start-2 sm:col-auto sm:row-auto",
        fade: "",
      },
    },
    defaultVariants: {
      layout: "crest",
    },
  },
);

const topicCardActionVariants = cva(
  [
    // Stretched pseudo-element turns the whole card into a single semantic button/link target
    "static z-10 border-0 focus-visible:border-transparent focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0",
    "after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
    "group-hover/card:text-[#f6e3b0] focus-visible:text-[#f6e3b0]",
  ],
  {
    variants: {
      layout: {
        crest:
          "col-start-3 row-start-1 self-start justify-self-end sm:col-auto sm:row-auto sm:self-center",
        fade: "self-end sm:self-center",
      },
      variant: {
        ghost:
          "group-hover/card:bg-[rgba(224,192,138,0.10)] group-hover/card:shadow-[0_0_18px_rgba(224,192,138,0.10)]",
      },
    },
    defaultVariants: {
      layout: "crest",
    },
  },
);

export type TopicCardVariant = NonNullable<
  VariantProps<typeof topicCardVariants>["layout"]
>;

const TopicCardContext = React.createContext<{
  readonly variant: TopicCardVariant;
}>({
  variant: "crest",
});

export type TopicCardProps = CardProps & VariantProps<typeof topicCardVariants>;

function TopicCardRoot({
  interactive = true,
  layout = "crest",
  className,
  children,
  ...props
}: TopicCardProps) {
  const resolvedLayout: TopicCardVariant = layout ?? "crest";
  const contextValue = React.useMemo(
    () => ({ variant: resolvedLayout }),
    [resolvedLayout],
  );

  return (
    <TopicCardContext.Provider value={contextValue}>
      <Card
        interactive={interactive}
        data-layout={resolvedLayout}
        className={cn(topicCardVariants({ layout: resolvedLayout }), className)}
        {...props}
      >
        {children}
      </Card>
    </TopicCardContext.Provider>
  );
}

function TopicCardCrest({
  srcBase,
  fallbackExt = "jpg",
  alt = "",
  className,
  children,
  ...props
}: CrestFrameProps) {
  const { variant } = React.useContext(TopicCardContext);

  if (variant === "fade") {
    return (
      <div
        aria-hidden="true"
        data-slot="topic-card-backdrop"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
      >
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-28 mask-[linear-gradient(180deg,#000_0%,rgba(0,0,0,0.88)_38%,rgba(0,0,0,0.28)_72%,transparent_100%)] sm:inset-y-0 sm:right-auto sm:left-0 sm:h-full sm:w-[46%] sm:mask-[linear-gradient(90deg,#000_0%,rgba(0,0,0,0.88)_26%,rgba(0,0,0,0.36)_52%,rgba(0,0,0,0.08)_74%,transparent_94%)]",
            className,
          )}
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
    );
  }

  return (
    <CrestFrame
      srcBase={srcBase}
      fallbackExt={fallbackExt}
      alt={alt}
      className={cn("col-start-1 row-start-1 size-14 sm:size-[76px]", className)}
      {...props}
    >
      {children}
    </CrestFrame>
  );
}

function TopicCardBody({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { variant } = React.useContext(TopicCardContext);

  return (
    <div
      data-slot="topic-card-body"
      className={cn(topicCardBodyVariants({ layout: variant }), className)}
      {...props}
    />
  );
}

function TopicCardTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      data-slot="topic-card-title"
      className={cn(
        "font-serif text-lg leading-snug text-foreground transition-colors duration-250 group-hover/card:text-[#f6e3b0] sm:truncate sm:text-xl",
        className,
      )}
      {...props}
    />
  );
}

function TopicCardDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="topic-card-description"
      className={cn(
        "line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export type TopicCardActionProps = Omit<ButtonProps, "children"> & {
  icon?: React.ReactNode;
  children?: React.ReactNode;
};

function TopicCardAction({
  variant = "ghost",
  size,
  className,
  icon,
  children,
  ...props
}: TopicCardActionProps) {
  const { variant: layout } = React.useContext(TopicCardContext);
  const hasLabel =
    children !== undefined && children !== null && children !== "";

  return (
    <Button
      variant={variant}
      size={size ?? (hasLabel ? "sm" : "icon-sm")}
      data-slot="topic-card-action"
      className={cn(
        topicCardActionVariants({
          layout,
          variant: variant === "ghost" ? "ghost" : undefined,
        }),
        className,
      )}
      {...props}
    >
      {hasLabel ? <span>{children}</span> : null}
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 transition-transform duration-300 ease-out group-hover/card:translate-x-0.5 motion-reduce:transition-none"
      >
        {icon ?? (
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={1.75}
            className="size-4"
          />
        )}
      </span>
    </Button>
  );
}

const TopicCard = Object.assign(TopicCardRoot, {
  Crest: TopicCardCrest,
  Body: TopicCardBody,
  Title: TopicCardTitle,
  Description: TopicCardDescription,
  Action: TopicCardAction,
});

export {
  TopicCard,
  TopicCardAction,
  TopicCardBody,
  TopicCardCrest,
  TopicCardDescription,
  TopicCardTitle,
  topicCardVariants,
};
