import * as React from "react"
import {
  Avatar as AvatarPrimitive,
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
} from "@ui-sdk/react/avatar"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const avatarVariants = cva(
  "group/avatar relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
  {
    variants: {
      variant: {
        default: "border border-border bg-secondary/75",
        brass:
          "border border-[rgba(224,192,138,0.42)] bg-[radial-gradient(circle_at_30%_25%,rgba(224,192,138,0.22),rgba(24,20,56,0.92))] shadow-[0_0_16px_rgba(224,192,138,0.14)]",
      },
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-7 text-[11px]",
        default: "size-9 text-xs",
        lg: "size-11 text-sm",
      },
    },
    defaultVariants: {
      variant: "brass",
      size: "default",
    },
  }
)

export type AvatarVariant = NonNullable<VariantProps<typeof avatarVariants>["variant"]>
export type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>

export type AvatarProps = React.ComponentProps<typeof AvatarPrimitive> &
  VariantProps<typeof avatarVariants>

function AvatarRoot({
  className,
  variant = "brass",
  size = "default",
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive
      data-variant={variant}
      data-size={size}
      className={cn(avatarVariants({ variant, size }), className)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarImagePrimitive>) {
  return (
    <AvatarImagePrimitive
      className={cn("aspect-square size-full rounded-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarFallbackPrimitive>) {
  return (
    <AvatarFallbackPrimitive
      className={cn(
        "flex size-full items-center justify-center rounded-full font-serif font-medium tracking-tight text-[#f6e3b0]",
        className
      )}
      {...props}
    />
  )
}

const Avatar = Object.assign(AvatarRoot, {
  Image: AvatarImage,
  Fallback: AvatarFallback,
})

export { Avatar, AvatarFallback, AvatarImage, avatarVariants }
