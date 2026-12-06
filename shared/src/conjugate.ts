import type { PersonForms, StemChange, Tense, VerbEntry } from './curriculum';

/**
 * Conjugation engine. Derives regular forms plus predictable changes; irregularities come from VerbEntry metadata.
 * Persons are indexed 0–5: yo, tú, él/ella/usted, nosotros, vosotros, ellos/ellas/ustedes.
 */

type Ending = 'ar' | 'er' | 'ir';

const BOOT = [0, 1, 2, 5]; // stressed-stem persons
const VOWELS = 'aeiouáéíóú';

const PRESENT: Record<Ending, PersonForms> = {
  ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
};
const SUBJUNCTIVE: Record<Ending, PersonForms> = {
  ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
  er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  ir: ['a', 'as', 'a', 'amos', 'áis', 'an'],
};
const PRETERITE: Record<Ending, PersonForms> = {
  ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
  er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
};
const STRONG_PRETERITE: PersonForms = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];
const IMPERFECT: Record<Ending, PersonForms> = {
  ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
  er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
};
const FUTURE: PersonForms = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
const CONDITIONAL: PersonForms = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
const HABER_PRESENT: PersonForms = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];

export const PRONOUNS: PersonForms = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes'];

export const TENSE_LABELS: Record<Tense, string> = {
  present: 'present',
  preterite: 'preterite',
  imperfect: 'imperfect',
  future: 'future',
  conditional: 'conditional',
  present_perfect: 'present perfect',
  present_subjunctive: 'present subjunctive',
};

function parts(infinitive: string): { stem: string; ending: Ending } {
  return { stem: infinitive.slice(0, -2), ending: infinitive.slice(-2) as Ending };
}

function replaceLast(stem: string, from: string, to: string): string {
  const i = stem.lastIndexOf(from);
  return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + from.length);
}

/** Strong change used in stressed syllables (e → ie, o → ue, e → i, u → ue). */
function strongChange(stem: string, change: StemChange): string {
  const [from, to] = change.split('>');
  return replaceLast(stem, from, to);
}

/** Weak change used by -ir stem-changers in unstressed positions (e → i, o → u). */
function weakChange(stem: string, change: StemChange): string {
  if (change === 'e>ie' || change === 'e>i') return replaceLast(stem, 'e', 'i');
  if (change === 'o>ue') return replaceLast(stem, 'o', 'u');
  return stem;
}

/** Consonant changes before -o / -a for -er/-ir verbs (conozco, convenzo, elijo, sigo, construyo). */
function softSpelling(stem: string, ending: Ending): string {
  if (ending === 'ar') return stem;
  if (ending === 'ir' && stem.endsWith('gu')) return stem.slice(0, -1);
  if (stem.endsWith('g')) return stem.slice(0, -1) + 'j';
  if (stem.endsWith('c')) {
    const before = stem.at(-2) ?? '';
    return stem.slice(0, -1) + (VOWELS.includes(before) ? 'zc' : 'z');
  }
  if (ending === 'ir' && stem.endsWith('u')) return stem + 'y';
  return stem;
}

/** Consonant changes before -e for -ar verbs (busqué, pagué, empecé). */
function hardSpelling(stem: string): string {
  if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu';
  if (stem.endsWith('g')) return stem + 'u';
  if (stem.endsWith('z')) return stem.slice(0, -1) + 'c';
  return stem;
}

function isUir(stem: string, ending: Ending): boolean {
  return ending === 'ir' && stem.endsWith('u') && !stem.endsWith('gu') && !stem.endsWith('qu');
}

function present(verb: VerbEntry): PersonForms {
  const { stem, ending } = parts(verb.infinitive);
  const forms = PRESENT[ending].map((end, p) => {
    let s = verb.stemChange && BOOT.includes(p) ? strongChange(stem, verb.stemChange) : stem;
    if (p === 0) s = softSpelling(s, ending);
    else if (BOOT.includes(p) && isUir(stem, ending)) s += 'y';
    return s + end;
  }) as PersonForms;
  if (verb.yoForm) forms[0] = verb.yoForm;
  return forms;
}

function presentSubjunctive(verb: VerbEntry): PersonForms {
  const { stem, ending } = parts(verb.infinitive);
  const ends = SUBJUNCTIVE[ending];

  if (verb.yoForm?.endsWith('o')) {
    const yoStem = verb.yoForm.slice(0, -1);
    return ends.map((end) => yoStem + end) as PersonForms;
  }

  return ends.map((end, p) => {
    let s: string;
    if (BOOT.includes(p)) s = verb.stemChange ? strongChange(stem, verb.stemChange) : stem;
    else s = verb.stemChange && ending === 'ir' ? weakChange(stem, verb.stemChange) : stem;
    s = ending === 'ar' ? hardSpelling(s) : softSpelling(s, ending);
    return s + end;
  }) as PersonForms;
}

function preterite(verb: VerbEntry): PersonForms {
  const { stem, ending } = parts(verb.infinitive);

  if (verb.preteriteStem) {
    const strong = verb.preteriteStem;
    return STRONG_PRETERITE.map((end, p) =>
      p === 5 && strong.endsWith('j') ? `${strong}eron` : strong + end,
    ) as PersonForms;
  }

  const vowelStem = ending !== 'ar' && VOWELS.includes(stem.at(-1) ?? '');
  return PRETERITE[ending].map((end, p) => {
    let s = stem;
    let e = end;
    if (p === 0 && ending === 'ar') s = hardSpelling(stem);
    if ((p === 2 || p === 5) && ending === 'ir' && verb.stemChange) s = weakChange(stem, verb.stemChange);
    if (vowelStem) {
      if (p === 2) e = 'yó';
      else if (p === 5) e = 'yeron';
      else if (!stem.endsWith('u') && p !== 0) e = e.replace(/^i/, 'í');
    }
    return s + e;
  }) as PersonForms;
}

function imperfect(verb: VerbEntry): PersonForms {
  const { stem, ending } = parts(verb.infinitive);
  return IMPERFECT[ending].map((end) => stem + end) as PersonForms;
}

export function pastParticiple(verb: VerbEntry): string {
  if (verb.participle) return verb.participle;
  const { stem, ending } = parts(verb.infinitive);
  if (ending === 'ar') return `${stem}ado`;
  const last = stem.at(-1) ?? '';
  return 'aeo'.includes(last) && stem.length > 0 ? `${stem}ído` : `${stem}ido`;
}

export function conjugate(verb: VerbEntry, tense: Tense): PersonForms {
  const override = verb.overrides?.[tense];
  if (override) return [...override] as PersonForms;

  switch (tense) {
    case 'present':
      return present(verb);
    case 'present_subjunctive':
      return presentSubjunctive(verb);
    case 'preterite':
      return preterite(verb);
    case 'imperfect':
      return imperfect(verb);
    case 'future':
      return FUTURE.map((end) => (verb.futureStem ?? verb.infinitive) + end) as PersonForms;
    case 'conditional':
      return CONDITIONAL.map((end) => (verb.futureStem ?? verb.infinitive) + end) as PersonForms;
    case 'present_perfect': {
      const participle = pastParticiple(verb);
      return HABER_PRESENT.map((h) => `${h} ${participle}`) as PersonForms;
    }
  }
}

export function isIrregular(verb: VerbEntry): boolean {
  return Boolean(
    verb.stemChange || verb.yoForm || verb.preteriteStem || verb.futureStem || verb.participle || verb.overrides,
  );
}

/** A short, free (no AI) note on why this verb/tense looks the way it does. */
export function explainForm(verb: VerbEntry, tense: Tense): string {
  const { stem, ending } = parts(verb.infinitive);
  const label = TENSE_LABELS[tense];
  if (verb.overrides?.[tense]) return `${verb.infinitive} is fully irregular in the ${label} — these forms are worth memorizing.`;

  const notes: string[] = [];
  if ((tense === 'present' || tense === 'present_subjunctive') && verb.yoForm)
    notes.push(`irregular yo form "${verb.yoForm}"${tense === 'present_subjunctive' ? ', which the subjunctive is built from' : ''}`);
  if ((tense === 'present' || tense === 'present_subjunctive') && verb.stemChange)
    notes.push(`stem change ${verb.stemChange.replace('>', ' → ')} in the stressed forms (not nosotros/vosotros)`);
  if (tense === 'preterite' && verb.preteriteStem)
    notes.push(`irregular stem "${verb.preteriteStem}-" with endings -e, -iste, -o, -imos, -isteis, -ieron (no accents)`);
  if (tense === 'preterite' && ending === 'ir' && verb.stemChange)
    notes.push('the stem vowel changes in él and ellos (e → i, o → u)');
  if ((tense === 'future' || tense === 'conditional') && verb.futureStem)
    notes.push(`irregular stem "${verb.futureStem}-"`);
  if (tense === 'present_perfect')
    notes.push(
      verb.participle
        ? `haber + the irregular participle "${verb.participle}"`
        : `haber (he, has, ha, hemos, habéis, han) + the participle "${pastParticiple(verb)}"`,
    );

  if (notes.length === 0) return `Regular -${ending} verb in the ${label}: stem "${stem}-" plus the ${label} endings.`;
  return `${verb.infinitive} in the ${label}: ${notes.join('; ')}.`;
}
