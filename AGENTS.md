# Overview

opendraw is a `/draw` plugin for OpenCode. It opens a browser companion with an independent Excalidraw canvas per frame, then drafts a structured frame brief into the OpenCode prompt on submission.

It's a pnpm workspace split across three packages. `packages/editor` is a TanStack Start app that owns everything about frames and decks: `lib/` (schemas, deck operations, scene persistence, the brief formatter), `server/` (server functions and the fs-backed deck store), `components/`, `hooks/`, and `routes/`. `packages/host` is the seam between the two: a `DrawHost` contract, set on a `globalThis` symbol, that lets the editor call back into OpenCode (`appendPrompt`, `notify`, `close`) without knowing OpenCode exists. `packages/plugin` is the published `@giftmk/opendraw` package — the OpenCode TUI integration that resolves a deck directory, sets the host, and boots the built editor in-process.

Outside of a real OpenCode session (`pnpm dev` on the editor), no host is set, and server functions fall back to a dev host under `.opendraw-dev/` — this is what makes the editor developable on its own.

# Code Style

## General

- Prefer multiple focused files over monolithic files. A good rule of thumb: if you'd write a test suite for each individual function/component in a file, break it up.
- Before copying existing code into a new scenario, ask whether it should be generalized into a reusable util instead.
- We prefer readable variable names — `deckDirectory` over `deckDir` in doubtful cases, though ubiquitous abbreviations (`db`, `id`) are fine.

## TypeScript / TSX

- Prefer arrow functions for all function definitions, except route components (`createFileRoute`'s `component`), which stay as `function` declarations.
- Avoid nested ternaries.
- Avoid inline logic and inline function definitions in TSX (unless trivially simple) — extract to a named `handleX` const instead.
- When using `cn` for conditional classNames, use object notation instead of `&&`.
- Named exports only — no `export default`, except in build config files where the tool requires it.
