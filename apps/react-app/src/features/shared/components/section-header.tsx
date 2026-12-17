import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Divider, type DividerProps } from "@/features/shared/components/divider"
import { cn } from "@/features/shared/lib/utils"

const sectionHeaderVariants = cva("flex flex-col", {
  variants: {
    align: {
      center: "mx-auto items-center text-center",
      left: "items-start text-left",
    },
    spacing: {
      default: "gap-3",
      compact: "gap-2",
    },
  },
  defaultVariants: {
    align: "center",
    spacing: "default",
  },
})

const sectionHeaderRuleVariants = cva("w-full", {
  variants: {
    align: {
      center: "max-w-md pt-1",
      left: "max-w-sm pt-1",
    },
  },
  defaultVariants: {
    align: "center",
  },
})

export type SectionHeaderAlign = NonNullable<
  VariantProps<typeof sectionHeaderVariants>["align"]
>
export type SectionHeaderSpacing = NonNullable<
  VariantProps<typeof sectionHeaderVariants>["spacing"]
>

const SectionHeaderContext = React.createContext<{
  readonly align: SectionHeaderAlign
}>({
  align: "center",
})

function useSectionHeaderContext() {
  return React.useContext(SectionHeaderContext)
}

export type SectionHeaderProps = React.ComponentPropsWithoutRef<"header"> &
  VariantProps<typeof sectionHeaderVariants>

function SectionHeaderRoot({
  align = "center",
  spacing = "default",
  className,
  children,
  ...props
}: SectionHeaderProps) {
  const resolvedAlign: SectionHeaderAlign = align ?? "center"
  const contextValue = React.useMemo(
    () => ({ align: resolvedAlign }),
    [resolvedAlign]
  )

  return (
    <SectionHeaderContext.Provider value={contextValue}>
      <header
        data-slot="section-header"
        data-align={resolvedAlign}
        className={cn(
          sectionHeaderVariants({ align: resolvedAlign, spacing }),
          className
        )}
        {...props}
      >
        {children}
      </header>
    </SectionHeaderContext.Provider>
  )
}

function SectionHeaderEyebrow({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"span">) {
  return (
    <span
      data-slot="section-header-eyebrow"
      className={cn(
        "text-xs font-medium tracking-[0.2em] text-(--brass-bright) uppercase",
        className
      )}
      {...props}
    />
  )
}

function SectionHeaderTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"h2">) {
  return (
    <h2
      data-slot="section-header-title"
      className={cn(
        "font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl",
        className
      )}
      {...props}
    />
  )
}

function SectionHeaderDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"p">) {
  return (
    <p
      data-slot="section-header-description"
      className={cn(
        "max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base",
        className
      )}
      {...props}
    />
  )
}

function SectionHeaderRule({ className, ...props }: DividerProps) {
  const { align } = useSectionHeaderContext()

  return (
    <div
      data-slot="section-header-rule"
      className={cn(sectionHeaderRuleVariants({ align }), className)}
    >
      <Divider
        variant={align === "center" ? "centered" : "single"}
        align={align}
        {...props}
      />
    </div>
  )
}

const SectionHeader = Object.assign(SectionHeaderRoot, {
  Eyebrow: SectionHeaderEyebrow,
  Title: SectionHeaderTitle,
  Description: SectionHeaderDescription,
  Rule: SectionHeaderRule,
})

export {
  SectionHeader,
  SectionHeaderDescription,
  SectionHeaderEyebrow,
  SectionHeaderRule,
  SectionHeaderTitle,
  sectionHeaderVariants,
}
