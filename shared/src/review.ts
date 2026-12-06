import type { AnswerResult } from './answers';
import type { CefrLevel } from './profile';
import type { PartOfSpeech } from './curriculum';

export type CardDirection = 'es-en' | 'en-es';

export interface ReviewCard {
  cardId: number;
  direction: CardDirection;
  /** What the learner sees: Spanish for es-en, English for en-es. */
  prompt: string;
  pos: PartOfSpeech;
  gender: 'm' | 'f' | null;
  level: CefrLevel;
  isNew: boolean;
}

export interface ReviewQueue {
  cards: ReviewCard[];
}

export interface SubmitAnswerRequest {
  answer: string;
}

export interface SubmitAnswerResponse {
  result: AnswerResult;
  feedback: string;
  /** Best answer to show the learner (the matched gloss, or the primary one). */
  expected: string;
  accepted: string[];
  nextDueAt: string;
}
