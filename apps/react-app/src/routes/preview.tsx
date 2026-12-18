import { useState } from "react";
import { useAtom, useAtomSet } from "@effect/atom-react";
import { createFileRoute } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  Compass01Icon,
  Delete02Icon,
  Loading03Icon,
  Login01Icon,
  Logout01Icon,
  PauseIcon,
  PictureInPictureOnIcon,
  PlayIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { authDialogAtom, openAuthDialog } from "@/features/auth/atoms/auth-dialog";
import { Avatar } from "@/features/shared/components/avatar";
import { Dialog } from "@/features/shared/components/dialog";
import { DropdownMenu } from "@/features/shared/components/dropdown-menu";
import { Field } from "@/features/shared/components/field";
import { Input } from "@/features/shared/components/input";
import {
  PRACTICE_VIDEOS,
  formatTimecode,
  openVideo,
  playerStateAtom,
  togglePlay,
} from "@/features/player/atoms/player";
import { Badge } from "@/features/shared/components/badge";
import { Button } from "@/features/shared/components/button";
import { Card, type CardGlowMode } from "@/features/shared/components/card";
import { Divider } from "@/features/shared/components/divider";
import { NightSky, type NightSkyVariant } from "@/features/shared/components/night-sky";
import { Search } from "@/features/shared/components/search";
import { Tabs } from "@/features/shared/components/tabs";
import {
  PageFade,
  usePageTransitionNavigate,
} from "@/features/shared/lib/page-transition";
import { TeacherCard } from "@/features/guides/components/teacher-card";
import { MembershipSection } from "@/features/subscriptions/components/membership-section";
import { TopicCard, type TopicCardVariant } from "@/features/topics/components/topic-card";

const SANDBOX_TEACHERS = [
  {
    id: "teacher-guidance",
    title: "Teacher Guidance",
    subtitle: "7-day ritual path",
    srcBase: "/images/guides/teacher-guidance",
  },
  {
    id: "standing-quiet",
    title: "Elias Vance",
    subtitle: "Taoist flow & stillness",
    srcBase: "/images/topics/stillness",
  },
  {
    id: "fireside-talks",
    title: "June Solis",
    subtitle: "Pranayama & evening ease",
    srcBase: "/images/topics/talks",
  },
] as const;

const SANDBOX_TOPICS = [
  {
    id: "taoist-flow",
    title: "Taoist Flow",
    description: "Fluid cultivation & effortless ease",
    srcBase: "/images/topics/taoist",
  },
  {
    id: "indian-breath",
    title: "Indian Breath & Prana",
    description: "Nasal rhythm & restorative pranayama",
    srcBase: "/images/topics/prana",
  },
  {
    id: "contemplative-talks",
    title: "Contemplative Talks",
    description: "Quiet reflections on presence & daily ease",
    srcBase: "/images/topics/talks",
  },
  {
    id: "mindful-movement",
    title: "Mindful Movement",
    description: "Grounded mobility at your own pace",
    srcBase: "/images/topics/movement",
  },
  {
    id: "evening-unwinding",
    title: "Evening Unwinding",
    description: "Slow floor sequences for restful sleep",
    srcBase: "/images/topics/evening",
  },
  {
    id: "standing-stillness",
    title: "Standing Stillness",
    description: "Rooted posture & calm awareness",
    srcBase: "/images/topics/stillness",
  },
] as const;

export const Route = createFileRoute("/preview")({
  component: ComponentPreviewPage,
});

function ComponentPreviewPage() {
  const [statusMessage, setStatusMessage] = useState("Ready");
  const [shakeAttempts, setShakeAttempts] = useState(0);
  const [holdStatus, setHoldStatus] = useState("Hold 1.4s to remove video");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("taoist-flow");
  const [selectedTeacher, setSelectedTeacher] = useState<string>("teacher-guidance");
  const [selectedPlanLabel, setSelectedPlanLabel] = useState<string>("spirit (monthly)");
  const [cardGlowMode, setCardGlowMode] = useState<CardGlowMode>("proximity");
  const [topicLayout, setTopicLayout] = useState<TopicCardVariant>("crest");
  const [skyVariant, setSkyVariant] = useState<NightSkyVariant>("celestial");
  const [player, setPlayer] = useAtom(playerStateAtom);
  const setAuthDialog = useAtomSet(authDialogAtom);
  const [previewEmail, setPreviewEmail] = useState("alexander@moonwell.app");
  const transitionTo = usePageTransitionNavigate();

  const simulateAsyncAction = async () => {
    setStatusMessage("Saving practice note...");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setStatusMessage("Saved just now");
  };

  const triggerValidationShake = () => {
    setShakeAttempts((n) => n + 1);
    setStatusMessage("Check required fields before continuing");
  };

  const confirmDelete = () => {
    setHoldStatus("Video removed from library");
    setStatusMessage("Held to confirm removal");
  };

  return (
    <PageFade className="flex flex-col gap-16">
      <section className="flex max-w-2xl flex-col gap-6 pt-4">
        <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-6xl">
          Move like water,{" "}
          <span className="block italic text-[#f6e3b0]">
            rest in stillness.
          </span>
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
          Rounded{" "}
          <code className="text-xs text-foreground">Plus Jakarta Sans</code>{" "}
          runs globally by default; editorial headings opt in with{" "}
          <code className="text-xs text-foreground">font-serif</code>{" "}
          (Feelingfield’s{" "}
          <code className="text-xs text-foreground">Young Serif</code> +{" "}
          <code className="text-xs text-foreground">Literata</code> italic).
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Button variant="flare" size="lg">
            Begin a free practice
            <Button.Icon preset="fly-cycle">
              <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.75} />
            </Button.Icon>
          </Button>

          <Button variant="outline" size="lg">
            <Button.Icon preset="lift">
              <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
            </Button.Icon>
            Watch intro
          </Button>

          <Button variant="ghost" size="lg">
            <Button.Icon preset="slide-right">
              <HugeiconsIcon icon={PlayIcon} strokeWidth={1.75} />
            </Button.Icon>
            Quick preview
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Button Primitive Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Built on{" "}
              <code className="text-foreground">@ui-sdk/react/button</code> +{" "}
              <code className="text-foreground">motion/react</code> in{" "}
              <code className="text-foreground">
                features/shared/components/button.tsx
              </code>
              .
            </p>
          </div>
          <span className="text-xs text-muted-foreground">{statusMessage}</span>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            Variants (180&deg; Mirrored Border Flare, Surface Sheen &amp; Gold
            Primary)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button>Primary gold</Button>
            <Button variant="flare">
              Border flare
              <Button.Icon preset="slide-right">
                <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="sheen">
              Surface sheen
              <Button.Icon preset="slide-right">
                <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="outline">
              <Button.Icon preset="lift">
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
              </Button.Icon>
              Outline
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="success">Success</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            Sizes, Icons &amp; UI SDK Pending State
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xs" variant="outline">
              Size xs
            </Button>
            <Button size="sm" variant="outline">
              Size sm
            </Button>
            <Button size="default" variant="outline">
              Default
            </Button>
            <Button size="lg" variant="outline">
              Size lg
            </Button>
            <Button size="icon" variant="outline" aria-label="Launch practice">
              <Button.Icon preset="fly-cycle">
                <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button size="icon" variant="flare" aria-label="Celestial spark">
              <Button.Icon preset="lift">
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="outline">
              <Button.Icon preset="slide-right">
                <HugeiconsIcon icon={Login01Icon} strokeWidth={1.75} />
              </Button.Icon>
              Login slide
            </Button>
            <Button variant="sheen">
              Fly-out &amp; return
              <Button.Icon preset="fly-out">
                <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="success">
              <Button.Icon preset="lift">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  strokeWidth={1.75}
                />
              </Button.Icon>
              Success tint
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            Presets vs Custom Motion &amp; State-Reactive Icons (
            <code className="text-foreground">Button.Icon</code>)
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="flare">
              Diagonal fly-cycle
              <Button.Icon preset="fly-cycle">
                <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="outline">
              Custom spring hover
              <Button.Icon
                hover={{ rotate: 45, scale: 1.18 }}
                transition={{ type: "spring", stiffness: 360, damping: 18 }}
              >
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
            <Button variant="flare">
              <Button.Icon
                animate={{ y: [0, -2, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.2,
                  ease: "easeInOut",
                }}
              >
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
              </Button.Icon>
              Constant float
            </Button>
            <Button variant="flare">
              State function
              <Button.Icon
                animate={({ isHovered, isPressed }) =>
                  isPressed
                    ? { x: 6, scale: 0.9 }
                    : isHovered
                      ? { x: 4 }
                      : { x: 0 }
                }
              >
                <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} />
              </Button.Icon>
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            Compound Interactive Behaviors (
            <code className="text-foreground">Button.When</code>,{" "}
            <code className="text-foreground">Button.Shake</code>,{" "}
            <code className="text-foreground">Button.Hold</code>)
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="success"
              pendingAnnouncement="Saving practice"
              onClick={simulateAsyncAction}
            >
              <Button.When status="idle">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  strokeWidth={1.75}
                />
                Async wait &rarr; success
              </Button.When>
              <Button.When status="pending">
                <HugeiconsIcon
                  icon={Loading03Icon}
                  strokeWidth={1.75}
                  className="animate-spin"
                />
                Saving...
              </Button.When>
              <Button.When status="success">
                <Button.Icon
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 20 }}
                >
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    strokeWidth={1.75}
                  />
                </Button.Icon>
                Saved!
              </Button.When>
            </Button>

            <Button variant="outline" onClick={triggerValidationShake}>
              <Button.Shake when={shakeAttempts} intensity="medium" />
              <Button.Icon
                animate={
                  shakeAttempts > 0 ? { rotate: [0, -10, 10, 0] } : undefined
                }
              >
                <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={1.75} />
              </Button.Icon>
              Validation shake {shakeAttempts > 0 ? `(${shakeAttempts})` : ""}
            </Button>

            <Button variant="destructive">
              <Button.Hold duration={1400} onConfirm={confirmDelete} />
              <Button.When status={["idle", "pending", "error"]}>
                <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.75} />
                {holdStatus}
              </Button.When>
              <Button.When status="success">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  strokeWidth={1.75}
                />
                Deleted
              </Button.When>
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl text-foreground">
            Divider Sandbox
          </h2>
          <p className="text-xs text-muted-foreground">
            Responsive tapered dividers supporting centered/left/right stars or
            custom compound{" "}
            <code className="text-foreground">Divider.Text</code> slots.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Centered Star (default)
            </p>
            <Divider />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Single · Smaller Star (left &amp; right)
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Divider variant="single" align="left" />
              <Divider variant="single" align="right" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Compound Text (centered serif heading, left label, right quiet
              note)
            </p>
            <div className="flex flex-col gap-4">
              <Divider>
                <Divider.Text className="font-serif text-lg text-[#f6e3b0]">
                  Popular Topics
                </Divider.Text>
              </Divider>
              <Divider align="left">
                <Divider.Text className="text-xs font-medium tracking-[0.16em] text-(--brass-bright) uppercase">
                  Chapter I · Stillness
                </Divider.Text>
              </Divider>
              <Divider align="right">
                <Divider.Text className="font-serif text-xs italic text-muted-foreground">
                  4 evening practices
                </Divider.Text>
              </Divider>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Container-Responsive &amp; Vertical (`direction="vertical"`)
            </p>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-stretch">
              <div className="flex w-44 flex-col justify-center gap-2 rounded-xl border border-border/60 p-3">
                <span className="text-[11px] text-muted-foreground">
                  Narrow `w-44` container
                </span>
                <Divider />
              </div>

              <div className="flex h-36 items-center gap-8 rounded-xl border border-border/60 px-6 py-3">
                <Divider direction="vertical" />
                <Divider direction="vertical" variant="single" />
                <Divider direction="vertical">
                  <Divider.Text className="text-[11px] tracking-widest text-(--brass-bright) uppercase">
                    or
                  </Divider.Text>
                </Divider>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Search Primitive Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Built on{" "}
              <code className="text-foreground">@ui-sdk/react/input</code> +{" "}
              <code className="text-foreground">@ui-sdk/react/button</code> with
              always-open, collapsible left/right, and liquid Gooey modes.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            {searchQuery
              ? `Query: “${searchQuery}”`
              : "Try typing or pressing Escape"}
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Always Open &amp; Collapsible Inside Icon (expands right / expands
              left)
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <Search
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  placeholder="Always open search..."
                />
                <Search
                  collapsible
                  expandDirection="right"
                  placeholder="Expands right..."
                />
              </div>
              <Search
                collapsible
                expandDirection="left"
                placeholder="Expands left..."
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Outside Icon · Liquid Gooey Morph (spawns right / spawns left)
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Search
                collapsible
                variant="gooey"
                iconPlacement="outside"
                expandDirection="right"
                placeholder="Gooey spawns right..."
              />
              <Search
                collapsible
                variant="gooey"
                iconPlacement="outside"
                expandDirection="left"
                placeholder="Gooey spawns left..."
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Custom Compound Composition (
              <code className="text-foreground">Search.Trigger</code>,{" "}
              <code className="text-foreground">Search.Field</code>, custom
              slot)
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Search collapsible variant="gooey" expandDirection="right">
                <Search.Trigger aria-label="Toggle mindful search">
                  <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
                </Search.Trigger>
                <Search.Field>
                  <Search.Input placeholder="Filter by intention..." />
                  <Search.Clear />
                  <kbd className="rounded border border-border/80 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    Esc
                  </kbd>
                </Search.Field>
              </Search>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Topic Card &amp; Crest Frame Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Compound <code className="text-foreground">Card</code> +{" "}
              <code className="text-foreground">TopicCard</code> with shared{" "}
              <code className="text-foreground">&lt;picture&gt;</code> crest
              frame overlay, whole-card click target, and switchable glow modes.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Selected: <strong className="font-medium text-[#f6e3b0]">{selectedTopic}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-muted-foreground">Card glow:</span>
            {(
              [
                { id: "proximity", label: "Shared proximity glow" },
                { id: "flare", label: "Hover border flare" },
                { id: "hover-loop", label: "Hover border loop" },
              ] as const
            ).map((mode) => (
              <Button
                key={mode.id}
                size="xs"
                variant={cardGlowMode === mode.id ? "outline" : "ghost"}
                onClick={() => setCardGlowMode(mode.id)}
              >
                {mode.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-muted-foreground">Card layout:</span>
            {(
              [
                { id: "crest", label: "Botanical crest" },
                { id: "fade", label: "Background fade" },
              ] as const
            ).map((variantOption) => (
              <Button
                key={variantOption.id}
                size="xs"
                variant={topicLayout === variantOption.id ? "outline" : "ghost"}
                onClick={() => setTopicLayout(variantOption.id)}
              >
                {variantOption.label}
              </Button>
            ))}
          </div>
        </div>

        <Card.Group className="grid gap-4 md:grid-cols-2">
          {SANDBOX_TOPICS.map((topic) => (
            <TopicCard key={topic.id} glow={cardGlowMode} layout={topicLayout}>
              <TopicCard.Crest srcBase={topic.srcBase} alt={topic.title} />
              <TopicCard.Body>
                <TopicCard.Title>{topic.title}</TopicCard.Title>
                <TopicCard.Description>{topic.description}</TopicCard.Description>
              </TopicCard.Body>
              <TopicCard.Action
                aria-label={`Open ${topic.title}`}
                onClick={() => {
                  setSelectedTopic(topic.id);
                  setStatusMessage(`Opened ${topic.title}`);
                }}
              />
            </TopicCard>
          ))}
        </Card.Group>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Botanical Teacher Card Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Compound <code className="text-foreground">Card</code> +{" "}
              <code className="text-foreground">TeacherCard</code> with reusable{" "}
              <code className="text-foreground">ArchFrame</code> doorway overlay and shared card glow modes.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Selected: <strong className="font-medium text-[#f6e3b0]">{selectedTeacher}</strong>
          </span>
        </div>

        <Card.Group className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SANDBOX_TEACHERS.map((teacher) => (
            <TeacherCard key={teacher.id} glow={cardGlowMode}>
              <TeacherCard.Arch srcBase={teacher.srcBase} alt={teacher.title} />
              <TeacherCard.Body>
                <TeacherCard.Title>{teacher.title}</TeacherCard.Title>
                <TeacherCard.Subtitle>{teacher.subtitle}</TeacherCard.Subtitle>
              </TeacherCard.Body>
              <TeacherCard.Action
                aria-label={`Explore ${teacher.title}`}
                onClick={() => {
                  setSelectedTeacher(teacher.id);
                  setStatusMessage(`Selected guide: ${teacher.title}`);
                }}
              >
                Meet guide
              </TeacherCard.Action>
            </TeacherCard>
          ))}
        </Card.Group>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Badge, Tabs &amp; NightSky Variants Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Theme <code className="text-foreground">Badge</code> pills, UI SDK{" "}
              <code className="text-foreground">Tabs</code> indicator switchers, and scoped{" "}
              <code className="text-foreground">NightSky</code> backdrops.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Sky: <strong className="font-medium text-[#f6e3b0]">{skyVariant}</strong>
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-[rgba(14,12,36,0.55)] p-5">
            <p className="text-xs font-medium text-muted-foreground">Badge variants</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="default">Recommended</Badge>
              <Badge variant="outline">7-day trial</Badge>
              <Badge variant="amethyst">Soul circle</Badge>
              <Badge variant="secondary">30-day promise</Badge>
              <Badge variant="ghost">Quiet tag</Badge>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-[rgba(14,12,36,0.55)] p-5">
            <p className="text-xs font-medium text-muted-foreground">Tabs underline variant</p>
            <Tabs defaultValue="library" variant="underline">
              <Tabs.List aria-label="Sanctuary areas">
                <Tabs.Tab value="library">Practices</Tabs.Tab>
                <Tabs.Tab value="audio">Audio</Tabs.Tab>
                <Tabs.Tab value="reflections">Reflections</Tabs.Tab>
                <Tabs.Indicator />
              </Tabs.List>
            </Tabs>
          </div>
        </div>

        <div className="relative isolate flex min-h-48 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-(--bg-deep) p-6">
          <NightSky variant={skyVariant} contained showMeteors={false} />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-foreground">
              NightSky <code className="text-[#f6e3b0]">contained</code> backdrop preview
            </span>
            <Tabs
              value={skyVariant}
              onValueChange={(next) => {
                if (next) setSkyVariant(next);
              }}
            >
              <Tabs.List aria-label="Night sky preset">
                <Tabs.Tab value="default">Default</Tabs.Tab>
                <Tabs.Tab value="constellations">Constellations</Tabs.Tab>
                <Tabs.Tab value="orbital">Orbital</Tabs.Tab>
                <Tabs.Tab value="celestial">Celestial</Tabs.Tab>
                <Tabs.Indicator />
              </Tabs.List>
            </Tabs>
          </div>
          <p className="relative z-10 text-xs text-muted-foreground">
            Delicate orbital geometry layers beneath cards without competing for attention.
          </p>
        </div>
      </section>

      <section className="relative isolate flex flex-col gap-7 overflow-hidden rounded-3xl border border-border bg-[rgba(12,10,32,0.74)] p-6 backdrop-blur-xl sm:p-10">
        <NightSky variant="orbital" contained showMeteors={false} />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Membership Section Sandbox</span>
          <span>
            Selected: <strong className="font-medium text-[#f6e3b0]">{selectedPlanLabel}</strong>
          </span>
        </div>

        <MembershipSection
          className="relative z-10"
          onSelectPlan={(planId, billing) => {
            setSelectedPlanLabel(`${planId} (${billing})`);
            setStatusMessage(`Selected ${planId} plan (${billing})`);
          }}
        />
      </section>

      <section className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Docked Picture-in-Picture Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Shared <code className="text-foreground">motion/react</code>{" "}
              <code className="text-foreground">layoutId</code> player anchored
              bottom-right with interactive{" "}
              <code className="text-foreground">@ui-sdk/react/slider</code>{" "}
              scrubber and smooth flight to{" "}
              <code className="text-foreground">/videos/$videoId</code>.
            </p>
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            {player.isOpen ? "Docked" : "Closed"} ·{" "}
            <strong className="font-medium text-[#f6e3b0]">
              {player.activeVideo.title}
            </strong>{" "}
            ({formatTimecode(player.currentTime)} /{" "}
            {formatTimecode(player.activeVideo.duration)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            variant="default"
            onClick={() =>
              setPlayer((prev) =>
                prev.isOpen
                  ? togglePlay(prev)
                  : openVideo(prev, prev.activeVideo, { autoplay: true }),
              )
            }
          >
            <HugeiconsIcon
              icon={player.isOpen && player.isPlaying ? PauseIcon : PlayIcon}
              strokeWidth={1.75}
            />
            {player.isOpen
              ? player.isPlaying
                ? "Pause practice"
                : "Play in PiP"
              : "Open docked PiP"}
          </Button>

          {!player.isOpen ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPlayer((prev) => openVideo(prev, prev.activeVideo))}
            >
              <HugeiconsIcon icon={PictureInPictureOnIcon} strokeWidth={1.75} />
              Restore mini-player
            </Button>
          ) : null}

          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              void transitionTo({
                to: "/videos/$videoId",
                params: { videoId: player.activeVideo.id },
              })
            }
          >
            <HugeiconsIcon icon={ArrowExpand01Icon} strokeWidth={1.75} />
            Open detail page
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-muted-foreground">
            Switch practice:
          </span>
          {PRACTICE_VIDEOS.map((item) => (
            <Button
              key={item.id}
              size="xs"
              variant={player.activeVideo.id === item.id ? "outline" : "ghost"}
              onClick={() =>
                setPlayer((prev) => openVideo(prev, item, { autoplay: true }))
              }
            >
              {item.title}
            </Button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">
              Auth &amp; Overlay Primitives Sandbox
            </h2>
            <p className="text-xs text-muted-foreground">
              Themed <code className="text-foreground">Dialog</code>,{" "}
              <code className="text-foreground">Field</code> +{" "}
              <code className="text-foreground">Input</code>,{" "}
              <code className="text-foreground">Avatar</code>, and{" "}
              <code className="text-foreground">DropdownMenu</code> built on{" "}
              <code className="text-foreground">@ui-sdk/react</code>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              variant="default"
              onClick={() =>
                setAuthDialog(
                  openAuthDialog(
                    "signin",
                    "Previewing the Moonwell sign-in experience.",
                  ),
                )
              }
            >
              Open Auth Dialog
            </Button>

            <Dialog>
              <Dialog.Trigger render={<Button size="sm" variant="outline" />}>
                Open Simple Dialog
              </Dialog.Trigger>
              <Dialog.Content size="sm" variant="default">
                <Dialog.Header>
                  <Dialog.Title>Sanctuary Preferences</Dialog.Title>
                  <Dialog.Description>
                    Adjust evening soundscape and reminder cadence.
                  </Dialog.Description>
                </Dialog.Header>
                <Field name="preview-note">
                  <Field.Label>Intention</Field.Label>
                  <Input
                    variant="subtle"
                    defaultValue="Ten quiet minutes before sleep"
                  />
                </Field>
                <Dialog.Footer>
                  <Dialog.Close render={<Button size="sm" variant="outline" />}>
                    Close
                  </Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-[rgba(14,12,36,0.55)] p-5">
            <p className="text-xs font-medium text-muted-foreground">
              Field + Input (valid &amp; invalid states)
            </p>
            <Field.Group>
              <Field name="preview-valid-email">
                <Field.Label>Valid field</Field.Label>
                <Input
                  type="email"
                  value={previewEmail}
                  onValueChange={setPreviewEmail}
                />
                <Field.Description>
                  Validated directly against shared domain schemas.
                </Field.Description>
              </Field>

              <Field name="preview-invalid-password" invalid>
                <Field.Label>Invalid field</Field.Label>
                <Input
                  type="password"
                  defaultValue="short"
                  aria-label="Invalid password example"
                />
                <Field.Error match>
                  Password must be at least 8 characters long
                </Field.Error>
              </Field>
            </Field.Group>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border/80 bg-[rgba(14,12,36,0.55)] p-5">
            <div className="flex flex-col gap-3">
              <p className="text-xs font-medium text-muted-foreground">
                Avatar variants &amp; sizes
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Avatar variant="brass" size="xs">
                  <Avatar.Fallback>AL</Avatar.Fallback>
                </Avatar>
                <Avatar variant="brass" size="sm">
                  <Avatar.Fallback>GU</Avatar.Fallback>
                </Avatar>
                <Avatar variant="brass" size="default">
                  <Avatar.Image
                    src="/images/guides/alexander.jpg"
                    alt="Alexander"
                  />
                  <Avatar.Fallback>AL</Avatar.Fallback>
                </Avatar>
                <Avatar variant="default" size="lg">
                  <Avatar.Image src="/images/guides/gustavo.jpg" alt="Gustavo" />
                  <Avatar.Fallback>GU</Avatar.Fallback>
                </Avatar>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-xs font-medium text-muted-foreground">
                Account DropdownMenu preview
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <DropdownMenu>
                  <DropdownMenu.Trigger
                    render={
                      <Button variant="outline" size="sm" className="gap-2 pr-2.5 pl-1.5" />
                    }
                  >
                    <Avatar variant="brass" size="xs">
                      <Avatar.Fallback>GU</Avatar.Fallback>
                    </Avatar>
                    <span>Gustavo</span>
                    <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.75} />
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content align="start">
                    <DropdownMenu.Group>
                      <div className="flex flex-col gap-1.5 px-3 py-2">
                        <span className="text-sm font-medium text-foreground">
                          Gustavo
                        </span>
                        <Badge variant="default" size="xs">
                          Soul Member
                        </Badge>
                      </div>
                    </DropdownMenu.Group>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item onSelect={() => setStatusMessage("Opened Sanctuary")}>
                      <HugeiconsIcon icon={Compass01Icon} strokeWidth={1.75} />
                      Sanctuary
                    </DropdownMenu.Item>
                    <DropdownMenu.Item onSelect={() => setStatusMessage("Opened Membership")}>
                      <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
                      Membership
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item
                      variant="destructive"
                      onSelect={() => setStatusMessage("Signed out preview")}
                    >
                      <HugeiconsIcon icon={Logout01Icon} strokeWidth={1.75} />
                      Sign out
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageFade>
  );
}
