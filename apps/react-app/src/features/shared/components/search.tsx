import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import {
  createInputController,
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
  type InputController,
  type InputValueChangeReason,
} from "@ui-sdk/react/input"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { cva, type VariantProps } from "class-variance-authority"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { cn } from "@/features/shared/lib/utils"

const GLASS_FIELD_GLOW =
  "border border-[rgba(224,192,138,0.32)] shadow-[0_0_18px_rgba(224,192,138,0.08),0_10px_28px_rgba(3,3,16,0.44),inset_0_1px_0_rgba(255,245,214,0.14)] focus-within:border-[rgba(233,199,123,0.78)] focus-within:shadow-[0_0_26px_rgba(224,192,138,0.22),0_12px_30px_rgba(3,3,16,0.52),inset_0_1px_0_rgba(255,245,214,0.20)]"

const GLASS_TRIGGER_GLOW =
  "border border-[rgba(224,192,138,0.34)] shadow-[0_0_16px_rgba(224,192,138,0.08),0_8px_22px_rgba(3,3,16,0.42),inset_0_1px_0_rgba(255,245,214,0.14)] hover:border-[rgba(233,199,123,0.80)] hover:text-[#f6e3b0] hover:shadow-[0_0_22px_rgba(224,192,138,0.20),0_10px_26px_rgba(3,3,16,0.50)]"

const searchFieldVariants = cva(
  "relative flex h-10 items-center overflow-hidden rounded-full text-sm transition-[border-color,box-shadow,background-color] duration-250",
  {
    variants: {
      variant: {
        default: ["bg-[rgba(12,13,38,0.72)] text-foreground backdrop-blur-xl", GLASS_FIELD_GLOW],
        gooey: [
          // Background uses solid indigo from gooey backdrop layer; crisp brass ring sits unfiltered on top
          "bg-transparent text-foreground",
          GLASS_FIELD_GLOW,
        ],
        outline: [
          "border border-[rgba(201,168,117,0.36)] bg-[rgba(201,168,117,0.06)] text-foreground backdrop-blur-md",
          "shadow-[0_0_14px_rgba(224,192,138,0.06),inset_0_1px_0_rgba(246,227,176,0.12)]",
          "focus-within:border-[rgba(233,199,123,0.78)] focus-within:bg-[rgba(201,168,117,0.12)] focus-within:shadow-[0_0_24px_rgba(224,192,138,0.20)]",
        ],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const searchTriggerVariants = cva(
  [
    "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[border-color,color,background-color,box-shadow] duration-250 outline-none select-none",
    "focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: ["bg-[rgba(12,13,38,0.72)] backdrop-blur-xl", GLASS_TRIGGER_GLOW],
        gooey: ["bg-transparent", GLASS_TRIGGER_GLOW],
        outline: [
          "border border-[rgba(201,168,117,0.36)] bg-[rgba(201,168,117,0.06)] backdrop-blur-md",
          "shadow-[0_0_14px_rgba(224,192,138,0.06),inset_0_1px_0_rgba(246,227,176,0.12)]",
          "hover:border-[rgba(233,199,123,0.80)] hover:text-[#f6e3b0] hover:shadow-[0_0_20px_rgba(224,192,138,0.18)]",
        ],
      },
      inside: {
        true: "border-0 bg-transparent shadow-none backdrop-blur-none hover:shadow-none",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      inside: false,
    },
  }
)

const GOOEY_SPRING: Transition = {
  duration: 0.46,
  type: "spring",
  bounce: 0.25,
}

const SEARCH_SPRING: Transition = {
  type: "spring",
  stiffness: 310,
  damping: 30,
  mass: 0.85,
}

export type SearchVariant = NonNullable<VariantProps<typeof searchFieldVariants>["variant"]>
export type SearchExpandDirection = "left" | "right"
export type SearchIconPlacement = "inside" | "outside"
export type SearchEscapeBehavior = "collapse" | "clear-then-collapse" | "clear-and-collapse"

export type SearchState = {
  readonly isOpen: boolean
  readonly isFocused: boolean
  readonly isFilled: boolean
  readonly value: string
  readonly collapsible: boolean
  readonly expandDirection: SearchExpandDirection
  readonly iconPlacement: SearchIconPlacement
  readonly variant: SearchVariant
  readonly setOpen: (next: boolean) => void
  readonly toggle: () => void
  readonly clear: () => void
  readonly focusInput: () => void
}

type SearchInternalContextValue = SearchState & {
  readonly fieldId: string
  readonly expandedWidth: number
  readonly escapeBehavior: SearchEscapeBehavior
  readonly controller: InputController
  readonly triggerRef: React.RefObject<HTMLButtonElement | null>
  readonly inputRef: React.RefObject<HTMLInputElement | null>
  readonly setIsFocused: React.Dispatch<React.SetStateAction<boolean>>
  readonly syncValue: (next: string, reason?: InputValueChangeReason) => void
}

const SearchContext = React.createContext<SearchInternalContextValue | null>(null)

function useSearchInternal() {
  const ctx = React.useContext(SearchContext)
  if (!ctx) {
    throw new Error("Search compound components must be rendered within <Search>")
  }
  return ctx
}

function useSearchState(): SearchState {
  const ctx = useSearchInternal()
  return React.useMemo<SearchState>(
    () => ({
      isOpen: ctx.isOpen,
      isFocused: ctx.isFocused,
      isFilled: ctx.isFilled,
      value: ctx.value,
      collapsible: ctx.collapsible,
      expandDirection: ctx.expandDirection,
      iconPlacement: ctx.iconPlacement,
      variant: ctx.variant,
      setOpen: ctx.setOpen,
      toggle: ctx.toggle,
      clear: ctx.clear,
      focusInput: ctx.focusInput,
    }),
    [
      ctx.clear,
      ctx.collapsible,
      ctx.expandDirection,
      ctx.focusInput,
      ctx.iconPlacement,
      ctx.isFilled,
      ctx.isFocused,
      ctx.isOpen,
      ctx.setOpen,
      ctx.toggle,
      ctx.value,
      ctx.variant,
    ]
  )
}

function GooeyFilterDefs({ id, blur }: { readonly id: string; readonly blur: number }) {
  return (
    <svg width="0" height="0" className="pointer-events-none absolute hidden" aria-hidden="true">
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  )
}

export type SearchProps = Omit<React.ComponentPropsWithoutRef<"div">, "children" | "defaultValue"> & {
  variant?: SearchVariant
  collapsible?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  collapseOnBlur?: boolean | "when-empty"
  escapeBehavior?: SearchEscapeBehavior
  expandDirection?: SearchExpandDirection
  iconPlacement?: SearchIconPlacement
  expandedWidth?: number
  gooeyBlur?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, reason?: InputValueChangeReason) => void
  placeholder?: string
  ariaLabel?: string
  children?: React.ReactNode
}

function SearchRoot({
  variant = "default",
  collapsible = false,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  collapseOnBlur = "when-empty",
  escapeBehavior = "collapse",
  expandDirection = "right",
  iconPlacement,
  expandedWidth = 252,
  gooeyBlur = 5,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "Search practices...",
  ariaLabel = "Search",
  className,
  children,
  onBlurCapture,
  onKeyDownCapture,
  ...props
}: SearchProps) {
  const resolvedPlacement: SearchIconPlacement =
    iconPlacement ?? (variant === "gooey" ? "outside" : "inside")

  const rawId = React.useId()
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "")
  const gooeyFilterId = `search-gooey-${safeId}`
  const fieldId = `search-field-${safeId}`

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [controller] = React.useState(createInputController)

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(() =>
    collapsible ? (defaultOpen ?? Boolean(defaultValue)) : true
  )
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const [isFocused, setIsFocused] = React.useState(false)
  const reducedMotion = Boolean(useReducedMotion())

  const isOpen = collapsible ? (controlledOpen ?? uncontrolledOpen) : true
  const currentValue = controlledValue ?? uncontrolledValue
  const isFilled = currentValue.length > 0

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!collapsible) return
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [collapsible, controlledOpen, onOpenChange]
  )

  const focusInput = React.useCallback(
    (selectExisting = false) => {
      requestAnimationFrame(() => {
        controller.focus()
        const el = inputRef.current
        if (!el) return
        el.focus()
        if (selectExisting && el.value.length > 0) {
          el.select()
        }
      })
    },
    [controller]
  )

  const syncValue = React.useCallback(
    (next: string, reason?: InputValueChangeReason) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(next)
      }
      onValueChange?.(next, reason)
    },
    [controlledValue, onValueChange]
  )

  const clear = React.useCallback(() => {
    controller.clear()
    syncValue("", "clear-press")
  }, [controller, syncValue])

  const toggle = React.useCallback(() => {
    if (!collapsible) {
      focusInput()
      return
    }
    if (isOpen) {
      setOpen(false)
      return
    }
    setOpen(true)
    focusInput(true)
  }, [collapsible, focusInput, isOpen, setOpen])

  const handleBlurCapture: React.FocusEventHandler<HTMLDivElement> = (event) => {
    onBlurCapture?.(event)
    const nextFocus = event.relatedTarget as Node | null
    if (nextFocus && rootRef.current?.contains(nextFocus)) return
    setIsFocused(false)
    if (!collapsible || !isOpen) return
    if (collapseOnBlur === true || (collapseOnBlur === "when-empty" && !isFilled)) {
      setOpen(false)
    }
  }

  const handleKeyDownCapture: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDownCapture?.(event)
    if (event.defaultPrevented || event.key !== "Escape") return

    if (!collapsible) {
      if (isFilled) {
        event.preventDefault()
        clear()
        focusInput()
      }
      return
    }

    if (!isOpen) return

    if (escapeBehavior === "collapse" || !isFilled) {
      event.preventDefault()
      setOpen(false)
      requestAnimationFrame(() => triggerRef.current?.focus())
      return
    }

    if (escapeBehavior === "clear-and-collapse") {
      event.preventDefault()
      clear()
      setOpen(false)
      requestAnimationFrame(() => triggerRef.current?.focus())
      return
    }

    // "clear-then-collapse": first Escape clears text, second Escape collapses
    event.preventDefault()
    clear()
    focusInput()
  }

  const contextValue = React.useMemo<SearchInternalContextValue>(
    () => ({
      isOpen,
      isFocused,
      isFilled,
      value: currentValue,
      collapsible,
      expandDirection,
      iconPlacement: resolvedPlacement,
      variant,
      fieldId,
      expandedWidth,
      escapeBehavior,
      controller,
      triggerRef,
      inputRef,
      setOpen,
      toggle,
      clear,
      focusInput,
      setIsFocused,
      syncValue,
    }),
    [
      clear,
      collapsible,
      controller,
      currentValue,
      escapeBehavior,
      expandDirection,
      expandedWidth,
      fieldId,
      focusInput,
      isFilled,
      isFocused,
      isOpen,
      resolvedPlacement,
      setOpen,
      syncValue,
      toggle,
      variant,
    ]
  )

  const isInside = resolvedPlacement === "inside"
  const isLeft = expandDirection === "left"
  const isGooey = variant === "gooey"
  const gooTransition: Transition = reducedMotion ? { duration: 0 } : GOOEY_SPRING

  const defaultContent = (
    <>
      <SearchTrigger aria-label={isOpen ? "Collapse or focus search" : `Open ${ariaLabel}`} />
      <SearchField>
        <SearchInput aria-label={ariaLabel} placeholder={placeholder} />
        <SearchClear />
      </SearchField>
    </>
  )

  return (
    <SearchContext.Provider value={contextValue}>
      {isGooey ? <GooeyFilterDefs id={gooeyFilterId} blur={gooeyBlur} /> : null}
      <div
        ref={rootRef}
        data-slot="search"
        data-open={isOpen ? "true" : "false"}
        data-variant={variant}
        data-placement={resolvedPlacement}
        data-direction={expandDirection}
        onBlurCapture={handleBlurCapture}
        onKeyDownCapture={handleKeyDownCapture}
        className={cn(
          "relative inline-flex min-h-10 items-center",
          isLeft ? "flex-row-reverse" : "flex-row",
          isInside
            ? cn(
                "h-10 rounded-full transition-[border-color,box-shadow,background-color] duration-250",
                variant === "outline"
                  ? "border border-[rgba(201,168,117,0.36)] bg-[rgba(201,168,117,0.06)] backdrop-blur-md shadow-[0_0_14px_rgba(224,192,138,0.06),inset_0_1px_0_rgba(246,227,176,0.12)] focus-within:border-[rgba(233,199,123,0.78)]"
                  : cn("bg-[rgba(12,13,38,0.74)] backdrop-blur-xl", GLASS_FIELD_GLOW)
              )
            : undefined,
          className
        )}
        {...props}
      >
        {/* Solid liquid blobs fuse cleanly in z-0 SVG filter while crisp borders, glow, and text stay unfiltered at z-10 */}
        {isGooey ? (
          <div
            aria-hidden="true"
            style={{ filter: `url(#${gooeyFilterId})` }}
            className={cn(
              "pointer-events-none absolute inset-0 z-0 flex items-center",
              isLeft ? "flex-row-reverse" : "flex-row"
            )}
          >
            <span
              className={cn(
                "size-10 shrink-0 rounded-full bg-[#151238]",
                collapsible ? cn("absolute top-0", isLeft ? "right-0" : "left-0") : undefined
              )}
            />
            {!isInside ? (
              <motion.span
                initial={false}
                animate={{
                  width: isOpen ? expandedWidth : 40,
                  scale: isOpen ? 1 : collapsible ? 0.9 : 1,
                  marginLeft: !isLeft && isOpen ? (collapsible ? 50 : 10) : 0,
                  marginRight: isLeft && isOpen ? (collapsible ? 50 : 10) : 0,
                }}
                transition={gooTransition}
                className="h-10 rounded-full bg-[#151238]"
              />
            ) : null}
          </div>
        ) : null}

        <div
          className={cn(
            "relative z-10 inline-flex items-center",
            isLeft ? "flex-row-reverse" : "flex-row"
          )}
        >
          {children ?? defaultContent}
        </div>
      </div>
    </SearchContext.Provider>
  )
}

export type SearchTriggerProps = Omit<React.ComponentProps<typeof ButtonPrimitive>, "children"> & {
  children?: React.ReactNode
}

function SearchTrigger({ className, children, onClick, ...props }: SearchTriggerProps) {
  const {
    isOpen,
    isFilled,
    collapsible,
    variant,
    iconPlacement,
    expandDirection,
    fieldId,
    triggerRef,
    toggle,
  } = useSearchInternal()
  const isInside = iconPlacement === "inside"
  const isGooeyOutside = variant === "gooey" && !isInside
  const isLeft = expandDirection === "left"

  return (
    <ButtonPrimitive
      ref={triggerRef}
      data-slot="search-trigger"
      aria-expanded={collapsible ? isOpen : undefined}
      aria-controls={collapsible ? fieldId : undefined}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) {
          toggle()
        }
      }}
      className={cn(
        searchTriggerVariants({ variant, inside: isInside }),
        isGooeyOutside && cn("z-20", isLeft ? "right-0" : "left-0", collapsible && "absolute top-0"),
        isInside && isOpen && "text-[#f6e3b0]",
        className
      )}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={Search01Icon} strokeWidth={1.75} />}
      {collapsible && !isOpen && isFilled ? (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-(--brass-bright) shadow-[0_0_8px_rgba(246,227,176,0.9)]"
        />
      ) : null}
    </ButtonPrimitive>
  )
}

export type SearchFieldProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  children: React.ReactNode
}

function SearchField({ className, children, ...props }: SearchFieldProps) {
  const {
    isOpen,
    collapsible,
    variant,
    iconPlacement,
    expandDirection,
    expandedWidth,
    fieldId,
  } = useSearchInternal()
  const reducedMotion = Boolean(useReducedMotion())
  const isInside = iconPlacement === "inside"
  const isGooeyOutside = variant === "gooey" && !isInside
  const isLeft = expandDirection === "left"
  const insideTargetWidth = isInside ? Math.max(expandedWidth - 40, 140) : expandedWidth

  const fieldAnimate = isGooeyOutside
    ? {
        width: isOpen ? expandedWidth : 40,
        scale: isOpen ? 1 : collapsible ? 0.9 : 1,
        marginLeft: !isLeft && isOpen ? (collapsible ? 50 : 10) : 0,
        marginRight: isLeft && isOpen ? (collapsible ? 50 : 10) : 0,
      }
    : {
        width: isOpen ? insideTargetWidth : 0,
        opacity: isOpen ? 1 : 0,
        marginLeft: !isInside && !isLeft && isOpen ? 10 : 0,
        marginRight: !isInside && isLeft && isOpen ? 10 : 0,
      }

  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : isGooeyOutside
      ? GOOEY_SPRING
      : SEARCH_SPRING

  return (
    <motion.div
      id={fieldId}
      data-slot="search-field"
      aria-hidden={!isOpen || undefined}
      initial={false}
      animate={fieldAnimate}
      transition={transition}
      className={cn(
        "overflow-hidden rounded-full",
        !isOpen && "pointer-events-none"
      )}
      {...(props as Record<string, unknown>)}
    >
      <InputGroupPrimitive
        className={cn(
          isInside
            ? cn(
                "flex h-10 w-full items-center gap-1.5 bg-transparent",
                isLeft ? "pl-3.5 pr-1" : "pl-1 pr-3.5"
              )
            : cn(
                searchFieldVariants({ variant }),
                "px-3.5 gap-1.5 transition-[opacity,border-color,box-shadow] duration-200",
                isGooeyOutside && !isOpen && "border-transparent shadow-none"
              ),
          className
        )}
      >
        <div
          className={cn(
            "flex h-full w-full min-w-0 items-center gap-1.5 transition-opacity duration-150",
            !isOpen && "opacity-0"
          )}
        >
          {children}
        </div>
      </InputGroupPrimitive>
    </motion.div>
  )
}

export type SearchInputProps = React.ComponentProps<typeof InputPrimitive>

function SearchInput({
  className,
  onValueChange,
  onFocus,
  onBlur,
  ...props
}: SearchInputProps) {
  const {
    isOpen,
    value,
    controller,
    inputRef,
    setIsFocused,
    syncValue,
  } = useSearchInternal()

  return (
    <InputPrimitive
      ref={inputRef}
      type="search"
      controller={controller}
      value={value}
      tabIndex={isOpen ? 0 : -1}
      onValueChange={(next, details) => {
        syncValue(next, details.reason)
        onValueChange?.(next, details)
      }}
      onFocus={(event) => {
        setIsFocused(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setIsFocused(false)
        onBlur?.(event)
      }}
      className={cn(
        "h-full w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70",
        "[&::-webkit-search-cancel-button]:hidden",
        className
      )}
      {...props}
    />
  )
}

export type SearchClearProps = React.ComponentProps<typeof InputClearPrimitive>

function SearchClear({ className, children, ...props }: SearchClearProps) {
  return (
    <InputClearPrimitive
      aria-label="Clear search"
      className={cn(
        "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[rgba(224,192,138,0.14)] hover:text-[#f6e3b0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        "[&_svg]:pointer-events-none [&_svg]:size-3.5",
        className
      )}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.75} />}
    </InputClearPrimitive>
  )
}

const Search = Object.assign(SearchRoot, {
  Trigger: SearchTrigger,
  Field: SearchField,
  Input: SearchInput,
  Clear: SearchClear,
})

export {
  Search,
  SearchClear,
  SearchField,
  SearchInput,
  SearchTrigger,
  searchFieldVariants,
  searchTriggerVariants,
  useSearchState,
}
