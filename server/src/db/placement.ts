import {
  CEFR_LEVELS,
  LEVEL_TENSES,
  PRONOUNS,
  TENSE_LABELS,
  TENSES,
  conjugate,
  type CefrLevel,
  type PlacementAnswerResponse,
  type PlacementQuestion,
  type Tense,
} from '@glt/shared';
import type { Db } from './database';
import { getVerb, loadVerbs } from './drills';

const pick = <T>(items: T[], random: () => number): T => items[Math.floor(random() * items.length)];

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function distinctDistractors(correct: string, pool: string[], count: number, random: () => number): string[] {
  const unique = [...new Set(pool)].filter((p) => p !== correct);
  return shuffle(unique, random).slice(0, count);
}

function vocabQuestion(db: Db, level: CefrLevel, exclude: Set<string>, random: () => number): PlacementQuestion | null {
  const rows = db.prepare('SELECT es, en_json, pos FROM vocab_items WHERE level = ?').all(level) as {
    es: string;
    en_json: string;
    pos: string;
  }[];
  const candidates = rows.filter((r) => !exclude.has(`v|${r.es}`));
  if (candidates.length === 0) return null;

  const item = pick(candidates, random);
  const answer = (JSON.parse(item.en_json) as string[])[0];
  const gloss = (r: { en_json: string }) => (JSON.parse(r.en_json) as string[])[0];
  const others = rows.filter((r) => r.es !== item.es);
  // Prefer same part of speech so options are plausible; fall back to any word when that pool is small.
  let distractors = distinctDistractors(answer, others.filter((r) => r.pos === item.pos).map(gloss), 3, random);
  if (distractors.length < 3) {
    const extra = distinctDistractors(answer, others.map(gloss).filter((g) => !distractors.includes(g)), 3, random);
    distractors = [...distractors, ...extra].slice(0, 3);
  }
  const options = shuffle([answer, ...distractors], random);
  return {
    id: `v|${item.es}`,
    level,
    kind: 'vocab',
    prompt: `¿Qué significa «${item.es}»?`,
    hint: 'Choose the English meaning',
    options,
  };
}

function verbQuestion(db: Db, level: CefrLevel, exclude: Set<string>, random: () => number): PlacementQuestion | null {
  const verbs = loadVerbs(db, level);
  const tense = pick(LEVEL_TENSES[level], random);
  for (let attempt = 0; attempt < 20; attempt++) {
    const verb = pick(verbs, random);
    const person = Math.floor(random() * 6);
    const id = `c|${verb.infinitive}|${tense}|${person}`;
    if (exclude.has(id)) continue;

    const forms = conjugate(verb, tense);
    const answer = forms[person];
    const others = TENSES.filter((t) => t !== tense).map((t) => conjugate(verb, t)[person]);
    const distractors = distinctDistractors(answer, [...forms, ...others], 3, random);
    if (distractors.length < 3) continue;
    return {
      id,
      level,
      kind: 'verb',
      prompt: `${PRONOUNS[person]} · ${verb.infinitive}`,
      hint: `Choose the ${TENSE_LABELS[tense]} form (${verb.en})`,
      options: shuffle([answer, ...distractors], random),
    };
  }
  return null;
}

/** A multiple-choice question at `level`, alternating vocab and verbs, avoiding ids in `exclude`. */
export function makePlacementQuestion(
  db: Db,
  level: CefrLevel,
  exclude: Set<string>,
  random: () => number = Math.random,
): PlacementQuestion | null {
  const preferVerb = random() < 0.5;
  const first = preferVerb ? verbQuestion : vocabQuestion;
  const second = preferVerb ? vocabQuestion : verbQuestion;
  return first(db, level, exclude, random) ?? second(db, level, exclude, random);
}

/** Grades a placement question from its id alone (the server never stores quiz state). */
export function gradePlacement(db: Db, questionId: string, choice: string): PlacementAnswerResponse | null {
  const [kind, ...rest] = questionId.split('|');
  let answer: string | null = null;

  if (kind === 'v' && rest.length === 1) {
    const row = db.prepare('SELECT en_json FROM vocab_items WHERE es = ?').get(rest[0]) as { en_json: string } | undefined;
    if (row) answer = (JSON.parse(row.en_json) as string[])[0];
  } else if (kind === 'c' && rest.length === 3) {
    const [infinitive, tense, personText] = rest;
    const verb = getVerb(db, infinitive);
    const person = Number(personText);
    if (verb && (TENSES as readonly string[]).includes(tense) && Number.isInteger(person) && person >= 0 && person <= 5)
      answer = conjugate(verb, tense as Tense)[person];
  }

  if (answer === null) return null;
  return { correct: choice === answer, answer };
}

export function isCefrLevel(value: unknown): value is CefrLevel {
  return CEFR_LEVELS.includes(value as CefrLevel);
}
