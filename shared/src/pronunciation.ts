import { levenshtein, stripAccents } from './answers';

export type PronunciationTier = 'great' | 'good' | 'keep-trying';

export interface PronunciationScore {
  /** 0–100 similarity between the target and the best transcript. */
  score: number;
  tier: PronunciationTier;
  /** The recognizer alternative that matched best. */
  heard: string;
}

export interface PronunciationItem {
  es: string;
  en: string;
}

/**
 * Speech recognition is unreliable for learners (and drops accents inconsistently),
 * so comparison ignores case, punctuation, and accents, and the tiers are lenient.
 */
export const GREAT_AT = 85;
export const GOOD_AT = 60;

function simplify(text: string): string {
  return stripAccents(text.toLowerCase())
    .replace(/[^a-z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function similarity(a: string, b: string): number {
  const x = simplify(a);
  const y = simplify(b);
  const longest = Math.max(x.length, y.length);
  if (longest === 0) return 0;
  return Math.round((1 - levenshtein(x, y) / longest) * 100);
}

export function scorePronunciation(target: string, alternatives: string[]): PronunciationScore {
  let best: PronunciationScore = { score: 0, tier: 'keep-trying', heard: alternatives[0] ?? '' };
  for (const heard of alternatives) {
    const score = similarity(target, heard);
    if (score > best.score) best = { score, tier: 'keep-trying', heard };
  }
  best.tier = best.score >= GREAT_AT ? 'great' : best.score >= GOOD_AT ? 'good' : 'keep-trying';
  return best;
}

export const PRONUNCIATION_FEEDBACK: Record<PronunciationTier, string> = {
  great: '¡Excelente pronunciación! That sounded great.',
  good: '¡Muy bien! Close — listen once more and try to match the sounds.',
  'keep-trying': '¡Buen intento! Listen again, then say it slowly.',
};
