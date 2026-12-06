import { CEFR_LEVELS, type CefrLevel } from './profile';

/** Adaptive placement: step up after a correct answer, down after a miss, then place at the highest level answered reliably. */

export const PLACEMENT_LENGTH = 12;
export const PASS_RATE = 0.6;
export const MIN_ANSWERS_AT_LEVEL = 2;

export interface PlacementAnswer {
  level: CefrLevel;
  correct: boolean;
}

export interface PlacementQuestion {
  /** Opaque id the server uses to grade the answer. */
  id: string;
  level: CefrLevel;
  kind: 'vocab' | 'verb';
  prompt: string;
  hint: string;
  options: string[];
}

export interface PlacementAnswerRequest {
  questionId: string;
  choice: string;
}

export interface PlacementAnswerResponse {
  correct: boolean;
  answer: string;
}

export function nextPlacementLevel(current: CefrLevel, correct: boolean): CefrLevel {
  const i = CEFR_LEVELS.indexOf(current);
  const next = correct ? Math.min(i + 1, CEFR_LEVELS.length - 1) : Math.max(i - 1, 0);
  return CEFR_LEVELS[next];
}

export function isPlacementDone(answers: PlacementAnswer[]): boolean {
  return answers.length >= PLACEMENT_LENGTH;
}

export function placementResult(answers: PlacementAnswer[]): CefrLevel {
  let placed: CefrLevel = 'A1';
  for (const level of CEFR_LEVELS) {
    const atLevel = answers.filter((a) => a.level === level);
    if (atLevel.length < MIN_ANSWERS_AT_LEVEL) continue;
    const rate = atLevel.filter((a) => a.correct).length / atLevel.length;
    if (rate >= PASS_RATE) placed = level;
  }
  return placed;
}

export const PLACEMENT_MESSAGES: Record<CefrLevel, string> = {
  A1: '¡Bienvenido! We’ll start with the essentials and build up step by step.',
  A2: '¡Muy bien! You know the basics — time to talk about the past.',
  B1: '¡Impresionante! You’re ready for future plans, “would”, and “have done”.',
  B2: '¡Excelente! You’re advanced — let’s polish the subjunctive and nuance.',
};
