/** Answer checking that is forgiving about accents, articles, punctuation, and small typos. */

export type AnswerResult = 'correct' | 'accent' | 'typo' | 'wrong';
export type AnswerLang = 'es' | 'en';

export interface AnswerCheck {
  result: AnswerResult;
  /** The accepted answer the learner's input was closest to. */
  matched: string;
}

const LEADING_WORDS: Record<AnswerLang, RegExp> = {
  es: /^(el|la|los|las|un|una|unos|unas) /,
  en: /^(the|a|an|to) /,
};

export function normalize(text: string, lang: AnswerLang): string {
  return text
    .toLowerCase()
    .replace(/[¿?¡!.,;:"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(LEADING_WORDS[lang], '');
}

/** Removes diacritics, including the tilde on ñ. */
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = temp;
    }
  }
  return prev[b.length];
}

function typoAllowance(length: number): number {
  if (length < 4) return 0;
  return length < 8 ? 1 : 2;
}

const RANK: Record<AnswerResult, number> = { correct: 3, accent: 2, typo: 1, wrong: 0 };

export function checkAnswer(given: string, accepted: string[], lang: AnswerLang): AnswerCheck {
  const input = normalize(given, lang);
  let best: AnswerCheck = { result: 'wrong', matched: accepted[0] ?? '' };

  for (const option of accepted) {
    const target = normalize(option, lang);
    let result: AnswerResult = 'wrong';
    if (input === target) result = 'correct';
    else if (stripAccents(input) === stripAccents(target)) result = 'accent';
    else if (input && levenshtein(stripAccents(input), stripAccents(target)) <= typoAllowance(target.length))
      result = 'typo';
    if (RANK[result] > RANK[best.result]) best = { result, matched: option };
    if (result === 'correct') break;
  }
  return best;
}

/** SM-2 quality for an answer result. */
export const QUALITY: Record<AnswerResult, number> = { correct: 5, accent: 4, typo: 3, wrong: 1 };
