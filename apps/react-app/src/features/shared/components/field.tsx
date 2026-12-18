import * as React from "react"
import {
  Field as FieldPrimitive,
  FieldControl as FieldControlPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldGroup as FieldGroupPrimitive,
  FieldLabel as FieldLabelPrimitive,
  FieldLegend as FieldLegendPrimitive,
  FieldSet as FieldSetPrimitive,
} from "@ui-sdk/react/field"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const fieldVariants = cva("group/field flex w-full gap-1.5", {
  variants: {
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row items-center justify-between gap-3",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

export type FieldProps = React.ComponentProps<typeof FieldPrimitive> &
  VariantProps<typeof fieldVariants>

function FieldRoot({
  orientation = "vertical",
  className,
  ...props
}: FieldProps) {
  return (
    <FieldPrimitive
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof FieldLabelPrimitive>) {
  return (
    <FieldLabelPrimitive
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium tracking-wide text-foreground/88 select-none",
        "group-data-disabled/field:opacity-50 group-data-invalid/field:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof FieldDescriptionPrimitive>) {
  return (
    <FieldDescriptionPrimitive
      className={cn(
        "text-xs leading-relaxed text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function FieldError({
  className,
  ...props
}: React.ComponentProps<typeof FieldErrorPrimitive>) {
  return (
    <FieldErrorPrimitive
      className={cn("text-xs font-normal text-destructive", className)}
      {...props}
    />
  )
}

function FieldControl({
  ...props
}: React.ComponentProps<typeof FieldControlPrimitive>) {
  return <FieldControlPrimitive {...props} />
}

function FieldGroup({
  className,
  ...props
}: React.ComponentProps<typeof FieldGroupPrimitive>) {
  return (
    <FieldGroupPrimitive
      className={cn("flex w-full flex-col gap-4", className)}
      {...props}
    />
  )
}

function FieldSet({
  className,
  ...props
}: React.ComponentProps<typeof FieldSetPrimitive>) {
  return (
    <FieldSetPrimitive
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  ...props
}: React.ComponentProps<typeof FieldLegendPrimitive>) {
  return (
    <FieldLegendPrimitive
      className={cn("font-serif text-base text-foreground", className)}
      {...props}
    />
  )
}

const Field = Object.assign(FieldRoot, {
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
  Control: FieldControl,
  Group: FieldGroup,
  Set: FieldSet,
  Legend: FieldLegend,
})

export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  fieldVariants,
}
