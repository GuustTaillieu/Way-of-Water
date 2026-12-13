import * as React from "react";
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/features/shared/lib/utils";
import { StarIcon } from "../icons/star";

const dividerVariants = cva(
  "flex min-w-0 min-h-0 items-center justify-center text-(--brass-bright)",
  {
    variants: {
      direction: {
        horizontal: "w-full flex-row gap-3 sm:gap-3.5",
        vertical: "h-full self-stretch flex-col gap-3",
      },
      variant: {
        centered: "",
        single: "",
      },
    },
    defaultVariants: {
      direction: "horizontal",
      variant: "centered",
    },
  },
);

type DividerDirection = "horizontal" | "vertical";
type DividerAlign = "center" | "left" | "right";

const DividerContext = React.createContext<{ direction: DividerDirection }>({
  direction: "horizontal",
});

function Star({
  size = "default",
  className,
}: {
  readonly size?: "sm" | "default" | "lg";
  readonly className?: string;
}) {
  return (
    <StarIcon
      className={cn(
        size === "sm" && "size-2.5 opacity-85",
        size === "default" && "size-3.5",
        size === "lg" && "size-4",
        className,
      )}
    />
  );
}

function Text({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <span
      className={cn(
        "min-w-0 max-w-full shrink-0 text-sm text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Line({
  taperTo = "end",
  direction: directionProp,
  className,
}: {
  /** Which end narrows and fades to transparent (`"start"` or `"end"`). */
  readonly taperTo?: "start" | "end";
  readonly direction?: DividerDirection;
  readonly className?: string;
}) {
  const { direction: ctxDirection } = React.useContext(DividerContext);
  const dir = directionProp ?? ctxDirection;
  const id = React.useId();
  const fadesToEnd = taperTo === "end";

  if (dir === "horizontal") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 200 3"
        preserveAspectRatio="none"
        className={cn("h-[3px] min-w-2 flex-1", className)}
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="50%" x2="100%" y2="50%">
            {fadesToEnd ? (
              <>
                <stop offset="0%" stopColor="rgba(224,192,138,0.62)" />
                <stop offset="48%" stopColor="rgba(201,168,117,0.24)" />
                <stop offset="100%" stopColor="rgba(201,168,117,0)" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="rgba(201,168,117,0)" />
                <stop offset="52%" stopColor="rgba(201,168,117,0.24)" />
                <stop offset="100%" stopColor="rgba(224,192,138,0.62)" />
              </>
            )}
          </linearGradient>
        </defs>
        <polygon
          points={
            fadesToEnd ? "0,0.65 200,1.5 0,2.35" : "200,0.65 0,1.5 200,2.35"
          }
          fill={`url(#${id})`}
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 3 200"
      preserveAspectRatio="none"
      className={cn("w-[3px] min-h-2 flex-1", className)}
    >
      <defs>
        <linearGradient id={id} x1="50%" y1="0%" x2="50%" y2="100%">
          {fadesToEnd ? (
            <>
              <stop offset="0%" stopColor="rgba(224,192,138,0.62)" />
              <stop offset="48%" stopColor="rgba(201,168,117,0.24)" />
              <stop offset="100%" stopColor="rgba(201,168,117,0)" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="rgba(201,168,117,0)" />
              <stop offset="52%" stopColor="rgba(201,168,117,0.24)" />
              <stop offset="100%" stopColor="rgba(224,192,138,0.62)" />
            </>
          )}
        </linearGradient>
      </defs>
      <polygon
        points={
          fadesToEnd ? "0.65,0 1.5,200 2.35,0" : "0.65,200 1.5,0 2.35,200"
        }
        fill={`url(#${id})`}
      />
    </svg>
  );
}

export interface DividerProps extends VariantProps<typeof dividerVariants> {
  /** Place the star or compound content at center, left (top in vertical), or right (bottom in vertical). */
  readonly align?: DividerAlign;
  readonly decorative?: boolean;
  readonly className?: string;
  readonly children?: React.ReactNode;
}

function DividerRoot({
  variant = "centered",
  direction = "horizontal",
  align,
  decorative,
  className,
  children,
}: DividerProps) {
  const dir: DividerDirection = direction ?? "horizontal";
  const resolvedAlign: DividerAlign =
    align ?? (variant === "single" ? "left" : "center");
  const hasExplicitLines = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === Line,
  );

  const content = children ?? (
    <Star
      size={
        variant === "single" || resolvedAlign !== "center" ? "sm" : "default"
      }
    />
  );

  return (
    <DividerContext.Provider value={{ direction: dir }}>
      <SeparatorPrimitive
        orientation={dir}
        decorative={decorative}
        className={cn(dividerVariants({ direction: dir, variant }), className)}
      >
        {hasExplicitLines ? (
          children
        ) : resolvedAlign === "left" ? (
          <>
            {content}
            <Line taperTo="end" />
          </>
        ) : resolvedAlign === "right" ? (
          <>
            <Line taperTo="start" />
            {content}
          </>
        ) : (
          <>
            <Line taperTo="start" />
            {content}
            <Line taperTo="end" />
          </>
        )}
      </SeparatorPrimitive>
    </DividerContext.Provider>
  );
}

const Divider = Object.assign(DividerRoot, {
  Line,
  Star,
  Text,
});

export { Divider, dividerVariants };
