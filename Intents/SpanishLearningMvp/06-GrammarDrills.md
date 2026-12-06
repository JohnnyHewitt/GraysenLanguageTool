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
- **Result**:
- **Follow-ups**:
