export type WelcomeTopicItem = {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly practiceSummary: string
  readonly srcBase: string
  readonly featuredVideoId: string
}

export type SanctuaryGuide = {
  readonly id: "alexander" | "gustavo"
  readonly name: string
  readonly quote: string
  readonly summary: string
  readonly srcBase: string
}

export const POPULAR_TOPICS: readonly WelcomeTopicItem[] = [
  {
    id: "taoist-flow",
    title: "Taoist Flow",
    description: "Fluid spinal spirals & effortless ease",
    practiceSummary: "8 practices",
    srcBase: "/images/topics/taoist",
    featuredVideoId: "taoist-water-flow",
  },
  {
    id: "indian-breath",
    title: "Indian Breath & Prana",
    description: "Nasal rhythm & restorative pranayama",
    practiceSummary: "12 practices",
    srcBase: "/images/topics/prana",
    featuredVideoId: "morning-dew-stillness",
  },
  {
    id: "contemplative-talks",
    title: "Contemplative Talks",
    description: "Quiet reflections on presence & daily ease",
    practiceSummary: "18 sessions",
    srcBase: "/images/topics/talks",
    featuredVideoId: "welcome-to-moonwell",
  },
  {
    id: "evening-unwinding",
    title: "Evening Unwinding",
    description: "Slow floor sequences for restful sleep",
    practiceSummary: "9 practices",
    srcBase: "/images/topics/evening",
    featuredVideoId: "evening-spine-unwinding",
  },
] as const

export const SANCTUARY_GUIDES: readonly SanctuaryGuide[] = [
  {
    id: "alexander",
    name: "Alexander",
    quote:
      "Not a master on a pedestal, just a lifelong student sharing what brings the body back to ease.",
    summary:
      "After more than a decade exploring meditation, breathwork, and years of training in China's Wudang Mountains with Master Gu, Alexander founded Voie Originelle to share Tai Chi and Qi Gong as grounded, joyful ways to feel present.",
    srcBase: "/images/guides/alexander",
  },
  {
    id: "gustavo",
    name: "Gustavo",
    quote:
      "Finding inner balance and peaceful living in a busy western world starts with letting the body finally soften.",
    summary:
      "Coming from the world of IT, Gustavo traveled to China's Wudang Mountains to see another way of living. Practicing with Master Gu helped release years of held tension and opened a calmer, freer daily rhythm he now shares through Moonwell.",
    srcBase: "/images/guides/gustavo",
  },
] as const
