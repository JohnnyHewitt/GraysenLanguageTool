# 05. VocabSRS

**Goal**: Spaced-repetition vocab drills with accent-tolerant grading and encouraging feedback.
**Est.**: ≤2 hours
**Dependencies**: 04

## Steps
- [ ] SM-2 scheduler as pure functions in `shared/` or `server/`
- [ ] Unit tests for scheduler intervals and ease adjustments
- [ ] Accent-tolerant answer matching (accept missing accents, note them gently)
- [ ] API: get due cards, submit answer
- [ ] Review UI (Spanish → English and English → Spanish)
- [ ] Encouraging feedback messages for correct, near-miss, and wrong answers

## Definition of Done
- [ ] Learner can review due cards; schedule updates persist
- [ ] Scheduler and matching tests pass

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: SM-2 scheduler (`shared/src/srs.ts`), forgiving answer checker (`shared/src/answers.ts`: ignores case/punctuation/articles/"to", accent-only misses = "accent", small typos = "typo", quality 5/4/3/1), encouraging feedback bank (`shared/src/feedback.ts`). Server: up to 10 new words/day (lowest level first, up to the profile level; A1 when unplaced), queue of 20 due cards, English→Spanish card unlocks after 2 successful Spanish→English reviews. API `GET /api/profiles/:id/review`, `POST /api/profiles/:id/review/:cardId`. Client: review screen with accent bar (á é í ó ú ñ ü ¿ ¡) for Spanish answers, color-coded feedback, end-of-session score + message; app-wide stylesheet with dark mode. Live check on dev DB passed. 49 tests pass.
- **Follow-ups**: Missed cards return the next day rather than later in the same session — consider in-session re-queue in intent 10. Example sentences for cards need AI (intent 02).
