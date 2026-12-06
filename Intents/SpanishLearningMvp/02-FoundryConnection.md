# 02. FoundryConnection

**Goal**: Prove a server-side Foundry AI connection with cheap/strong model tiers and token-usage logging.
**Est.**: ≤2 hours
**Dependencies**: 01

## Steps
- [ ] Confirm Foundry endpoint, SDK, and available models with the user
- [ ] Server AI client module reading config from `.env` (user populates; Claude does not read it)
- [ ] Model tiers: `cheap` (grading/explanations) and `strong` (conversation)
- [ ] Interface so features depend on an abstraction, not the SDK directly
- [ ] Log token usage per call (in-memory/console now; persisted in 03)
- [ ] `POST /api/ai/ping` dev endpoint returning a short Spanish reply
- [ ] Unit tests using a mock client

## Definition of Done
- [ ] Real round-trip via `/api/ai/ping` returns Spanish text (verified by user)
- [ ] Token usage logged per call
- [ ] Tests pass without network access

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Claude on Microsoft Foundry via the official `@anthropic-ai/foundry-sdk` (`server/src/ai/foundry.ts`), behind the provider-neutral `AiClient` interface added in intent 06. Config from `.env` (`FOUNDRY_ENDPOINT` → resource name, `FOUNDRY_API_KEY`, `FOUNDRY_MODEL_CHEAP`, `FOUNDRY_MODEL_STRONG`); key never logged or returned. Tiers: cheap = `claude-haiku-5-5`, strong = `claude-sonnet-5-5`; effort `low` + thinking headroom on `max_tokens`; refusals return empty text (features fall back). Usage persisted to the `usage` table. `GET /api/ai/status`, `POST /api/ai/ping?tier=`. Startup log states AI on/off. **Live round-trip verified on the cheap tier** (Spanish reply; AI drill tip for "tener" preterite). 54 server tests pass.
- **Follow-ups**: Strong tier returns 404 until `claude-sonnet-5-5` is deployed in the `lithuania2026-foundry` resource — needed before intent 07 can be verified live.
