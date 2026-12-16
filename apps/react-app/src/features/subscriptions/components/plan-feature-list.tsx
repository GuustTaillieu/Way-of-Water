import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/features/shared/lib/utils"
import { StarIcon } from "@/features/shared/icons/star"

const planFeatureStarVariants = cva("mt-1 size-2.5 shrink-0 drop-shadow-none", {
  variants: {
    variant: {
      default: "text-(--brass)/80",
      brass: "text-(--brass-bright)",
      amethyst: "text-[#b6a4e8]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

export type PlanFeatureVariant = NonNullable<
  VariantProps<typeof planFeatureStarVariants>["variant"]
>

const PlanFeatureListContext = React.createContext<PlanFeatureVariant>("default")

function PlanFeatureListRoot({
  variant = "default",
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"ul"> &
  VariantProps<typeof planFeatureStarVariants>) {
  const resolvedVariant: PlanFeatureVariant = variant ?? "default"

  return (
    <PlanFeatureListContext.Provider value={resolvedVariant}>
      <ul
        data-slot="plan-feature-list"
        data-variant={resolvedVariant}
        className={cn("flex w-full flex-col gap-2.5 text-left", className)}
        {...props}
      >
        {children}
      </ul>
    </PlanFeatureListContext.Provider>
  )
}

function PlanFeatureListItem({
  variant: variantProp,
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"li"> &
  VariantProps<typeof planFeatureStarVariants>) {
  const ctxVariant = React.useContext(PlanFeatureListContext)
  const variant = variantProp ?? ctxVariant

  return (
    <li
      data-slot="plan-feature-item"
      className={cn(
        "flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm",
        className
      )}
      {...props}
    >
      <StarIcon className={planFeatureStarVariants({ variant })} />
      <span className="min-w-0 flex-1">{children}</span>
    </li>
  )
}

const PlanFeatureList = Object.assign(PlanFeatureListRoot, {
  Item: PlanFeatureListItem,
})

export {
  PlanFeatureList,
  PlanFeatureListItem,
  planFeatureStarVariants,
}
