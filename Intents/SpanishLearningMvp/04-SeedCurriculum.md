# 04. SeedCurriculum

**Goal**: Hand-checkable seed curriculum for A1–B2 loaded into SQLite.
**Est.**: ≤2 hours
**Dependencies**: 03

## Steps
- [ ] Define JSON format in `shared/` (vocab item, grammar topic, verb + tense)
- [ ] Seed ~100 vocab words per level (A1, A2, B1, B2) with English gloss and example
- [ ] Seed key verb tenses per level (e.g., A1 present, A2 preterite/imperfect, B1 future/conditional, B2 subjunctive)
- [ ] Idempotent loader into SQLite
- [ ] Validation test (schema, no duplicates, accents present)

## Definition of Done
- [ ] Seed data loads on fresh database without errors
- [ ] Validation test passes
- [ ] User has spot-checked a sample of content

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Seed JSON in `server/src/curriculum/data/`: 400 vocab items (100 per level, nouns with gender, multiple accepted English glosses), 47 drill verbs with conjugation metadata (stem change, irregular yo, strong preterite stem, future stem, participle, full overrides only where rules can't derive forms), 7 tense topics (A1 present; A2 preterite, imperfect; B1 future, conditional, present perfect; B2 present subjunctive). `validateCurriculum` in `shared/`. Idempotent upsert loader runs on server start (migration 2 adds `vocab_items`, `verbs`, `grammar_topics`). Verified on the existing dev DB. 23 tests pass.
- **Follow-ups**:
  - Deviation: no example sentences in the seed — per the "seed + AI expansion" decision, examples will be generated on demand and cached (needs intent 02).
  - Conjugation engine (applies the verb metadata) is part of intent 06.
  - **Awaiting user spot-check** of the JSON files.
