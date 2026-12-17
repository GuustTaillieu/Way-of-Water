import { GuideCard } from "@/features/guides/components/guide-card"
import { Card } from "@/features/shared/components/card"
import { SectionHeader } from "@/features/shared/components/section-header"
import { SANCTUARY_GUIDES } from "@/features/welcome/data/welcome-content"

export function GuidesSection() {
  return (
    <section
      id="meet-the-guides"
      aria-labelledby="meet-the-guides-heading"
      className="flex flex-col gap-10 scroll-mt-24"
    >
      <SectionHeader align="center">
        <SectionHeader.Eyebrow>Your guides</SectionHeader.Eyebrow>
        <SectionHeader.Title id="meet-the-guides-heading">
          Meet Alexander &amp; Gustavo
        </SectionHeader.Title>
        <SectionHeader.Description>
          Two friends sharing living practices from the Wudang mountains to
          everyday life.
        </SectionHeader.Description>
        <SectionHeader.Rule />
      </SectionHeader>

      <Card.Group className="grid w-full gap-6 md:grid-cols-2 lg:gap-8">
        {SANCTUARY_GUIDES.map((guide) => (
          <GuideCard key={guide.id} glow="proximity" variant="luxe">
            <Card.Filigree tone="brass" className="z-10" />

            <GuideCard.Media
              frame="notched"
              srcBase={guide.srcBase}
              alt={guide.name}
            />

            <GuideCard.Divider />

            <GuideCard.Content className="gap-3.5 pt-4 pb-8">
              <GuideCard.Name>{guide.name}</GuideCard.Name>
              <GuideCard.Quote>“{guide.quote}”</GuideCard.Quote>
              <GuideCard.Bio>{guide.summary}</GuideCard.Bio>
            </GuideCard.Content>
          </GuideCard>
        ))}
      </Card.Group>
    </section>
  )
}
