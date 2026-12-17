import { useEffect, useState } from "react";
import { createRootRoute, Outlet, useMatch } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { Login01Icon, MoonStarIcon } from "@hugeicons/core-free-icons";
import { LayoutGroup } from "motion/react";
import { DockedVideoPlayer } from "@/features/player/components/docked-video-player";
import { Button } from "@/features/shared/components/button";
import { Navbar } from "@/features/shared/components/navbar";
import { NightSky } from "@/features/shared/components/night-sky";
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition";

export const Route = createRootRoute({
  component: RootComponent,
});

const NAV_ITEMS = [
  { id: "explore", label: "Explore" },
  { id: "topics", label: "Topics" },
  { id: "sanctuary", label: "Sanctuary" },
] as const;

type NavId = (typeof NAV_ITEMS)[number]["id"];

function RootComponent() {
  const [theme] = useState<"dark" | "light">("dark");
  const [activeNav, setActiveNav] = useState<NavId>("explore");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHomeRoute = Boolean(useMatch({ from: "/", shouldThrow: false }));
  const transitionTo = usePageTransitionNavigate();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.setAttribute("data-theme", theme);
  }, [theme]);

  const selectNav = (id: NavId) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    if (id === "explore" && !isHomeRoute) {
      void transitionTo({ to: "/" });
    }
  };

  return (
    <LayoutGroup id="moonwell-player">
      <div className="relative isolate min-h-screen text-foreground antialiased">
        <NightSky variant="default" />

        <Navbar>
          <Navbar.Body>
            <Navbar.Brand onClick={() => selectNav("explore")}>
              <HugeiconsIcon icon={MoonStarIcon} color="var(--brass)" size={14} />
              <span className="mt-0.5">Moonwell</span>
            </Navbar.Brand>

            <Navbar.Items>
              {NAV_ITEMS.map((item) => (
                <Navbar.Item
                  key={item.id}
                  active={activeNav === item.id}
                  onClick={() => selectNav(item.id)}
                >
                  {item.label}
                </Navbar.Item>
              ))}
            </Navbar.Items>

            <Navbar.Actions>
              <Button size="sm" variant="flare">
                Sign in
                <Button.Icon preset="slide-right">
                  <HugeiconsIcon icon={Login01Icon} strokeWidth={1.75} />
                </Button.Icon>
              </Button>
            </Navbar.Actions>
          </Navbar.Body>

          <Navbar.Mobile isOpen={mobileMenuOpen}>
            <Navbar.MobileHeader>
              <Navbar.Brand onClick={() => selectNav("explore")}>
                <HugeiconsIcon
                  icon={MoonStarIcon}
                  color="var(--brass)"
                  size={14}
                />
                <span className="mt-0.5">Moonwell</span>
              </Navbar.Brand>

              <Navbar.Actions>
                <Button size="xs" variant="flare">
                  <Button.Icon preset="slide-right">
                    <HugeiconsIcon icon={Login01Icon} strokeWidth={1.75} />
                  </Button.Icon>
                  Sign in
                </Button>
                <Navbar.MobileToggle
                  isOpen={mobileMenuOpen}
                  onToggle={() => setMobileMenuOpen((open) => !open)}
                />
              </Navbar.Actions>
            </Navbar.MobileHeader>

            <Navbar.MobileMenu isOpen={mobileMenuOpen}>
              <nav aria-label="Mobile" className="flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNav === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? "outline" : "ghost"}
                      size="sm"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => selectNav(item.id)}
                      className="w-full justify-start"
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </nav>
            </Navbar.MobileMenu>
          </Navbar.Mobile>
        </Navbar>

        <main className="relative z-10 mx-auto max-w-6xl px-6 py-14 pb-28">
          <Outlet />
        </main>

        <DockedVideoPlayer />
      </div>
    </LayoutGroup>
  );
}
