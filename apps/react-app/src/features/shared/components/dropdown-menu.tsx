import * as React from "react"
import {
  Menu as MenuPrimitive,
  MenuContent as MenuContentPrimitive,
  MenuGroup as MenuGroupPrimitive,
  MenuGroupLabel as MenuGroupLabelPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
  MenuShortcut as MenuShortcutPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
  createMenuController,
} from "@ui-sdk/react/menu"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const dropdownMenuItemVariants = cva(
  [
    "relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium outline-none select-none sm:text-sm",
    "transition-colors duration-150",
    "data-disabled:pointer-events-none data-disabled:opacity-45",
    "data-pending:opacity-65",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default:
          "text-foreground/90 data-highlighted:bg-[rgba(224,192,138,0.14)] data-highlighted:text-[#f6e3b0] focus-visible:bg-[rgba(224,192,138,0.14)]",
        destructive:
          "text-destructive data-highlighted:bg-destructive/15 data-highlighted:text-destructive focus-visible:bg-destructive/15",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function DropdownMenuRoot({
  ...props
}: React.ComponentProps<typeof MenuPrimitive>) {
  return <MenuPrimitive {...props} />
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof MenuTriggerPrimitive>) {
  return <MenuTriggerPrimitive {...props} />
}

function DropdownMenuContent({
  align = "end",
  side = "bottom",
  sideOffset = 8,
  className,
  ...props
}: React.ComponentProps<typeof MenuContentPrimitive>) {
  return (
    <MenuContentPrimitive
      align={align}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        "z-50 max-h-(--available-height) min-w-56 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-2xl border border-[rgba(224,192,138,0.22)] bg-[rgba(12,10,34,0.92)] p-1.5 text-popover-foreground shadow-[0_18px_48px_rgba(3,3,16,0.68),inset_0_1px_0_rgba(255,245,214,0.12)] backdrop-blur-2xl backdrop-saturate-150 outline-none",
        "transition-[opacity,transform,scale] duration-150 ease-out motion-reduce:transition-none",
        "data-starting-style:scale-96 data-starting-style:opacity-0",
        "data-ending-style:scale-96 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof MenuGroupPrimitive>) {
  return <MenuGroupPrimitive {...props} />
}

function DropdownMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupLabelPrimitive>) {
  return (
    <MenuGroupLabelPrimitive
      className={cn("px-3 py-2 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

export type DropdownMenuItemProps = React.ComponentProps<typeof MenuItemPrimitive> &
  VariantProps<typeof dropdownMenuItemVariants>

function DropdownMenuItem({
  variant = "default",
  className,
  ...props
}: DropdownMenuItemProps) {
  return (
    <MenuItemPrimitive
      destructive={variant === "destructive"}
      data-variant={variant}
      className={cn(dropdownMenuItemVariants({ variant }), className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparatorPrimitive>) {
  return (
    <MenuSeparatorPrimitive
      className={cn("-mx-1 my-1.5 h-px bg-[rgba(224,192,138,0.14)]", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<typeof MenuShortcutPrimitive>) {
  return (
    <MenuShortcutPrimitive
      className={cn(
        "ml-auto text-[11px] tracking-widest text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Group: DropdownMenuGroup,
  GroupLabel: DropdownMenuGroupLabel,
  Item: DropdownMenuItem,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
})

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuGroupLabel as DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  createMenuController,
  dropdownMenuItemVariants,
}
