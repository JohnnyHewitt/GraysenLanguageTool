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
- **Result**:
- **Follow-ups**:
