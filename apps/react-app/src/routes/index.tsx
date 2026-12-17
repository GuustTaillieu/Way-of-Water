import { createFileRoute } from "@tanstack/react-router"
import { PageFade } from "@/features/shared/lib/page-transition"
import { GuidesSection } from "@/features/welcome/components/guides-section"
import { PopularTopicsSection } from "@/features/welcome/components/popular-topics-section"
import { WelcomeHero } from "@/features/welcome/components/welcome-hero"
import { WelcomeMembershipSection } from "@/features/welcome/components/welcome-membership-section"

export const Route = createFileRoute("/")({
  component: WelcomePage,
})

function WelcomePage() {
  return (
    <PageFade className="flex flex-col gap-32 sm:gap-40 lg:gap-44">
      <WelcomeHero />
      <GuidesSection />
      <PopularTopicsSection />
      <WelcomeMembershipSection />
    </PageFade>
  )
}
