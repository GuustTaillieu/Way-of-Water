import { useEffect, useState } from "react"
import { createRootRoute, Link, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"
import { Button } from "@heroui/react"

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  const [theme, setTheme] = useState<"dark" | "light">("dark")

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove("dark", "light")
    root.classList.add(theme)
    root.setAttribute("data-theme", theme)
  }, [theme])

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link to="/" className="text-base font-semibold tracking-tight text-accent no-underline">
            Way of Water
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link
              to="/"
              className="text-muted transition-colors hover:text-foreground"
              activeProps={{ className: "font-medium text-foreground" }}
            >
              Sanctuary
            </Link>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 pb-16">
        <Outlet />
      </main>

      <TanStackRouterDevtools position="bottom-right" />
    </div>
  )
}
