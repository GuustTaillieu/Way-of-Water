import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"
import { cva } from "class-variance-authority"
import { Button } from "@/features/shared/components/button"
import { StarIcon } from "@/features/shared/icons/star"
import { cn } from "@/features/shared/lib/utils"

const navbarSurfaceVariants = cva(
  "pointer-events-auto relative mx-auto border transition-[background-color,border-color,border-radius,box-shadow,padding,backdrop-filter] duration-300",
  {
    variants: {
      state: {
        top: "rounded-none border-transparent bg-transparent px-0 shadow-none backdrop-blur-none",
        pill: "rounded-full border-[rgba(224,192,138,0.28)] bg-[rgba(9,10,32,0.58)] px-5 shadow-[0_14px_38px_rgba(3,3,16,0.52),inset_0_1px_0_rgba(255,245,214,0.14)] backdrop-blur-xl backdrop-saturate-150",
        open: "rounded-3xl border-[rgba(224,192,138,0.28)] bg-[rgba(9,10,32,0.68)] px-4 shadow-[0_16px_42px_rgba(3,3,16,0.58),inset_0_1px_0_rgba(255,245,214,0.14)] backdrop-blur-xl backdrop-saturate-150",
      },
    },
    defaultVariants: {
      state: "top",
    },
  }
)

const NavbarScrollContext = React.createContext<{
  readonly scrolled: boolean
  readonly hidden: boolean
}>({
  scrolled: false,
  hidden: false,
})

const NAVBAR_SPRING = {
  type: "spring",
  stiffness: 210,
  damping: 32,
  mass: 0.9,
} as const

type NavbarProps = React.ComponentPropsWithoutRef<"header"> & {
  threshold?: number
  hideAtTop?: boolean
}

function NavbarRoot({
  threshold = 36,
  hideAtTop = false,
  className,
  children,
  ...props
}: NavbarProps) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = React.useState(false)

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > threshold
    setScrolled((prev) => (prev === next ? prev : next))
  })

  const hidden = hideAtTop && !scrolled
  const contextValue = React.useMemo(
    () => ({ scrolled, hidden }),
    [scrolled, hidden]
  )

  return (
    <NavbarScrollContext.Provider value={contextValue}>
      <header
        data-slot="navbar"
        data-scrolled={scrolled ? "true" : "false"}
        data-hidden={hidden ? "true" : "false"}
        className={cn(
          "pointer-events-none sticky inset-x-0 top-0 z-40 w-full px-5 sm:px-8 lg:px-10",
          className
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[rgba(201,168,117,0.14)] transition-opacity duration-300",
            scrolled || hidden ? "opacity-0" : "opacity-100"
          )}
        />
        {children}
      </header>
    </NavbarScrollContext.Provider>
  )
}

type NavbarBodyProps = {
  className?: string
  children: React.ReactNode
}

function NavbarBody({ className, children }: NavbarBodyProps) {
  const { scrolled, hidden } = React.useContext(NavbarScrollContext)
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      data-slot="navbar-body"
      aria-hidden={hidden || undefined}
      animate={{
        y: hidden ? -12 : scrolled ? 14 : 0,
        opacity: hidden ? 0 : 1,
      }}
      transition={reducedMotion ? { duration: 0 } : NAVBAR_SPRING}
      className={cn(
        navbarSurfaceVariants({ state: scrolled ? "pill" : "top" }),
        "hidden h-16 w-full max-w-7xl min-w-[min(640px,100%)] items-center justify-between gap-4 md:flex",
        hidden && "pointer-events-none",
        className
      )}
    >
      {children}
    </motion.div>
  )
}

function NavbarBrand({ className, children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="plain"
      className={cn(
        "relative z-10 shrink-0 font-serif text-lg font-semibold text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
}

function NavbarItems({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"nav">) {
  return (
    <nav
      aria-label="Main"
      data-slot="navbar-items"
      className={cn("flex items-center gap-5 sm:gap-7", className)}
      {...props}
    >
      {children}
    </nav>
  )
}

type NavbarItemProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
  active?: boolean
  children?: React.ReactNode
}

function NavbarItem({ active = false, className, children, ...props }: NavbarItemProps) {
  return (
    <Button
      variant="plain"
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex-col gap-y-0.5 pt-2 text-xs font-medium transition-colors duration-200 sm:text-sm",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
        className
      )}
      {...props}
    >
      {children}
      <motion.span
        animate={{
          opacity: active ? 1 : 0,
          y: active ? 0 : -4,
        }}
        transition={{ duration: 0.2 }}
        aria-hidden="true"
        className="pointer-events-none flex h-2 items-center justify-center"
      >
        <StarIcon className="size-2" />
      </motion.span>
    </Button>
  )
}

function NavbarActions({ className, children, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="navbar-actions"
      className={cn("relative z-10 flex shrink-0 items-center gap-2.5", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function NavbarMobile({
  isOpen = false,
  className,
  children,
}: {
  isOpen?: boolean
  className?: string
  children: React.ReactNode
}) {
  const { scrolled, hidden } = React.useContext(NavbarScrollContext)
  const reducedMotion = useReducedMotion()
  const showGlass = scrolled || isOpen
  const surfaceState = isOpen ? "open" : scrolled ? "pill" : "top"

  return (
    <motion.div
      data-slot="navbar-mobile"
      aria-hidden={hidden || undefined}
      animate={{
        width: scrolled && !isOpen ? "94%" : "100%",
        y: hidden ? -12 : showGlass ? 10 : 0,
        opacity: hidden ? 0 : 1,
      }}
      transition={reducedMotion ? { duration: 0 } : NAVBAR_SPRING}
      className={cn(
        navbarSurfaceVariants({ state: surfaceState }),
        "flex flex-col md:hidden",
        scrolled && !isOpen && "px-4",
        hidden && "pointer-events-none",
        className
      )}
    >
      {children}
    </motion.div>
  )
}

function NavbarMobileHeader({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="navbar-mobile-header"
      className={cn("flex h-16 w-full items-center justify-between gap-3", className)}
      {...props}
    >
      {children}
    </div>
  )
}

type NavbarMobileToggleProps = {
  isOpen: boolean
  onToggle: () => void
  className?: string
}

function NavbarMobileToggle({ isOpen, onToggle, className }: NavbarMobileToggleProps) {
  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-expanded={isOpen}
      aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
      onClick={onToggle}
      className={className}
    >
      <HugeiconsIcon icon={isOpen ? Cancel01Icon : Menu01Icon} strokeWidth={1.75} />
    </Button>
  )
}

type NavbarMobileMenuProps = {
  isOpen: boolean
  className?: string
  children: React.ReactNode
}

function NavbarMobileMenu({ isOpen, className, children }: NavbarMobileMenuProps) {
  return (
    <AnimatePresence initial={false}>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div
            data-slot="navbar-mobile-menu"
            className={cn(
              "flex flex-col gap-2 border-t border-[rgba(224,192,138,0.14)] pt-3 pb-4",
              className
            )}
          >
            {children}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

const Navbar = Object.assign(NavbarRoot, {
  Body: NavbarBody,
  Brand: NavbarBrand,
  Items: NavbarItems,
  Item: NavbarItem,
  Actions: NavbarActions,
  Mobile: NavbarMobile,
  MobileHeader: NavbarMobileHeader,
  MobileToggle: NavbarMobileToggle,
  MobileMenu: NavbarMobileMenu,
})

export {
  Navbar,
  NavbarActions,
  NavbarBody,
  NavbarBrand,
  NavbarItem,
  NavbarItems,
  NavbarMobile,
  NavbarMobileHeader,
  NavbarMobileMenu,
  NavbarMobileToggle,
}
