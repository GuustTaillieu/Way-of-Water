import * as React from "react"
import {
  Dialog as DialogPrimitive,
  DialogBackdrop as DialogBackdropPrimitive,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
  DialogViewport as DialogViewportPrimitive,
  createDialogController,
} from "@ui-sdk/react/dialog"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { cva, type VariantProps } from "class-variance-authority"
import { Button } from "@/features/shared/components/button"
import { cn } from "@/features/shared/lib/utils"

const dialogContentVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-3xl p-6 text-sm text-popover-foreground outline-none sm:p-7",
    "transition-[opacity,transform,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
    "data-starting-style:translate-y-3 data-starting-style:scale-96 data-starting-style:opacity-0",
    "data-ending-style:translate-y-2 data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150",
  ],
  {
    variants: {
      variant: {
        default:
          "border border-[rgba(224,192,138,0.2)] bg-[linear-gradient(168deg,rgba(22,18,52,0.92)_0%,rgba(10,9,28,0.96)_100%)] shadow-[0_24px_64px_rgba(3,3,16,0.72),inset_0_1px_0_rgba(255,245,214,0.12)] backdrop-blur-2xl backdrop-saturate-150",
        sanctuary:
          "border border-[rgba(224,192,138,0.28)] bg-[linear-gradient(168deg,rgba(28,22,64,0.94)_0%,rgba(12,10,32,0.97)_100%)] shadow-[0_28px_72px_rgba(3,3,16,0.78),0_0_48px_rgba(224,192,138,0.08),inset_0_1px_0_rgba(255,245,214,0.18)] backdrop-blur-2xl backdrop-saturate-150",
      },
      size: {
        sm: "max-w-sm",
        default: "max-w-md",
        lg: "max-w-xl",
      },
    },
    defaultVariants: {
      variant: "sanctuary",
      size: "default",
    },
  }
)

export type DialogVariant = NonNullable<
  VariantProps<typeof dialogContentVariants>["variant"]
>
export type DialogSize = NonNullable<
  VariantProps<typeof dialogContentVariants>["size"]
>

function DialogRoot({
  ...props
}: React.ComponentProps<typeof DialogPrimitive>) {
  return <DialogPrimitive {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogTriggerPrimitive>) {
  return <DialogTriggerPrimitive {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogClosePrimitive>) {
  return <DialogClosePrimitive {...props} />
}

function DialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DialogBackdropPrimitive>) {
  return (
    <DialogBackdropPrimitive
      className={cn(
        "fixed inset-0 bg-[rgba(4,4,18,0.72)] backdrop-blur-md transition-opacity duration-200 motion-reduce:transition-none",
        "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-150",
        className
      )}
      {...props}
    />
  )
}

function DialogViewport({
  className,
  ...props
}: React.ComponentProps<typeof DialogViewportPrimitive>) {
  return (
    <DialogViewportPrimitive
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4",
        className
      )}
      {...props}
    />
  )
}

export type DialogContentProps = Omit<
  React.ComponentProps<typeof DialogContentPrimitive>,
  "children"
> &
  VariantProps<typeof dialogContentVariants> & {
    children?: React.ReactNode
    showCloseButton?: boolean
  }

function DialogContent({
  variant = "sanctuary",
  size = "default",
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogContentProps) {
  return (
    <>
      <DialogBackdrop />
      <DialogContentPrimitive
        data-variant={variant}
        data-size={size}
        className={cn(dialogContentVariants({ variant, size }), className)}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogClosePrimitive
            aria-label="Close dialog"
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              />
            }
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.85} />
          </DialogClosePrimitive>
        ) : null}
      </DialogContentPrimitive>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-7", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DialogClosePrimitive render={<Button variant="outline" />}>
          Close
        </DialogClosePrimitive>
      ) : null}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogTitlePrimitive>) {
  return (
    <DialogTitlePrimitive
      className={cn(
        "font-serif text-2xl leading-tight tracking-tight text-foreground",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  return (
    <DialogDescriptionPrimitive
      className={cn(
        "text-sm leading-relaxed text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

const Dialog = Object.assign(DialogRoot, {
  Trigger: DialogTrigger,
  Backdrop: DialogBackdrop,
  Viewport: DialogViewport,
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Footer: DialogFooter,
  Close: DialogClose,
})

export {
  Dialog,
  DialogBackdrop,
  DialogBackdrop as DialogOverlay,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogViewport,
  createDialogController,
  dialogContentVariants,
}
