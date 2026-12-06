# 08. PronunciationPractice

**Goal**: Pronunciation practice using browser Web Speech, with lenient encouraging scoring.
**Est.**: ≤2 hours
**Dependencies**: 04

## Steps
- [ ] Text-to-speech playback of target word/phrase (`es-ES` / `es-MX` voice)
- [ ] Speech recognition capture (`lang = es`)
- [ ] Lenient fuzzy scoring (normalized text similarity, accent-insensitive)
- [ ] Encouraging feedback tiers; allow retry and skip
- [ ] Graceful fallback when the browser lacks support
- [ ] Tests for scoring logic

## Definition of Done
- [ ] Learner can hear, speak, and get a score in Chrome/Edge
- [ ] Unsupported browsers show a friendly fallback
- [ ] Scoring tests pass

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**: Lenient scoring in `shared/src/pronunciation.ts` (case/punctuation/accent-insensitive similarity over all recognizer alternatives; great ≥ 85, good ≥ 60). Server picks practice words, preferring words already met in vocab review (`GET /api/profiles/:id/pronunciation?count=`). Client `speech.ts` wraps Web Speech (es-ES TTS at normal and slow speed, one-shot recognition with 5 alternatives, friendly mic-permission / no-speech handling). Practice screen: Listen / Slowly / Speak / Try again / Skip, encouraging tiered feedback with "I heard: …", end summary. Fallbacks: TTS-only mode when recognition is missing; message pointing to Chrome/Edge when neither exists. 59 tests pass.
- **Follow-ups**: **Needs a manual check in Chrome/Edge with a microphone** (can't be automated here). Attempts are not persisted yet — intent 10 can record them in the session summary.
