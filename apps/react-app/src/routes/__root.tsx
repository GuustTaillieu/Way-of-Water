import { useEffect, useState } from "react";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Button } from "@/features/shared/components/button";
import { NightSky } from "@/features/shared/components/night-sky";
import { StarIcon } from "@/features/shared/icons/star";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoonStarIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { motion } from "motion/react";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const [theme] = useState<"dark" | "light">("dark");
  const [activeNav, setActiveNav] = useState<
    "explore" | "topics" | "sanctuary"
  >("explore");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="relative isolate min-h-screen text-foreground antialiased">
      <NightSky variant="default" />

      <header className="relative z-30 border-b border-[rgba(201,168,117,0.14)] bg-transparent">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <Button
            variant="plain"
            onClick={() => setActiveNav("explore")}
            className="font-serif text-lg font-semibold text-foreground"
          >
            <HugeiconsIcon icon={MoonStarIcon} color="var(--brass)" size={14} />
            <span className="mt-0.5">Moonwell</span>
          </Button>

          <nav aria-label="Main" className="flex items-center gap-5 sm:gap-7">
            {(
              [
                { id: "explore", label: "Explore" },
                { id: "topics", label: "Topics" },
                { id: "sanctuary", label: "Sanctuary" },
              ] as const
            ).map((item) => {
              const isActive = activeNav === item.id;
              return (
                <Button
                  key={item.id}
                  variant="plain"
                  onClick={() => setActiveNav(item.id)}
                  className={cn(
                    "cursor-pointer flex flex-col gap-y-0.5 pt-2 text-xs font-medium text-muted-foreground hover:text-foreground/80 sm:text-sm transition-colors duration-200",
                    isActive && "text-foreground",
                  )}
                >
                  {item.label}
                  <motion.span
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive ? 0 : -4,
                    }}
                    transition={{ duration: 0.2 }}
                    aria-hidden="true"
                    className="pointer-events-none flex h-2 items-center justify-center"
                  >
                    <StarIcon className="size-2" />
                  </motion.span>
                </Button>
              );
            })}
          </nav>

          <Button size="sm" variant="outline">
            Sign in
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 py-14 pb-28">
        <Outlet />
      </main>
    </div>
  );
}
