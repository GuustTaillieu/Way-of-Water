import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent bg-origin-border font-medium uppercase whitespace-nowrap transition-[color,background-color,border-color,box-shadow] outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-0 bg-[linear-gradient(180deg,#f6e3b0_0%,var(--brass-bright)_55%,var(--brass)_100%)] font-semibold text-(--bg-deep) shadow-[0_4px_14px_rgba(224,192,138,0.28)] [a]:hover:brightness-105",
        secondary:
          "border-border bg-secondary text-secondary-foreground backdrop-blur-md [a]:hover:bg-secondary/85",
        outline:
          "border-[rgba(224,192,138,0.34)] bg-[rgba(224,192,138,0.08)] text-(--brass-bright) [a]:hover:bg-[rgba(224,192,138,0.16)]",
        amethyst:
          "border-[rgba(166,148,224,0.34)] bg-[rgba(116,96,196,0.18)] text-[#ddd4f8] [a]:hover:bg-[rgba(116,96,196,0.28)]",
        ghost:
          "border-transparent bg-transparent text-muted-foreground [a]:hover:bg-accent [a]:hover:text-foreground",
      },
      size: {
        xs: "px-2.5 py-0.5 text-[10px] tracking-[0.12em]",
        sm: "px-3 py-1 text-[11px] tracking-[0.08em]",
        md: "px-3.5 py-1 text-xs tracking-[0.06em]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
)

export type BadgeProps = React.ComponentProps<"span"> & {
  render?: RenderProp
} & VariantProps<typeof badgeVariants>

function Badge({
  className,
  variant = "default",
  size = "sm",
  render,
  ...props
}: BadgeProps) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "badge", "data-variant": variant },
      {
        className: cn(badgeVariants({ variant, size }), className),
      },
      props
    ),
    render
  )
}

export { Badge, badgeVariants }
