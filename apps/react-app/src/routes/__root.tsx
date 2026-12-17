import { useEffect, useState } from "react";
import { useAtomValue } from "@effect/atom-react";
import { createRootRoute, Outlet, useMatch } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { Login01Icon, MoonStarIcon } from "@hugeicons/core-free-icons";
import { LayoutGroup } from "motion/react";
import { DockedVideoPlayer } from "@/features/player/components/docked-video-player";
import { Button } from "@/features/shared/components/button";
import { Divider } from "@/features/shared/components/divider";
import { Navbar } from "@/features/shared/components/navbar";
import { NightSky } from "@/features/shared/components/night-sky";
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition";
import { heroIntroPlayingAtom } from "@/features/welcome/atoms/hero";

export const Route = createRootRoute({
  component: RootComponent,
});

const NAV_ITEMS = [
  { id: "sanctuary", label: "Sanctuary" },
  { id: "topics", label: "Topics" },
  { id: "community", label: "Community" },
] as const;

type NavId = (typeof NAV_ITEMS)[number]["id"];

function RootComponent() {
  const [theme] = useState<"dark" | "light">("dark");
  const [activeNav, setActiveNav] = useState<NavId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHomeRoute = Boolean(useMatch({ from: "/", shouldThrow: false }));
  const isHeroIntroPlaying = useAtomValue(heroIntroPlayingAtom);
  const transitionTo = usePageTransitionNavigate();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.setAttribute("data-theme", theme);
  }, [theme]);

  const scrollToSection = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goWelcome = () => {
    setActiveNav(null);
    setMobileMenuOpen(false);
    if (!isHomeRoute) {
      void transitionTo({ to: "/" });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectNav = async (id: NavId) => {
    setActiveNav(id);
    setMobileMenuOpen(false);

    if (id === "topics") {
      if (isHomeRoute) {
        scrollToSection("popular-topics");
        return;
      }
      await transitionTo({ to: "/" });
      window.setTimeout(() => scrollToSection("popular-topics"), 120);
    }
  };

  return (
    <LayoutGroup id="moonwell-player">
      <div className="relative isolate flex min-h-screen flex-col overflow-x-clip text-foreground antialiased">
        <NightSky variant="default" />

        <Navbar hideAtTop={isHomeRoute && isHeroIntroPlaying}>
          <Navbar.Body>
            <Navbar.Brand onClick={goWelcome}>
              <HugeiconsIcon icon={MoonStarIcon} color="var(--brass)" size={14} />
              <span className="mt-0.5">Moonwell</span>
            </Navbar.Brand>

            <Navbar.Items>
              {NAV_ITEMS.map((item) => (
                <Navbar.Item
                  key={item.id}
                  active={activeNav === item.id}
                  onClick={() => void selectNav(item.id)}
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
              <Navbar.Brand onClick={goWelcome}>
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
                      onClick={() => void selectNav(item.id)}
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

        <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 py-10 pb-20 sm:px-8 sm:py-14 lg:px-10">
          <Outlet />
        </main>

        <footer className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-12 sm:px-8 lg:px-10">
          <Divider className="mb-6 opacity-70" />
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
            <HugeiconsIcon icon={MoonStarIcon} color="var(--brass)" size={14} />
            <span className="font-serif text-sm text-foreground/90">
              Moonwell
            </span>
            <span aria-hidden="true">·</span>
            <span>Quiet movement, breath, and evening stillness.</span>
          </div>
        </footer>

        <DockedVideoPlayer />
      </div>
    </LayoutGroup>
  );
}
