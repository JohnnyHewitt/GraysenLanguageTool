# Spanish Learning MVP

> Owner: John Hewitt  ·  Created: 2026-12-05

## Begin (raw)
<!-- 3-minute brain dump. Do not edit or reinterpret. -->
This project will be a tool for teaching spanish, it needs to use AI to help in the learning process and should use progressive encouraging training methods and drills.

## Refine (scope)
- **Goal**: A local web app that teaches Spanish (A1→B2) with AI-assisted, progressive, encouraging drills and practice.
- **In / Out of scope**:
  - In: spaced-repetition vocab drills, grammar/conjugation drills, AI conversation practice, pronunciation practice (Web Speech API), learner progress (SQLite)
  - In: seed curriculum JSON per CEFR level (~100 words/level, key verb tenses), expanded by AI on demand and cached in SQLite
  - Out: mobile app / offline, teacher/parent dashboard, languages other than Spanish
- **Definition of Done**: A learner picks a profile, takes a placement check, and completes a daily session mixing vocab SRS, a grammar drill, a short AI conversation, and a pronunciation exercise — with progress and streak saved and encouraging feedback throughout.
- **Constraints**: TypeScript npm workspaces (client/server/shared); Foundry for AI (server-side only); SQLite; keep AI costs low; personal/family use, runs locally
- **Risks**:
  - Foundry API integration — prove connection and model choice first
  - Cost creep — track token usage per session, cache generated content
  - Speech accuracy — Web Speech recognition is unreliable for learners; score leniently and encouragingly
- **Resources**: Existing Foundry license
- **Dependencies**: Foundry credentials in local `.env`
