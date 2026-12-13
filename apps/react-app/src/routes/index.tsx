import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight02Icon, Loading03Icon, PlayIcon, SparklesIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/features/shared/components/button"
import { Divider } from "@/features/shared/components/divider"

export const Route = createFileRoute("/")({
  component: FoundationSandbox,
})

function FoundationSandbox() {
  const [statusMessage, setStatusMessage] = useState("Ready")

  const simulateAsyncAction = async () => {
    setStatusMessage("Saving practice note...")
    await new Promise((resolve) => setTimeout(resolve, 900))
    setStatusMessage("Saved just now")
  }

  return (
    <div className="flex flex-col gap-16">
      <section className="flex max-w-2xl flex-col gap-6 pt-4">
        <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-6xl">
          Move like water,{" "}
          <span className="block italic text-[#f6e3b0]">rest in stillness.</span>
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
          Rounded <code className="text-xs text-foreground">Plus Jakarta Sans</code> runs globally by
          default; editorial headings opt in with <code className="text-xs text-foreground">font-serif</code>{" "}
          (Feelingfield’s <code className="text-xs text-foreground">Young Serif</code> +{" "}
          <code className="text-xs text-foreground">Literata</code> italic).
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Button variant="amber-glass" size="lg">
            Begin a free practice
            <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} data-icon="inline-end" />
          </Button>

          <Button variant="outline" size="lg">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} data-icon="inline-start" />
            Watch intro
          </Button>

          <Button variant="ghost" size="lg">
            <HugeiconsIcon icon={PlayIcon} strokeWidth={1.75} data-icon="inline-start" />
            Quick preview
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl text-foreground">Button Primitive Sandbox</h2>
            <p className="text-xs text-muted-foreground">
              Built on <code className="text-foreground">@ui-sdk/react/button</code> +{" "}
              <code className="text-foreground">motion/react</code> in{" "}
              <code className="text-foreground">features/shared/components/button.tsx</code>.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">{statusMessage}</span>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            Variants (Mirrored Border Flare vs Sweep Copy &amp; Deckled Parchment)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="amber-glass">
              Amber glass (mirrored rim)
              <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} data-icon="inline-end" />
            </Button>
            <Button variant="amber-sweep">
              Amber sweep (copy)
              <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.75} data-icon="inline-end" />
            </Button>
            <Button variant="parchment">Feelingfield parchment</Button>
            <Button variant="outline">
              <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} data-icon="inline-start" />
              Lantern outline
            </Button>
            <Button variant="brass">Warm brass pill</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="destructive">Destructive</Button>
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
            <Button size="icon" variant="outline" aria-label="Celestial spark">
              <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.75} />
            </Button>
            <Button
              variant="brass"
              pendingAnnouncement="Saving practice"
              onClick={simulateAsyncAction}
            >
              <HugeiconsIcon
                icon={Loading03Icon}
                strokeWidth={1.75}
                data-show="pending"
                className="animate-spin"
              />
              <span data-show="idle">Test async pending</span>
              <span data-show="pending">Saving...</span>
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-7 rounded-3xl border border-border bg-card p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl text-foreground">Divider Sandbox</h2>
          <p className="text-xs text-muted-foreground">
            Responsive tapered dividers supporting centered/left/right stars or custom compound{" "}
            <code className="text-foreground">Divider.Text</code> slots.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">Centered Star (default)</p>
            <Divider />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">Single · Smaller Star (left &amp; right)</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Divider variant="single" align="left" />
              <Divider variant="single" align="right" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Compound Text (centered serif heading, left label, right quiet note)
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
                <span className="text-[11px] text-muted-foreground">Narrow `w-44` container</span>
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
    </div>
  )
}
