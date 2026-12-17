import * as React from "react"
import {
  Slider as SliderPrimitive,
  SliderControl as SliderControlPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderValue as SliderValuePrimitive,
  createSliderController,
} from "@ui-sdk/react/slider"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const sliderTrackVariants = cva(
  "relative w-full rounded-full bg-[rgba(243,236,223,0.18)]",
  {
    variants: {
      variant: {
        brass: "bg-[rgba(243,236,223,0.18)]",
        default: "bg-secondary/80",
      },
      size: {
        sm: "h-1",
        default: "h-1.5",
      },
    },
    defaultVariants: {
      variant: "brass",
      size: "default",
    },
  }
)

const sliderIndicatorVariants = cva("inset-y-0 rounded-full", {
  variants: {
    variant: {
      brass:
        "bg-[linear-gradient(90deg,rgba(201,168,117,0.72)_0%,var(--brass-bright)_65%,#f6e3b0_100%)]",
      default: "bg-primary",
    },
  },
  defaultVariants: {
    variant: "brass",
  },
})

const sliderThumbVariants = cva(
  [
    "top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[transform,box-shadow] duration-150 outline-none",
    "hover:scale-125 data-[dragging]:scale-125",
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/70",
  ],
  {
    variants: {
      variant: {
        brass: "bg-[#f6e3b0] shadow-[0_0_10px_rgba(246,227,176,0.85)]",
        default: "bg-foreground shadow-sm",
      },
      size: {
        sm: "size-3",
        default: "size-3.5",
      },
    },
    defaultVariants: {
      variant: "brass",
      size: "default",
    },
  }
)

export type SliderVariant = NonNullable<
  VariantProps<typeof sliderTrackVariants>["variant"]
>
export type SliderSize = NonNullable<
  VariantProps<typeof sliderTrackVariants>["size"]
>

type SliderContextValue = {
  readonly variant: SliderVariant
  readonly size: SliderSize
}

const SliderVariantContext = React.createContext<SliderContextValue>({
  variant: "brass",
  size: "default",
})

export type SliderProps<Value extends number | number[] = number> =
  React.ComponentProps<typeof SliderPrimitive<Value>> &
    VariantProps<typeof sliderTrackVariants>

function SliderRoot<Value extends number | number[] = number>({
  variant = "brass",
  size = "default",
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: SliderProps<Value>) {
  const resolvedVariant: SliderVariant = variant ?? "brass"
  const resolvedSize: SliderSize = size ?? "default"
  const contextValue = React.useMemo<SliderContextValue>(
    () => ({ variant: resolvedVariant, size: resolvedSize }),
    [resolvedSize, resolvedVariant]
  )

  return (
    <SliderVariantContext.Provider value={contextValue}>
      <SliderPrimitive<Value>
        data-slot="slider"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        aria-label={ariaLabel}
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        {children ?? (
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label={ariaLabel} />
            </SliderTrack>
          </SliderControl>
        )}
      </SliderPrimitive>
    </SliderVariantContext.Provider>
  )
}

function SliderControl({
  className,
  ...props
}: React.ComponentProps<typeof SliderControlPrimitive>) {
  return (
    <SliderControlPrimitive
      data-slot="slider-control"
      className={cn(
        "flex w-full cursor-pointer touch-none items-center py-2 select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function SliderTrack({
  className,
  ...props
}: React.ComponentProps<typeof SliderTrackPrimitive>) {
  const { variant, size } = React.useContext(SliderVariantContext)

  return (
    <SliderTrackPrimitive
      data-slot="slider-track"
      className={cn(sliderTrackVariants({ variant, size }), className)}
      {...props}
    />
  )
}

function SliderIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SliderIndicatorPrimitive>) {
  const { variant } = React.useContext(SliderVariantContext)

  return (
    <SliderIndicatorPrimitive
      data-slot="slider-indicator"
      className={cn(sliderIndicatorVariants({ variant }), className)}
      {...props}
    />
  )
}

function SliderThumb({
  className,
  ...props
}: React.ComponentProps<typeof SliderThumbPrimitive>) {
  const { variant, size } = React.useContext(SliderVariantContext)

  return (
    <SliderThumbPrimitive
      data-slot="slider-thumb"
      className={cn(sliderThumbVariants({ variant, size }), className)}
      {...props}
    />
  )
}

function SliderValue({
  className,
  ...props
}: React.ComponentProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      data-slot="slider-value"
      className={cn("text-xs tabular-nums text-muted-foreground", className)}
      {...props}
    />
  )
}

const Slider = Object.assign(SliderRoot, {
  Control: SliderControl,
  Track: SliderTrack,
  Indicator: SliderIndicator,
  Thumb: SliderThumb,
  Value: SliderValue,
})

export {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
  createSliderController,
  sliderIndicatorVariants,
  sliderThumbVariants,
  sliderTrackVariants,
}
