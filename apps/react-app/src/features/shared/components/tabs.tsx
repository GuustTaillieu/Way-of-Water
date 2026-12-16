import * as React from "react"
import {
  Tabs as TabsPrimitive,
  TabsIndicator as TabsIndicatorPrimitive,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
  createTabsController,
} from "@ui-sdk/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"

const tabsListVariants = cva("relative inline-flex items-center", {
  variants: {
    variant: {
      pill: "rounded-full border border-border bg-[rgba(18,15,44,0.72)] p-1 backdrop-blur-md shadow-[inset_0_1px_0_rgba(243,236,223,0.06)]",
      underline: "gap-1 border-b border-border pb-1",
    },
  },
  defaultVariants: {
    variant: "pill",
  },
})

const tabsTabVariants = cva(
  "relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-45 sm:text-sm",
  {
    variants: {
      variant: {
        pill: "rounded-full px-4 py-1.5 data-[selected]:font-semibold data-[selected]:text-(--bg-deep) sm:px-5",
        underline: "rounded-lg px-3 py-1.5 data-[selected]:text-(--brass-bright)",
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  }
)

const tabsIndicatorVariants = cva(
  "pointer-events-none absolute top-(--active-tab-top) left-(--active-tab-left) w-(--active-tab-width) opacity-0 transition-[top,left,width,height,opacity] duration-300 ease-out data-[visible]:opacity-100 data-[activation-direction=none]:transition-none motion-reduce:transition-none",
  {
    variants: {
      variant: {
        pill: "h-(--active-tab-height) rounded-full bg-[linear-gradient(135deg,#f6e3b0_0%,var(--brass-bright)_52%,var(--brass)_100%)] shadow-[0_4px_16px_rgba(224,192,138,0.28)]",
        underline:
          "top-auto -bottom-px h-[2px] rounded-full bg-[linear-gradient(90deg,transparent_0%,var(--brass-bright)_50%,transparent_100%)]",
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  }
)

export type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>

const TabsVariantContext = React.createContext<TabsVariant>("pill")

type TabsValueChangeDetails = Parameters<
  NonNullable<React.ComponentProps<typeof TabsPrimitive>["onValueChange"]>
>[1]

export type TabsProps<TValue extends string = string> = Omit<
  React.ComponentProps<typeof TabsPrimitive>,
  "value" | "defaultValue" | "onValueChange" | "controller"
> &
  VariantProps<typeof tabsListVariants> & {
    value?: TValue | null
    defaultValue?: TValue | null
    onValueChange?: (value: TValue | null, details: TabsValueChangeDetails) => void
    controller?: ReturnType<typeof createTabsController<TValue>>
  }

function TabsRoot<TValue extends string = string>({
  variant = "pill",
  className,
  children,
  ...props
}: TabsProps<TValue>) {
  const resolvedVariant: TabsVariant = variant ?? "pill"

  return (
    <TabsVariantContext.Provider value={resolvedVariant}>
      <TabsPrimitive<TValue>
        data-slot="tabs"
        data-variant={resolvedVariant}
        className={cn("flex flex-col", className)}
        {...props}
      >
        {children}
      </TabsPrimitive>
    </TabsVariantContext.Provider>
  )
}

export type TabsListProps = React.ComponentProps<typeof TabsListPrimitive> &
  VariantProps<typeof tabsListVariants>

function TabsList({ variant, className, ...props }: TabsListProps) {
  const ctxVariant = React.useContext(TabsVariantContext)
  const resolvedVariant = variant ?? ctxVariant

  return (
    <TabsListPrimitive
      className={cn(tabsListVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  )
}

export type TabsTabProps = React.ComponentProps<typeof TabsTabPrimitive>

function TabsTab({ className, ...props }: TabsTabProps) {
  const variant = React.useContext(TabsVariantContext)

  return (
    <TabsTabPrimitive
      className={cn(tabsTabVariants({ variant }), className)}
      {...props}
    />
  )
}

export type TabsIndicatorProps = React.ComponentProps<typeof TabsIndicatorPrimitive>

function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  const variant = React.useContext(TabsVariantContext)

  return (
    <TabsIndicatorPrimitive
      className={cn(tabsIndicatorVariants({ variant }), className)}
      {...props}
    />
  )
}

export type TabsPanelProps = React.ComponentProps<typeof TabsPanelPrimitive>

function TabsPanel({ className, ...props }: TabsPanelProps) {
  return <TabsPanelPrimitive className={cn("outline-none", className)} {...props} />
}

const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Tab: TabsTab,
  Indicator: TabsIndicator,
  Panel: TabsPanel,
})

export {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
  createTabsController,
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTabVariants,
}
