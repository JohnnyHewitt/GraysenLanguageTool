import { describe, expect, it } from 'vitest';
import type { PersonForms, Tense, VerbEntry } from './curriculum';
import { conjugate, explainForm, isIrregular, pastParticiple } from './conjugate';

const v = (infinitive: string, extra: Partial<VerbEntry> = {}): VerbEntry => ({
  infinitive,
  en: '',
  level: 'A1',
  ...extra,
});

const cases: [VerbEntry, Tense, PersonForms][] = [
  // Regular verbs
  [v('hablar'), 'present', ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan']],
  [v('comer'), 'present', ['como', 'comes', 'come', 'comemos', 'coméis', 'comen']],
  [v('vivir'), 'present', ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven']],
  [v('hablar'), 'preterite', ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron']],
  [v('comer'), 'preterite', ['comí', 'comiste', 'comió', 'comimos', 'comisteis', 'comieron']],
  [v('hablar'), 'imperfect', ['hablaba', 'hablabas', 'hablaba', 'hablábamos', 'hablabais', 'hablaban']],
  [v('vivir'), 'imperfect', ['vivía', 'vivías', 'vivía', 'vivíamos', 'vivíais', 'vivían']],
  [v('hablar'), 'future', ['hablaré', 'hablarás', 'hablará', 'hablaremos', 'hablaréis', 'hablarán']],
  [v('comer'), 'conditional', ['comería', 'comerías', 'comería', 'comeríamos', 'comeríais', 'comerían']],
  [v('vivir'), 'present_perfect', ['he vivido', 'has vivido', 'ha vivido', 'hemos vivido', 'habéis vivido', 'han vivido']],
  [v('hablar'), 'present_subjunctive', ['hable', 'hables', 'hable', 'hablemos', 'habléis', 'hablen']],
  [v('comer'), 'present_subjunctive', ['coma', 'comas', 'coma', 'comamos', 'comáis', 'coman']],

  // Stem changers
  [v('pensar', { stemChange: 'e>ie' }), 'present', ['pienso', 'piensas', 'piensa', 'pensamos', 'pensáis', 'piensan']],
  [v('volver', { stemChange: 'o>ue' }), 'present', ['vuelvo', 'vuelves', 'vuelve', 'volvemos', 'volvéis', 'vuelven']],
  [v('jugar', { stemChange: 'u>ue' }), 'present', ['juego', 'juegas', 'juega', 'jugamos', 'jugáis', 'juegan']],
  [v('pedir', { stemChange: 'e>i' }), 'present', ['pido', 'pides', 'pide', 'pedimos', 'pedís', 'piden']],
  [v('dormir', { stemChange: 'o>ue' }), 'preterite', ['dormí', 'dormiste', 'durmió', 'dormimos', 'dormisteis', 'durmieron']],
  [v('pedir', { stemChange: 'e>i' }), 'preterite', ['pedí', 'pediste', 'pidió', 'pedimos', 'pedisteis', 'pidieron']],
  [v('dormir', { stemChange: 'o>ue' }), 'present_subjunctive', ['duerma', 'duermas', 'duerma', 'durmamos', 'durmáis', 'duerman']],
  [v('sugerir', { stemChange: 'e>ie' }), 'present_subjunctive', ['sugiera', 'sugieras', 'sugiera', 'sugiramos', 'sugiráis', 'sugieran']],
  [v('pensar', { stemChange: 'e>ie' }), 'present_subjunctive', ['piense', 'pienses', 'piense', 'pensemos', 'penséis', 'piensen']],
  [v('volver', { stemChange: 'o>ue' }), 'present_subjunctive', ['vuelva', 'vuelvas', 'vuelva', 'volvamos', 'volváis', 'vuelvan']],

  // Spelling changes
  [v('buscar'), 'preterite', ['busqué', 'buscaste', 'buscó', 'buscamos', 'buscasteis', 'buscaron']],
  [v('pagar'), 'preterite', ['pagué', 'pagaste', 'pagó', 'pagamos', 'pagasteis', 'pagaron']],
  [v('empezar', { stemChange: 'e>ie' }), 'preterite', ['empecé', 'empezaste', 'empezó', 'empezamos', 'empezasteis', 'empezaron']],
  [v('jugar', { stemChange: 'u>ue' }), 'preterite', ['jugué', 'jugaste', 'jugó', 'jugamos', 'jugasteis', 'jugaron']],
  [v('buscar'), 'present_subjunctive', ['busque', 'busques', 'busque', 'busquemos', 'busquéis', 'busquen']],
  [v('empezar', { stemChange: 'e>ie' }), 'present_subjunctive', ['empiece', 'empieces', 'empiece', 'empecemos', 'empecéis', 'empiecen']],
  [v('conocer'), 'present', ['conozco', 'conoces', 'conoce', 'conocemos', 'conocéis', 'conocen']],
  [v('conocer'), 'present_subjunctive', ['conozca', 'conozcas', 'conozca', 'conozcamos', 'conozcáis', 'conozcan']],
  [v('convencer'), 'present', ['convenzo', 'convences', 'convence', 'convencemos', 'convencéis', 'convencen']],
  [v('exigir'), 'present', ['exijo', 'exiges', 'exige', 'exigimos', 'exigís', 'exigen']],
  [v('elegir', { stemChange: 'e>i' }), 'present', ['elijo', 'eliges', 'elige', 'elegimos', 'elegís', 'eligen']],
  [v('elegir', { stemChange: 'e>i' }), 'present_subjunctive', ['elija', 'elijas', 'elija', 'elijamos', 'elijáis', 'elijan']],
  [v('seguir', { stemChange: 'e>i' }), 'present', ['sigo', 'sigues', 'sigue', 'seguimos', 'seguís', 'siguen']],
  [v('seguir', { stemChange: 'e>i' }), 'present_subjunctive', ['siga', 'sigas', 'siga', 'sigamos', 'sigáis', 'sigan']],
  [v('construir'), 'present', ['construyo', 'construyes', 'construye', 'construimos', 'construís', 'construyen']],
  [v('construir'), 'preterite', ['construí', 'construiste', 'construyó', 'construimos', 'construisteis', 'construyeron']],
  [v('construir'), 'present_subjunctive', ['construya', 'construyas', 'construya', 'construyamos', 'construyáis', 'construyan']],
  [v('leer'), 'preterite', ['leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron']],
  [v('leer'), 'present_perfect', ['he leído', 'has leído', 'ha leído', 'hemos leído', 'habéis leído', 'han leído']],

  // Irregular metadata
  [v('tener', { stemChange: 'e>ie', yoForm: 'tengo', preteriteStem: 'tuv', futureStem: 'tendr' }), 'present', ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen']],
  [v('tener', { stemChange: 'e>ie', yoForm: 'tengo', preteriteStem: 'tuv', futureStem: 'tendr' }), 'preterite', ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron']],
  [v('tener', { stemChange: 'e>ie', yoForm: 'tengo', preteriteStem: 'tuv', futureStem: 'tendr' }), 'future', ['tendré', 'tendrás', 'tendrá', 'tendremos', 'tendréis', 'tendrán']],
  [v('tener', { stemChange: 'e>ie', yoForm: 'tengo', preteriteStem: 'tuv', futureStem: 'tendr' }), 'present_subjunctive', ['tenga', 'tengas', 'tenga', 'tengamos', 'tengáis', 'tengan']],
  [v('decir', { stemChange: 'e>i', yoForm: 'digo', preteriteStem: 'dij', futureStem: 'dir', participle: 'dicho' }), 'present', ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen']],
  [v('decir', { stemChange: 'e>i', yoForm: 'digo', preteriteStem: 'dij', futureStem: 'dir', participle: 'dicho' }), 'preterite', ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron']],
  [v('decir', { stemChange: 'e>i', yoForm: 'digo', preteriteStem: 'dij', futureStem: 'dir', participle: 'dicho' }), 'conditional', ['diría', 'dirías', 'diría', 'diríamos', 'diríais', 'dirían']],
  [v('traer', { yoForm: 'traigo', preteriteStem: 'traj' }), 'preterite', ['traje', 'trajiste', 'trajo', 'trajimos', 'trajisteis', 'trajeron']],
  [v('traer', { yoForm: 'traigo', preteriteStem: 'traj' }), 'present_perfect', ['he traído', 'has traído', 'ha traído', 'hemos traído', 'habéis traído', 'han traído']],
  [v('saber', { yoForm: 'sé', preteriteStem: 'sup', futureStem: 'sabr' }), 'present', ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben']],
  [v('ir', { overrides: { imperfect: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'] } }), 'future', ['iré', 'irás', 'irá', 'iremos', 'iréis', 'irán']],
  [v('ir', {}), 'present_perfect', ['he ido', 'has ido', 'ha ido', 'hemos ido', 'habéis ido', 'han ido']],
  [v('estar', { preteriteStem: 'estuv' }), 'preterite', ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron']],
];

describe('conjugate', () => {
  it.each(cases.map(([verb, tense, forms]) => [verb.infinitive, tense, verb, forms] as const))(
    '%s · %s',
    (_name, tense, verb, forms) => {
      expect(conjugate(verb, tense)).toEqual(forms);
    },
  );

  it('uses overrides when present', () => {
    const ser = v('ser', { overrides: { present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] } });
    expect(conjugate(ser, 'present')).toEqual(['soy', 'eres', 'es', 'somos', 'sois', 'son']);
    expect(conjugate(ser, 'future')[0]).toBe('seré');
  });
});

describe('pastParticiple', () => {
  it('handles regular, accented, and irregular participles', () => {
    expect(pastParticiple(v('hablar'))).toBe('hablado');
    expect(pastParticiple(v('comer'))).toBe('comido');
    expect(pastParticiple(v('leer'))).toBe('leído');
    expect(pastParticiple(v('construir'))).toBe('construido');
    expect(pastParticiple(v('hacer', { participle: 'hecho' }))).toBe('hecho');
  });
});

describe('isIrregular / explainForm', () => {
  it('distinguishes regular from irregular verbs', () => {
    expect(isIrregular(v('hablar'))).toBe(false);
    expect(isIrregular(v('tener', { yoForm: 'tengo' }))).toBe(true);
  });

  it('explains the relevant irregularity', () => {
    expect(explainForm(v('hablar'), 'present')).toMatch(/Regular -ar/);
    expect(explainForm(v('tener', { yoForm: 'tengo', stemChange: 'e>ie' }), 'present')).toMatch(/tengo.*e → ie/);
    expect(explainForm(v('tener', { preteriteStem: 'tuv' }), 'preterite')).toMatch(/tuv-/);
    expect(explainForm(v('ser', { overrides: { present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] } }), 'present')).toMatch(
      /fully irregular/,
    );
  });
});
