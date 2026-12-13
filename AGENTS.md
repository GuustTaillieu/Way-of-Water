# Repository instructions

## Effect v4

Follow the [Effect v4 skill](.claude/skills/effect-v4/SKILL.md) when working with
Effect v4 APIs—inspect the installed source and `ai-docs` in
`node_modules/effect` (and workspace `node_modules/@effect/*`) rather than
guessing or relying on outdated v3 patterns.

## Effect Atom

Follow the [Effect Atom skill](.agents/skills/effect-atom/SKILL.md) when working
on React state, RPC queries or mutations, or cache invalidation in `apps/react-app`.

## UI & Styling

Follow the [UI SDK skill](.agents/skills/ui-sdk/SKILL.md) (and inspect `apps/react-app/node_modules/@ui-sdk/react/docs/llms.txt`) when building or testing components in `apps/react-app`.

`apps/react-app` uses **shadcn/ui (`ui-sdk` base on `@ui-sdk/react` / `@ui-sdk/core`)** with Tailwind CSS v4, `@hugeicons/react`, and semantic OKLCH variables defined in `apps/react-app/src/styles.css`. Shared UI components live under `apps/react-app/src/features/shared/components/` (configured in `apps/react-app/components.json`).
