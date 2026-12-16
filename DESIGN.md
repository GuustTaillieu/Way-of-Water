# Sanctuary Design System (`DESIGN.md`)

> Living specification for the frontend visual language, UX architecture, and Tailwind CSS v4 / shadcn (`@ui-sdk/react`) component system in `apps/react-app`.
> Canonical visual reference renders are archived under `docs/design-references/` (`welcome-home.jpg`, `topics-directory.jpg`, `watch-room.jpg`, `elements-sheet.jpg`, `membership-cards-corner-stars.jpg`, `membership-celestial-glass.jpg`, `membership-30day-seals.jpg`).

## 1. Brand & Core Philosophy

- **Working Name Candidates:** **Moonwell** (`Moonwell ✦`) · alternates **Starwell** / **Nightbloom**.
- **Emotional Goal:** Trustworthy, calm, magical, and unforced—like someone inviting you into a lantern-lit evening sanctuary rather than extracting engagement or assigning chores.
- **Strict Exclusions:**
  - No checklists, todo UI, habit streaks, or completion percentages.
  - No view counts, upload timestamps, upvotes/likes, red subscribe buttons, or "Recommended / Up Next" click-away traps next to an active video.
  - No heavy dashboard boxes where airy whitespace and open night sky can carry the layout.

---

## 2. Two-Mode & Two-Experience Architecture

### Logged-Out Welcome (`/`)
- Introduces the sanctuary calmly with a poetic headline (`Move like water, rest in stillness.` — **no orange uppercase eyebrow above it**), short human subtitle, primary glowing CTA + concise secondary action (`▶ Watch intro` with outline/ghost variants), and a prominent intro video card (`Welcome to Moonwell · 2 min` banner inside bottom edge; omit `"Free"` badge since welcome context makes it obvious).
- Showcases **Popular Topics** (a curated subset, not the entire catalog) followed by a personal **"Meet the Guides"** section introducing the teachers with Feelingfield-style botanical portraits, with generous vertical spacing between every section.

### In-App Sanctuary (`/topics`, `/topics/:slug`, `/watch/:slug`)
- **No welcome hero pitch inside the app:** opens directly into clean navigation, calm browsing, or playback.
- **Sub-Page Utility Bar:**
  - `← Back` / `← All topics` / `← Taoist Flow` aligned cleanly on the **far left**.
  - Discreet circular **Search trigger (`🔍`)** (subtle low-opacity resting fill so it doesn't compete for attention) on browse/directory views (`/topics`, `/topics/:slug`), positioned either right-aligned or beside filter pills, expanding smoothly on click into the focused frosted search bar + results. **Omit the search button on the Watch Room (`/watch/:slug`)** to keep focus strictly on the active practice.

### Color Mode Roadmap
- **Phase 1 (Current Priority):** Build **Dark Mode** first with complete semantic OKLCH variables.
- **Phase 2 (Later):** Add **Light / Moonlight Cream Mode** cleanly on top of the same semantic CSS custom properties.

---

## 3. Navigation & Typography

### Global Navigation Bar
- **Surface:** Clean **transparent** backdrop over the starry canvas (no contour patterns inside the bar itself), separated by a whisper-thin `1px` bottom hairline.
- **Layout:** Brand wordmark (`Moonwell ✦`) on the **left** · centered quiet links (`Explore · Topics · Sanctuary`) with a **tiny, delicate `✦` star** underneath the active route (smaller than section-divider stars so it never competes) · translucent `Sign in` pill (logged out) or calm user avatar (logged in) on the **right**.

### Strict 2-Font System
Stick to **at most 2 font families** across the entire application, using weight and upright/italic contrast for hierarchy:
1. **Editorial Display / Headings / Chapter Titles:** Literary Serif (e.g., `Newsreader` or `Cormorant Garamond`), supporting both consistent upright titles (Watch Room / Cards) and subtle italic emphasis (`Move like water, *rest in stillness.*`, `Taoist *Flow*`).
2. **UI / Body / Metadata:** Clean Humanist Sans (`Plus Jakarta Sans`), used for subtitles, filter pills, nav links, durations, and quiet chapter timestamps.

---

## 4. OKLCH Palette & Atmospheric Canvas

```css
/* Starry Midnight Surface Tokens (Hue ~282 deep twilight indigo-plum) */
--bg-sanctuary:         oklch(0.13 0.045 282);         /* Deep starry cosmic night */
--bg-sanctuary-lift:    oklch(0.18 0.055 284);         /* Subtle twilight radial mist */
--surface-glass:        oklch(0.22 0.048 284 / 0.56);  /* Translucent plum card surface */
--surface-glass-hover:  oklch(0.25 0.052 284 / 0.68);
--border-hairline:      oklch(0.76 0.035 282 / 0.16);  /* Subtle cosmic hairline */

/* Text Hierarchy */
--fg-primary:           oklch(0.95 0.015 80);          /* Warm moonlight cream */
--fg-secondary:         oklch(0.76 0.032 282);         /* Muted lavender-mist */
--fg-whisper:           oklch(0.58 0.030 282);         /* Dim timestamps & hints */

/* Candlelight & Interactive Glows */
--accent-candle:        oklch(0.84 0.125 82);          /* Warm lantern gold (✦, scrub bar, icons) */
--glow-amber-flare:     oklch(0.76 0.135 65 / 0.45);   /* Cursor-tracking corner/border orange glare */
--cta-amber-glass:      oklch(0.75 0.115 72 / 0.20);   /* Tinted amber frosted button fill */
```

- **Background Layer:** Subtle pinpoint stars + faint Saltmere-style hairline topographic contour ripples sweeping gently along the lower horizon (`pointer-events: none`, kept low-contrast so content always leads). Avoid large distracting half-circles behind hero media.

---

## 5. Core Components & Layout Patterns

### Dividers (`<Divider />`)
Built in `apps/react-app/src/features/shared/components/divider.tsx` as a responsive Compound Pattern (`Divider.Line`, `Divider.Star`, `Divider.Text`) with tapered SVG needles (`direction="horizontal" | "vertical"`, `align="center" | "left" | "right"`):
- **`variant="centered"` (Default):** Responsive outward-tapering, fading lines around a centered `✦` star or compound `Divider.Text`.
- **`variant="single"` (`align="left" | "right"`):** Smaller `✦` star (or custom `Divider.Text`) paired with a single outward-tapering, fading line.

### CTA Buttons (`<Button />` on `@ui-sdk/react/button` + `cva` + `motion/react`)
Built directly in `apps/react-app/src/features/shared/components/button.tsx` using shadcn's `ui-sdk` base (`@ui-sdk/react/button`), `class-variance-authority`, and `data-icon="inline-start" / "inline-end"`:
- **`default` / `amber-glass`:** Smoked amber frosted pill with a dual-symmetrical, cursor-tracking border flare mirrored `180°` across the button center (no interior surface wash).
- **`amber-sweep`:** Preserved copy using the one-way left-to-right hover sweep glare.
- **`parchment`:** Feelingfield warm paper button with organic fractal-displaced deckled edges and serif ink typography.
- **`outline` / `ghost` / `brass` / `plain`:** Warm amber-tinted outline, borderless hover-lit ghost, solid brass pill, and unstyled layout-preserving `plain`.

### Topic Presentation (Home vs. `/topics`)
- **Home `"Popular Topics"` (`exp5`):** Curated subset (4 cards) of compact frosted-plum cards with the golden line-style icon placed **cleanly inside left** beside crisp serif title + practice count (`8 practices`), plus cursor-following orange-amber border glare and animated star motes on hover.
- **`/topics` Directory (`All Paths of Practice`, `exp6`):** Darker, quieter starry backdrop + 2-column horizontal sanctuary rows (scales cleanly by scrolling vertically if topics grow past 6–9—no cramped 4-column grids). Each row pairs a circular **botanical wreath-framed crest** (golden-lavender waves, lotus, crescent lantern, foliage, stars) with title, 1-line description, and right-aligned count + arrow (`8 practices →`).

### `"Meet the Guides"` Section (`/`)
- Introduces the creator and friends gently using warm Feelingfield-inspired **botanical portrait frames** (`exp5`, `exp8` `"Teacher Guidance"` card style: fine golden arched/circular hairline wrapped organically in flowers, leaves, and subtle stars).

### Video Cards (`Taoist Flow` Topic Grid, `exp3`)
- **Borderless 16:9 thumbnails** resting directly on the dark starry backdrop, illuminated by a subtle **cursor-tracking orange-amber border flare** on hover.
- **Bottom-left:** Subtle translucent circular **Play** icon (when accessible) or minimal **Lock** icon (when membership-gated). **Hovering a locked video reveals a gentle tooltip explaining why** (`"Included with Spirit Membership"`).
- **Bottom-right:** Clean duration (`14 min`).
- **Below Thumbnail:** Crisp serif title only—no `Free` / `Spirit` / `Soul` tag pills cluttering the grid.

### Watch Room (`/watch/:slug`, `exp7`)
- **Action Strip:** Clean `← Taoist Flow` back link left (no search button on this view).
- **Left Stage (~67%):** 16:9 luminous amber-rimmed video player with interactive glowing **chapter dots** embedded directly on the golden scrub bar; below sits consistent upright serif title + left-anchored small `✦` straight hairline divider + 2-line practice guidance + quiet topic pill.
- **Right Panel (~29%):** Frosted plum-glass panel strictly scoped to **this video** (zero recommendations), featuring a top `Chapters | Reflections` toggle:
  - **Chapters:** Literary Roman numerals (`i`, `ii`, `iii`, `iv`), **title-first hierarchy**, active chapter highlighted with small `✦` and soft amber-glass fill, tiny dimmed timestamps (`4:15`) tucked softly on the far right.
  - **Reflections:** Quiet practitioner discussion/practice notes anchored cleanly by chapter/timestamp (`4:15 · ...`) below a divider, paired with a low-pressure composer (`Leave a quiet reflection...`).

### Persistent Playback Controls
- **Audio Mode:** Slim translucent pill docked **bottom-left** or **bottom-center** (`Evening Spine Unwinding · 03:12`). **Prioritize readable title space** over audio visualizer clutter (either keep the pill wide enough for the full title + subtle visualizer or tuck duration cleanly on the right so titles don't truncate early).
- **Video PiP Dock:** When navigating away while a video is playing, dock a compact **16:9 frosted mini video card in the bottom-right corner** with warm hairline rim, elevated 3D backdrop shadow, pause, click-to-expand back to Watch Room, and a crisp **`✕` close** button.

---

## 6. Component Library & Architecture Stack

- **Accessible UI Primitives:** Keep **`@heroui/react` + `@heroui/styles`** (built on `react-aria-components`), already wired with Tailwind CSS v4 & dark/light theme hooks in `apps/react-app`. Use HeroUI for accessible forms, tabs, tooltips, popovers, search/command dialogs, modals, and base interactive controls themed via our semantic OKLCH variables in `apps/react-app/src/styles.css`.
- **Variant Styling (`tailwind-variants`):** Use **`tailwind-variants` (`tv`)** (already included alongside HeroUI v3) to define structured, type-safe component variants (`variant`, `size`, `glow`, `separator`) with clean defaults (`defaultVariants`).
- **Composition (`/compound-pattern`):** Build bespoke sanctuary surfaces (`SanctuaryCard`, `SanctuaryButton`, `SanctuaryDivider`, `WatchPanel`, `VideoCard`, `MediaDock`) as React Context-backed **compound components** (e.g., `WatchPanel.Tabs`, `WatchPanel.Chapters`, `WatchPanel.Reflections`) so state stays encapsulated while front/back icons, botanical flourishes, and tooltips compose flexibly.
- **Motion & Polish:** Track pointer coordinates (`--mx`, `--my` via `requestAnimationFrame` / pointermove) for flashlight border flares and hovering button sheen, paired with lightweight CSS/SVG/Lottie star-mote micro-animations.
- **Note on `ui-sdk`:** Defer adopting `@ui-sdk/react` for now (`@ui-sdk/core` is still `0.1.0-beta.16` and HeroUI + `react-aria` already gives full ARIA + keyboard guarantees with zero churn); revisit only if WebMCP agent tooling is prioritized later.
