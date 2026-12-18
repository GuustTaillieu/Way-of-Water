import * as React from "react"
import {
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
  createInputController,
} from "@ui-sdk/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const inputVariants = cva(
  [
    "w-full min-w-0 rounded-xl text-sm text-foreground transition-[border-color,background-color,box-shadow] duration-200 outline-none",
    "placeholder:text-muted-foreground/65",
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    "focus-visible:border-[rgba(224,192,138,0.55)] focus-visible:ring-[3px] focus-visible:ring-[rgba(224,192,138,0.16)]",
    "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20",
    "data-invalid:border-destructive data-invalid:ring-[3px] data-invalid:ring-destructive/20",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default:
          "border border-[rgba(224,192,138,0.18)] bg-[rgba(10,9,28,0.68)] hover:border-[rgba(224,192,138,0.3)]",
        subtle:
          "border border-[rgba(224,192,138,0.12)] bg-[rgba(16,14,40,0.45)] hover:border-[rgba(224,192,138,0.24)]",
      },
      size: {
        sm: "h-9 px-3 text-xs sm:text-sm",
        default: "h-10 px-3.5 text-sm",
        lg: "h-11 px-4 text-sm sm:text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export type InputVariant = NonNullable<VariantProps<typeof inputVariants>["variant"]>
export type InputSize = NonNullable<VariantProps<typeof inputVariants>["size"]>

export type InputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "size"> &
  VariantProps<typeof inputVariants>

function Input({
  className,
  type,
  variant = "default",
  size = "default",
  ...props
}: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-variant={variant}
      data-size={size}
      className={cn(inputVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export {
  Input,
  InputClearPrimitive as InputClear,
  InputGroupPrimitive as InputGroup,
  createInputController,
  inputVariants,
}
