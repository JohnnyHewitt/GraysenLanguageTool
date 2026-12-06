import { CEFR_LEVELS, type CefrLevel } from './profile';

export const PARTS_OF_SPEECH = ['noun', 'verb', 'adj', 'adv', 'connector', 'phrase'] as const;
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

export interface VocabItem {
  /** Spanish lemma without article, e.g. "casa". Unique across all levels; doubles as the item id. */
  es: string;
  /** English glosses; the first is the primary answer, the rest are also accepted. */
  en: string[];
  pos: PartOfSpeech;
  /** Grammatical gender, nouns only. */
  gender?: 'm' | 'f';
}

export interface VocabFile {
  level: CefrLevel;
  items: VocabItem[];
}

export const TENSES = [
  'present',
  'preterite',
  'imperfect',
  'future',
  'conditional',
  'present_perfect',
  'present_subjunctive',
] as const;
export type Tense = (typeof TENSES)[number];

/** Six forms in order: yo, tú, él/ella/usted, nosotros, vosotros, ellos/ellas/ustedes. */
export type PersonForms = [string, string, string, string, string, string];

export type StemChange = 'e>ie' | 'o>ue' | 'e>i' | 'u>ue';

/**
 * Conjugation metadata. Regular forms and predictable spelling changes (-car/-gar/-zar,
 * -cer/-cir → zc, -ger/-gir → j, -guir → g, -uir → y) are derived by the conjugation engine;
 * these fields describe only what can't be derived.
 */
export interface VerbEntry {
  infinitive: string;
  en: string;
  /** Level at which this verb is introduced in drills. */
  level: CefrLevel;
  /** Boot-verb change in stressed syllables (present + present subjunctive; -ir verbs also preterite 3rd person). */
  stemChange?: StemChange;
  /** Irregular present yo form (e.g. "tengo"). The present subjunctive is built from it. */
  yoForm?: string;
  /** Strong preterite stem (e.g. "tuv"), taking the unstressed endings -e, -iste, -o, -imos, -isteis, -ieron. */
  preteriteStem?: string;
  /** Irregular future/conditional stem (e.g. "tendr"). */
  futureStem?: string;
  /** Irregular past participle (e.g. "hecho"). */
  participle?: string;
  /** Complete forms for a tense; take precedence over everything else. */
  overrides?: Partial<Record<Tense, PersonForms>>;
}

export interface GrammarTopic {
  id: string;
  level: CefrLevel;
  tense: Tense;
  title: string;
  summary: string;
}

const SPANISH_TEXT = /^[a-záéíóúüñ' -]+$/;
const SPANISH_WORD = /^[a-záéíóúüñ]+$/;

/** Returns a list of problems; an empty list means the curriculum is valid. */
export function validateCurriculum(vocab: VocabFile[], verbs: VerbEntry[], topics: GrammarTopic[]): string[] {
  const errors: string[] = [];
  const isLevel = (l: unknown): l is CefrLevel => CEFR_LEVELS.includes(l as CefrLevel);
  const isTense = (t: unknown): t is Tense => TENSES.includes(t as Tense);

  const seenEs = new Set<string>();
  for (const file of vocab) {
    if (!isLevel(file.level)) errors.push(`vocab file has invalid level "${file.level}"`);
    for (const item of file.items) {
      const where = `vocab ${file.level} "${item.es}"`;
      if (!SPANISH_TEXT.test(item.es)) errors.push(`${where}: es must be lowercase Spanish text`);
      if (seenEs.has(item.es)) errors.push(`${where}: duplicate`);
      seenEs.add(item.es);
      if (!Array.isArray(item.en) || item.en.length === 0 || item.en.some((g) => !g.trim()))
        errors.push(`${where}: needs at least one non-empty English gloss`);
      if (!PARTS_OF_SPEECH.includes(item.pos)) errors.push(`${where}: invalid pos "${item.pos}"`);
      if (item.pos === 'noun' && item.gender !== 'm' && item.gender !== 'f')
        errors.push(`${where}: nouns need gender m or f`);
      if (item.pos !== 'noun' && item.gender !== undefined) errors.push(`${where}: only nouns have gender`);
    }
  }

  const seenVerbs = new Set<string>();
  for (const verb of verbs) {
    const where = `verb "${verb.infinitive}"`;
    if (!/^[a-zñ]*(ar|er|ir|ír)(se)?$/.test(verb.infinitive)) errors.push(`${where}: not an infinitive`);
    if (seenVerbs.has(verb.infinitive)) errors.push(`${where}: duplicate`);
    seenVerbs.add(verb.infinitive);
    if (!isLevel(verb.level)) errors.push(`${where}: invalid level`);
    if (!verb.en.trim()) errors.push(`${where}: missing English`);
    for (const field of ['yoForm', 'preteriteStem', 'futureStem', 'participle'] as const) {
      const v = verb[field];
      if (v !== undefined && !SPANISH_WORD.test(v)) errors.push(`${where}: ${field} must be a single lowercase word`);
    }
    for (const [tense, forms] of Object.entries(verb.overrides ?? {})) {
      if (!isTense(tense)) errors.push(`${where}: override for unknown tense "${tense}"`);
      if (!Array.isArray(forms) || forms.length !== 6 || forms.some((f) => !SPANISH_WORD.test(f)))
        errors.push(`${where}: override "${tense}" needs six lowercase forms`);
    }
  }

  const seenTopics = new Set<string>();
  for (const topic of topics) {
    if (seenTopics.has(topic.id)) errors.push(`topic "${topic.id}": duplicate`);
    seenTopics.add(topic.id);
    if (!isLevel(topic.level)) errors.push(`topic "${topic.id}": invalid level`);
    if (!isTense(topic.tense)) errors.push(`topic "${topic.id}": invalid tense`);
    if (!topic.title.trim() || !topic.summary.trim()) errors.push(`topic "${topic.id}": needs title and summary`);
  }

  return errors;
}
