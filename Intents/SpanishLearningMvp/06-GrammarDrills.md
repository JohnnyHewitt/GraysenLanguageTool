# 06. GrammarDrills

**Goal**: Progressive conjugation drills with code-based grading and cached AI explanations on misses.
**Est.**: ≤2 hours
**Dependencies**: 02, 04

## Steps
- [ ] Drill generator from seed verbs/tenses, filtered by learner level
- [ ] Code-based grading (accent-tolerant)
- [ ] On a miss, request a short explanation from the `cheap` model
- [ ] Cache explanations in `ai_cache` keyed by verb/tense/person/answer
- [ ] Drill UI with progressive difficulty (regular → irregular)
- [ ] Tests for grading and cache hit/miss (mock AI)

## Definition of Done
- [ ] Learner can complete a drill set; misses show an encouraging explanation
- [ ] Repeat misses use the cache (no new AI call)
- [ ] Tests pass

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Conjugation engine (`shared/src/conjugate.ts`) for 7 tenses: regular endings, boot stem changes (incl. -ir weak changes in preterite/subjunctive), spelling changes (qu/gu/c, zc/z, j, g, y), strong preterites, future stems, accented participles, overrides; 58 table tests + every seed verb × tense validated. Drills: cumulative tenses per level (A1 present → B2 subjunctive), ~half on the level's newest tense, regular verbs first then irregulars, 10 per set. Strict grading (exact form; accents and a typed pronoun forgiven). On a miss: free rule-based explanation + full conjugation table; optional AI tip via the cheap tier, cached in `ai_cache`, usage logged. API `GET /api/profiles/:id/drills`, `POST /api/profiles/:id/drills/answer`. Client "Verbos" screen. 132 tests pass; live check on dev DB passed.
- **Follow-ups**:
  - Added the provider-neutral AI interface (`server/src/ai/types.ts`) and `cachedCompletion` (`server/src/ai/cache.ts`) here; intent 02 only needs to implement `AiClient` for Foundry and pass it to `createApp`. Until then `ai` is null and drills work without AI tips.
  - Drill results aren't persisted yet (intent 10 session summary).
