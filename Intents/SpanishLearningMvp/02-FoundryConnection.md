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
- **Result**:
- **Follow-ups**:
