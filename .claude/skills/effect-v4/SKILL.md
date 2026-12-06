---
name: effect-v4
description: >-
  Use when writing, debugging, or reviewing Effect-TS v4 code in this repo —
  resolving an Effect API, verifying a signature/error shape, or finding
  idiomatic usage. v4 moves quickly and public web docs lag behind; this skill
  points you at the installed `node_modules/effect` (and workspace
  `node_modules/@effect/*`) source and `ai-docs` so you read real
  implementations instead of guessing or applying stale v3 patterns. Trigger on
  any uncertainty about an `effect` import, module, type, or `@effect/*` API.
---

# Effect v4 source reference

This repo runs **Effect v4** pinned in the root `package.json` `workspaces.catalog`
(currently `4.1.5`). Public docs lag the real APIs, and v3 patterns frequently do
**not** apply.

The complete Effect v4 TypeScript source, `.d.ts` declarations, and official
agent examples (`CLAUDE.md`, `ai-docs/`) ship directly inside the installed
packages in **`node_modules/`**, so they always match the exact version pinned
in `package.json`:

- Core Effect: `node_modules/effect/` (`src/`, `dist/`, `CLAUDE.md`, `ai-docs/`)
- Workspace `@effect/*` packages (each also ships `src/`, `dist/`, `ai-docs/`):
  - `packages/db/node_modules/@effect/sql-pg/`
  - `apps/react-app/node_modules/@effect/atom-react/`
  - `apps/cli/node_modules/@effect/platform-bun/` (also in `packages/ai`, `packages/db`)
  - `packages/ai/node_modules/@effect/ai-openai/`

## Golden rule

**Don't assume — read the installed source.** If you are about to write an
Effect v4 API call and you are not 100% certain of its current shape, look it up
in `node_modules/effect` (or the relevant workspace `node_modules/@effect/*`
folder) first. The cost of a quick search is far lower than a wrong v3-flavored
guess.

## Where things live

All core modules live under `node_modules/effect/src/`. Module names map 1:1 to
the package exports in `node_modules/effect/package.json`:

| Import | Source |
|--------|--------|
| `effect` (`Context`, `Effect`, `Layer`, `Schema`, `Data`, `DateTime`, etc.) | `node_modules/effect/src/<Module>.ts` |
| `effect/http` | `node_modules/effect/src/http/` |
| `effect/http-api` | `node_modules/effect/src/http-api/` |
| `effect/rpc` | `node_modules/effect/src/rpc/` |
| `effect/sql` | `node_modules/effect/src/sql/` |
| `effect/reactivity` (Atom) | `node_modules/effect/src/reactivity/` |
| `effect/cli` | `node_modules/effect/src/cli/` |
| `effect/ai` | `node_modules/effect/src/ai/` |
| `effect/testing` | `node_modules/effect/src/testing/` |

Official Effect v4 guides and runnable examples ship alongside the source:
- `node_modules/effect/CLAUDE.md` — official Effect v4 patterns & conventions
- `node_modules/effect/ai-docs/src/` — curated examples (`01_effect`, `40_sql`, `50_http-client`, `51_http-server`, `70_cli`, `71_ai`, etc.)

## How to use it

> Note: `node_modules` is in `.gitignore`, so pass `--no-ignore` when using `rg`
> (or read files directly).

- **Resolve / verify an API:** open `node_modules/effect/src/<Module>.ts` and
  read the exported `declare const` / `class` / `interface`, or grep with:
  `rg --no-ignore "export (declare const|class|interface|function) <Name>" node_modules/effect/src`
- **Find idiomatic usage:** check `node_modules/effect/CLAUDE.md` or search
  `node_modules/effect/ai-docs/src/`:
  `rg --no-ignore "<api>" node_modules/effect/ai-docs/src`
- **Confirm an error/option shape** before constructing it (constructors
  changed across v4 releases).

## Known v4 deltas (verify against source if in doubt)

- **`ServiceMap` → `Context`**: use `Context.Service<Self, Shape>()("Id")`,
  `Context.Reference<T>("Id", { defaultValue })`, `Context.make(key, value)`,
  `Context.add`, `Context.get`.
- **`SqlError`** wraps a structured reason:
  `new SqlError.SqlError({ reason: new SqlError.UnknownError({ cause }) })` (the
  `cause` field is derived, not a constructor arg).
- Service keys are yieldable directly: `const db = yield* Database` (no
  `FiberRef.get`).
- `unstable/*` subpaths moved to top-level exports (e.g. `effect/http`,
  `effect/http-api`, `effect/rpc`, `effect/sql`, `effect/reactivity`).
