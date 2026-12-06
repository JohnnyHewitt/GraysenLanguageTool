<!-- Built with ClaudeTemplate - see ClaudeTemplate.md -->
<!-- WARNING: Do not remove. Enables template features (/brain, /commit, etc.) -->

# Project Context

AI-assisted Spanish learning tool using progressive, encouraging training methods and drills.

## Project Structure

- **Source code**: pnpm workspaces
  - `client/` — Vite + React + TypeScript UI
  - `server/` — Node + Express API (Foundry AI calls, SQLite persistence)
  - `shared/` — shared TypeScript types
- **Tests**: co-located `*.test.ts(x)` files in each workspace (Vitest)
- **Config files**: root `package.json`, per-workspace `package.json`, `tsconfig*.json`, `vite.config.ts`
- **Generated artifacts**: `client/dist/`, `server/dist/`, SQLite database file (gitignored)

## Language & Tooling

- **Language**: TypeScript
- **Framework**: React (Vite) frontend, Express backend
- **AI provider**: Claude on Microsoft Foundry via `@anthropic-ai/foundry-sdk` (MVP: `claude-haiku-5-5` for both cheap and strong tiers; strong can move to `claude-sonnet-5-5` later). AI calls only from `server/`, never from the client; features use the `AiClient` interface in `server/src/ai/types.ts` and must work when AI is off
- **Storage**: SQLite on the server via built-in `node:sqlite` (learner profiles, SRS state, streaks, levels). DB file `server/data/glt.db` (override with `DB_PATH`). Migrations are append-only in `server/src/db/migrations.ts`
- **Speech**: Browser Web Speech API (recognition + text-to-speech)
- **Build**: `pnpm build`
- **Test**: `pnpm test`
- **Package manager**: pnpm 12.18 (workspaces in `pnpm-workspace.yaml`)

## Build & Test Entry Points

These are the approved commands. Do not invent alternatives.

- Install: `pnpm install`
- Dev: `pnpm dev` (API on :3001, web app on :5173 with `/api` proxy)
- Build: `pnpm build`
- Test: `pnpm test`
- Lint: `pnpm lint`

## Intent Management

Intents are stored under `Intents/{FeatureName}/` with numbered intent files.
See `/brain` command for the BRAIN workflow.

## Constraints

- **Learners**: mixed levels, A1 → B2 (placement + adaptive difficulty)
- **MVP features**: spaced-repetition vocab drills, AI conversation practice, grammar/conjugation drills, pronunciation practice
- **Teaching style**: progressive and encouraging — gentle corrections, positive reinforcement
- **Keep AI costs low**: cheaper models for grading/drills, stronger model only where needed (conversation)
- **Personal/family use only**: runs locally, no public deployment
- **Settings/secrets**: all settings live in `.env` at the repo root (gitignored, loaded by the server via `--env-file-if-exists`). Claude must not read or modify `.env`; document every variable in `example.env`
