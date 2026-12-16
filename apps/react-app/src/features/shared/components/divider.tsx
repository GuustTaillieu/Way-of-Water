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
        horizontal: "@container w-full flex-row gap-3 sm:gap-3.5",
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

const dividerStarVariants = cva("", {
  variants: {
    size: {
      sm: "size-2.5 opacity-85",
      default: "size-3.5",
      lg: "size-4",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export type DividerDirection = NonNullable<
  VariantProps<typeof dividerVariants>["direction"]
>;
export type DividerVariant = NonNullable<
  VariantProps<typeof dividerVariants>["variant"]
>;
export type DividerStarSize = NonNullable<
  VariantProps<typeof dividerStarVariants>["size"]
>;
type DividerAlign = "center" | "left" | "right";
type DividerLineTaper = "start" | "end" | "both";

const DividerContext = React.createContext<{ direction: DividerDirection }>({
  direction: "horizontal",
});

type LineGradientStop = {
  readonly offset: string;
  readonly stopColor: string;
};

const LINE_GEOMETRY: Record<
  DividerDirection,
  Record<
    DividerLineTaper,
    { readonly points: string; readonly stops: readonly LineGradientStop[] }
  >
> = {
  horizontal: {
    start: {
      points: "200,0.65 0,1.5 200,2.35",
      stops: [
        { offset: "0%", stopColor: "rgba(201,168,117,0)" },
        { offset: "52%", stopColor: "rgba(201,168,117,0.24)" },
        { offset: "100%", stopColor: "rgba(224,192,138,0.62)" },
      ],
    },
    end: {
      points: "0,0.65 200,1.5 0,2.35",
      stops: [
        { offset: "0%", stopColor: "rgba(224,192,138,0.62)" },
        { offset: "48%", stopColor: "rgba(201,168,117,0.24)" },
        { offset: "100%", stopColor: "rgba(201,168,117,0)" },
      ],
    },
    both: {
      points: "0,1.5 100,0.65 200,1.5 100,2.35",
      stops: [
        { offset: "0%", stopColor: "rgba(201,168,117,0)" },
        { offset: "26%", stopColor: "rgba(201,168,117,0.28)" },
        { offset: "50%", stopColor: "rgba(224,192,138,0.62)" },
        { offset: "74%", stopColor: "rgba(201,168,117,0.28)" },
        { offset: "100%", stopColor: "rgba(201,168,117,0)" },
      ],
    },
  },
  vertical: {
    start: {
      points: "0.65,200 1.5,0 2.35,200",
      stops: [
        { offset: "0%", stopColor: "rgba(201,168,117,0)" },
        { offset: "52%", stopColor: "rgba(201,168,117,0.24)" },
        { offset: "100%", stopColor: "rgba(224,192,138,0.62)" },
      ],
    },
    end: {
      points: "0.65,0 1.5,200 2.35,0",
      stops: [
        { offset: "0%", stopColor: "rgba(224,192,138,0.62)" },
        { offset: "48%", stopColor: "rgba(201,168,117,0.24)" },
        { offset: "100%", stopColor: "rgba(201,168,117,0)" },
      ],
    },
    both: {
      points: "1.5,0 0.65,100 1.5,200 2.35,100",
      stops: [
        { offset: "0%", stopColor: "rgba(201,168,117,0)" },
        { offset: "26%", stopColor: "rgba(201,168,117,0.28)" },
        { offset: "50%", stopColor: "rgba(224,192,138,0.62)" },
        { offset: "74%", stopColor: "rgba(201,168,117,0.28)" },
        { offset: "100%", stopColor: "rgba(201,168,117,0)" },
      ],
    },
  },
};

function Star({
  size = "default",
  className,
}: VariantProps<typeof dividerStarVariants> & {
  readonly className?: string;
}) {
  return <StarIcon className={cn(dividerStarVariants({ size }), className)} />;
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
  /** Which end narrows and fades to transparent (`"start"`, `"end"`, or `"both"`). */
  readonly taperTo?: DividerLineTaper;
  readonly direction?: DividerDirection;
  readonly className?: string;
}) {
  const { direction: ctxDirection } = React.useContext(DividerContext);
  const dir = directionProp ?? ctxDirection;
  const id = React.useId();
  const geometry = LINE_GEOMETRY[dir][taperTo];
  const isHorizontal = dir === "horizontal";

  return (
    <svg
      aria-hidden="true"
      viewBox={isHorizontal ? "0 0 200 3" : "0 0 3 200"}
      preserveAspectRatio="none"
      className={cn(
        isHorizontal ? "h-[3px] min-w-2 flex-1" : "w-[3px] min-h-2 flex-1",
        className,
      )}
    >
      <defs>
        <linearGradient
          id={id}
          x1={isHorizontal ? "0%" : "50%"}
          y1={isHorizontal ? "50%" : "0%"}
          x2={isHorizontal ? "100%" : "50%"}
          y2={isHorizontal ? "50%" : "100%"}
        >
          {geometry.stops.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stop.stopColor}
            />
          ))}
        </linearGradient>
      </defs>
      <polygon points={geometry.points} fill={`url(#${id})`} />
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
  const hasCustomContent = children !== undefined && children !== null;
  const starSize: DividerStarSize =
    variant === "single" || resolvedAlign !== "center" ? "sm" : "default";

  const content = hasCustomContent ? children : <Star size={starSize} />;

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
        ) : dir === "horizontal" && !hasCustomContent ? (
          <div className="flex w-full items-center justify-center gap-3 sm:gap-3.5">
            <Line taperTo="both" className="w-full @[220px]:hidden" />
            <Line taperTo="start" className="hidden @[220px]:block" />
            <Star size={starSize} className="hidden @[220px]:block" />
            <Line taperTo="end" className="hidden @[220px]:block" />
          </div>
        ) : dir === "horizontal" && hasCustomContent ? (
          <div className="flex w-full flex-col items-center justify-center gap-2 @[380px]:flex-row @[380px]:gap-3.5">
            <Line taperTo="start" className="hidden @[380px]:block" />
            {children}
            <Line taperTo="end" className="hidden @[380px]:block" />
            <Line taperTo="both" className="w-full @[380px]:hidden" />
          </div>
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

export { Divider, dividerStarVariants, dividerVariants };
