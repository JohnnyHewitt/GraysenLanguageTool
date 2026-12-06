import { normalize, stripAccents } from './answers';
import { CEFR_LEVELS, type CefrLevel } from './profile';
import type { PersonForms, Tense } from './curriculum';

/** Tenses unlocked at each level (cumulative); the last one listed is that level's "new" tense focus. */
export const LEVEL_TENSES: Record<CefrLevel, Tense[]> = {
  A1: ['present'],
  A2: ['preterite', 'imperfect'],
  B1: ['future', 'conditional', 'present_perfect'],
  B2: ['present_subjunctive'],
};

export function tensesUpTo(level: CefrLevel | null): Tense[] {
  return CEFR_LEVELS.slice(0, CEFR_LEVELS.indexOf(level ?? 'A1') + 1).flatMap((l) => LEVEL_TENSES[l]);
}

export interface DrillPrompt {
  infinitive: string;
  en: string;
  tense: Tense;
  person: number;
  pronoun: string;
}

export interface DrillSet {
  items: DrillPrompt[];
}

export interface DrillAnswerRequest {
  infinitive: string;
  tense: Tense;
  person: number;
  answer: string;
}

export type DrillResult = 'correct' | 'accent' | 'wrong';

export interface DrillAnswerResponse {
  result: DrillResult;
  expected: string;
  feedback: string;
  /** Free, rule-based note — sent on accent slips and misses. */
  explanation?: string;
  /** Full conjugation of the verb in this tense, for misses. */
  table?: PersonForms;
  /** Optional AI-written tip (only when an AI provider is configured). */
  aiTip?: string;
}

const PRONOUN_PREFIX = /^(yo|tú|tu|él|el|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes) /;

/** Conjugations must match exactly (one letter changes the person), but accents and a typed pronoun are forgiven. */
export function gradeConjugation(given: string, expected: string): DrillResult {
  const input = normalize(given, 'es').replace(PRONOUN_PREFIX, '');
  const target = normalize(expected, 'es');
  if (input === target) return 'correct';
  if (stripAccents(input) === stripAccents(target)) return 'accent';
  return 'wrong';
}
