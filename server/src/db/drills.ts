import {
  CEFR_LEVELS,
  PRONOUNS,
  TENSE_LABELS,
  conjugate,
  explainForm,
  gradeConjugation,
  isIrregular,
  LEVEL_TENSES,
  pickFeedback,
  tensesUpTo,
  type CefrLevel,
  type DrillAnswerRequest,
  type DrillAnswerResponse,
  type DrillPrompt,
  type VerbEntry,
} from '@glt/shared';
import { cachedCompletion } from '../ai/cache';
import type { AiClient } from '../ai/types';
import type { Db } from './database';

export const DRILL_SIZE = 10;

export function loadVerbs(db: Db, level: CefrLevel | null): VerbEntry[] {
  const levels = CEFR_LEVELS.slice(0, CEFR_LEVELS.indexOf(level ?? 'A1') + 1);
  const rows = db
    .prepare(`SELECT spec_json FROM verbs WHERE level IN (${levels.map(() => '?').join(',')})`)
    .all(...levels) as { spec_json: string }[];
  return rows.map((r) => JSON.parse(r.spec_json) as VerbEntry);
}

export function getVerb(db: Db, infinitive: string): VerbEntry | null {
  const row = db.prepare('SELECT spec_json FROM verbs WHERE infinitive = ?').get(infinitive) as
    | { spec_json: string }
    | undefined;
  return row ? (JSON.parse(row.spec_json) as VerbEntry) : null;
}

const pick = <T>(items: T[], random: () => number): T => items[Math.floor(random() * items.length)];

/**
 * Builds a progressive drill set: regular verbs first, then irregulars; about half the prompts
 * practice the newest tense for the learner's level, the rest review earlier tenses.
 */
export function buildDrillSet(
  db: Db,
  level: CefrLevel | null,
  size = DRILL_SIZE,
  random: () => number = Math.random,
): DrillPrompt[] {
  const verbs = loadVerbs(db, level);
  const regular = verbs.filter((v) => !isIrregular(v));
  const irregular = verbs.filter(isIrregular);
  const focus = LEVEL_TENSES[level ?? 'A1'];
  const all = tensesUpTo(level);

  const items: DrillPrompt[] = [];
  const seen = new Set<string>();
  for (let i = 0, attempts = 0; items.length < size && attempts < size * 20; attempts++) {
    const pool = i < Math.ceil(size / 2) && regular.length > 0 ? regular : irregular.length > 0 ? irregular : regular;
    const verb = pick(pool, random);
    const tense = random() < 0.5 ? pick(focus, random) : pick(all, random);
    const person = Math.floor(random() * 6);
    const key = `${verb.infinitive}|${tense}|${person}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ infinitive: verb.infinitive, en: verb.en, tense, person, pronoun: PRONOUNS[person] });
    i++;
  }
  return items;
}

export async function answerDrill(
  db: Db,
  ai: AiClient | null,
  profileId: number,
  req: DrillAnswerRequest,
  random: () => number = Math.random,
): Promise<DrillAnswerResponse | null> {
  const verb = getVerb(db, req.infinitive);
  if (!verb || !(req.tense in TENSE_LABELS) || !Number.isInteger(req.person) || req.person < 0 || req.person > 5)
    return null;

  const table = conjugate(verb, req.tense);
  const expected = table[req.person];
  const result = gradeConjugation(req.answer, expected);
  const feedbackKey = result === 'wrong' ? 'wrong' : result === 'accent' ? 'accent' : 'correct';
  const response: DrillAnswerResponse = { result, expected, feedback: pickFeedback(feedbackKey, random) };
  if (result === 'correct') return response;

  response.explanation = explainForm(verb, req.tense);
  if (result === 'wrong') {
    response.table = table;
    const tip = await cachedCompletion(db, ai, `drill-tip:v1:${verb.infinitive}:${req.tense}:${req.person}`, {
      tier: 'cheap',
      feature: 'grammar-tip',
      profileId,
      maxTokens: 120,
      system:
        'You are a warm, encouraging Spanish tutor. In at most two short sentences of simple English, give one ' +
        'memorable tip for remembering this verb form. No lists, no markdown.',
      messages: [
        {
          role: 'user',
          content: `Verb: ${verb.infinitive} (${verb.en}). Tense: ${TENSE_LABELS[req.tense]}. Person: ${PRONOUNS[req.person]}. Correct form: ${expected}.`,
        },
      ],
    });
    if (tip) response.aiTip = tip;
  }
  return response;
}
