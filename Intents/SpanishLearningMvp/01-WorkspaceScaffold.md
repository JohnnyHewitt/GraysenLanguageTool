# 01. WorkspaceScaffold

**Goal**: Set up npm workspaces (`client/`, `server/`, `shared/`) with build, test, and lint tooling.
**Est.**: 1.5 hours
**Dependencies**: None

## Steps
- [ ] Root `package.json` with workspaces and `build`, `test`, `lint`, `dev` scripts
- [ ] `client/`: Vite + React + TypeScript
- [ ] `server/`: Node + Express + TypeScript with `GET /api/health`
- [ ] `shared/`: shared TypeScript types consumed by client and server
- [ ] Vitest in each workspace with one sample test
- [ ] ESLint config (TypeScript + React)
- [ ] Vite dev proxy `/api` → server
- [ ] `.gitignore` entries for `dist/`, `*.db`, `.env`
- [ ] `.env.example` documenting required variables (no secrets)

## Definition of Done
- [ ] `npm run build`, `npm test`, `npm run lint` all pass
- [ ] `npm run dev` shows a client page displaying data from `/api/health`

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: pnpm workspaces (shared/server/client). `pnpm build`, `pnpm test` (5 tests), `pnpm lint` pass. `pnpm dev` verified: `/api/health` reachable through the Vite proxy on :5173. Server bundled with tsup (`server/tsup.config.ts`, bundles `@glt/shared`). esbuild install script allowed via `allowBuilds` in `pnpm-workspace.yaml`.
- **Follow-ups**: `.env.example` could not be created (blocked by `.env.*` read-deny rule); env vars documented in README instead.
