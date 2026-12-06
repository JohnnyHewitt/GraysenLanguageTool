# 03. DataLayerProfiles

**Goal**: SQLite persistence with migrations and a simple learner profile picker.
**Est.**: 1.5 hours
**Dependencies**: 01

## Steps
- [ ] Choose SQLite library (e.g., better-sqlite3) and migration approach
- [ ] Schema: `profiles`, `cards`, `reviews`, `sessions`, `ai_cache`, `usage`
- [ ] Profile API: list, create, select
- [ ] Profile picker UI (no passwords)
- [ ] Persist AI token usage from 02 into `usage` (if 02 is done)
- [ ] Tests against an in-memory/temp database

## Definition of Done
- [ ] Migrations run on server start and create schema
- [ ] User can create and select a profile in the UI; it persists across restarts
- [ ] Tests pass

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Built-in `node:sqlite` (no native deps), loaded via `createRequire` in `server/src/db/sqlite.ts` because Vite 5 can't resolve it. Append-only migrations tracked in `PRAGMA user_version`. Tables: profiles, cards, reviews, sessions, ai_cache, usage. Profile API (`GET/POST /api/profiles`, `GET /api/profiles/:id`) + picker UI; selection remembered in localStorage. DB at `server/data/glt.db` (override with `DB_PATH`). Persistence across restart verified. 16 tests pass.
- **Follow-ups**: Persisting AI usage deferred to intent 02 (not done yet). Node prints an `ExperimentalWarning` for SQLite — harmless. A `PersistCheck` profile exists in the local dev DB from verification.
