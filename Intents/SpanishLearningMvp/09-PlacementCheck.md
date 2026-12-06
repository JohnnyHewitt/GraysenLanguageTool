# 09. PlacementCheck

**Goal**: Short adaptive quiz that sets a learner's starting CEFR level.
**Est.**: 1.5 hours
**Dependencies**: 05, 06

## Steps
- [ ] Question pool from seed vocab and grammar per level
- [ ] Adaptive logic: move up on success, down on misses, stop after ~10–15 items
- [ ] Save resulting level to the profile; allow manual override
- [ ] Encouraging result screen
- [ ] Tests for adaptive level logic

## Definition of Done
- [ ] New profile completes placement and gets a level
- [ ] Level drives content in vocab and grammar drills
- [ ] Tests pass

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Adaptive multiple-choice placement (`shared/src/placement.ts`): 12 questions, starts at A1, up a level on correct / down on miss, placed at the highest level with ≥ 2 answers and ≥ 60% correct. Questions mix vocab (Spanish → English, same-part-of-speech distractors) and verbs (level's tense, distractors from other persons/tenses); graded statelessly from the question id. API: `GET /api/profiles/:id/placement/question?level=&exclude=`, `POST /api/profiles/:id/placement/answer`, `PUT /api/profiles/:id/level`. Client: new learners land on placement after creation; home shows "Find my level" for unplaced learners, plus a level selector (manual override) and "Retake placement". Level drives vocab and drills (verified by test). 145 tests pass; live check passed.
- **Follow-ups**: None.
