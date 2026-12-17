import { createFileRoute } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, PlayIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/features/shared/components/button";
import { Divider } from "@/features/shared/components/divider";
import {
  PageFade,
  usePageTransitionNavigate,
} from "@/features/shared/lib/page-transition";

export const Route = createFileRoute("/")({
  component: WelcomePlaceholderPage,
});

function WelcomePlaceholderPage() {
  const transitionTo = usePageTransitionNavigate();

  return (
    <PageFade className="mx-auto flex min-h-[68vh] max-w-3xl flex-col items-center justify-center gap-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="text-xs font-medium tracking-[0.22em] text-(--brass-bright) uppercase">
          Moonwell Sanctuary
        </span>
        <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-6xl">
          Move like water,{" "}
          <span className="block italic text-[#f6e3b0]">
            rest in stillness.
          </span>
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
          The Welcome page will live here once we finalize the layout and page
          flow together. All shared component previews now live in the preview
          studio.
        </p>
      </div>

      <Divider className="max-w-xs" />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={() => void transitionTo({ to: "/preview" })}
        >
          Open component preview
          <Button.Icon preset="slide-right">
            <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
          </Button.Icon>
        </Button>

        <Button
          variant="ghost"
          size="lg"
          onClick={() =>
            void transitionTo({
              to: "/videos/$videoId",
              params: { videoId: "morning-dew-stillness" },
            })
          }
        >
          <Button.Icon preset="lift">
            <HugeiconsIcon icon={PlayIcon} strokeWidth={1.75} />
          </Button.Icon>
          Open sample practice
        </Button>
      </div>
    </PageFade>
  );
}
