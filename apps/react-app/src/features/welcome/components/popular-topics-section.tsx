import { useAtomSet } from "@effect/atom-react"
import {
  getPracticeVideo,
  openVideo,
  playerStateAtom,
} from "@/features/player/atoms/player"
import { Card } from "@/features/shared/components/card"
import { SectionHeader } from "@/features/shared/components/section-header"
import { usePageTransitionNavigate } from "@/features/shared/lib/page-transition"
import { TopicCard } from "@/features/topics/components/topic-card"
import { POPULAR_TOPICS } from "@/features/welcome/data/welcome-content"

export function PopularTopicsSection() {
  const setPlayer = useAtomSet(playerStateAtom)
  const transitionTo = usePageTransitionNavigate()

  const openTopicPractice = (videoId: string) => {
    const video = getPracticeVideo(videoId)
    setPlayer((prev) => openVideo(prev, video, { autoplay: true }))
    void transitionTo({
      to: "/videos/$videoId",
      params: { videoId: video.id },
    })
  }

  return (
    <section
      id="popular-topics"
      aria-labelledby="popular-topics-heading"
      className="flex flex-col gap-10 scroll-mt-24"
    >
      <SectionHeader align="center">
        <SectionHeader.Eyebrow>Popular paths</SectionHeader.Eyebrow>
        <SectionHeader.Title id="popular-topics-heading">
          Begin with what feels needed
        </SectionHeader.Title>
        <SectionHeader.Description>
          Choose by movement, breath, or quiet contemplation.
        </SectionHeader.Description>
        <SectionHeader.Rule />
      </SectionHeader>

      <Card.Group className="grid gap-4 md:grid-cols-2">
        {POPULAR_TOPICS.map((topic) => (
          <TopicCard key={topic.id} glow="flare" layout="fade">
            <TopicCard.Crest srcBase={topic.srcBase} alt={topic.title} />
            <TopicCard.Body>
              <TopicCard.Title>{topic.title}</TopicCard.Title>
              <TopicCard.Description>{topic.description}</TopicCard.Description>
              <span className="pt-1 text-xs text-(--brass-bright)/80">
                {topic.practiceSummary}
              </span>
            </TopicCard.Body>
            <TopicCard.Action
              aria-label={`Begin ${topic.title}`}
              onClick={() => openTopicPractice(topic.featuredVideoId)}
            />
          </TopicCard>
        ))}
      </Card.Group>
    </section>
  )
}
