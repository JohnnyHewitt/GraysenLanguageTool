import { describe, expect, it, vi } from 'vitest';
import { TENSES, conjugate, isIrregular, tensesUpTo } from '@glt/shared';
import type { AiClient } from '../ai/types';
import { SEED_CURRICULUM, seedCurriculum } from '../curriculum/seed';
import { openDatabase } from './database';
import { answerDrill, buildDrillSet, getVerb } from './drills';
import { createProfile } from './profiles';

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  createProfile(db, 'Tester'); // id 1, referenced by usage rows
  return db;
}

function mockAi(text = 'Think of "tuve" as "I had it".'): AiClient & { calls: number } {
  const client = {
    calls: 0,
    complete: vi.fn(async () => {
      client.calls++;
      return { text, model: 'mock-cheap', inputTokens: 40, outputTokens: 12 };
    }),
  };
  return client;
}

describe('seed verbs conjugate cleanly', () => {
  it('produces six Spanish forms for every verb and tense', () => {
    for (const verb of SEED_CURRICULUM.verbs) {
      for (const tense of TENSES) {
        const forms = conjugate(verb, tense);
        expect(forms, `${verb.infinitive} ${tense}`).toHaveLength(6);
        for (const f of forms) expect(f, `${verb.infinitive} ${tense}`).toMatch(/^[a-záéíóúüñ ]+$/);
      }
    }
  });

  it('matches known irregular seed forms', () => {
    const db = setup();
    expect(conjugate(getVerb(db, 'hacer')!, 'preterite')[2]).toBe('hizo');
    expect(conjugate(getVerb(db, 'venir')!, 'future')[0]).toBe('vendré');
    expect(conjugate(getVerb(db, 'poner')!, 'present_perfect')[2]).toBe('ha puesto');
    expect(conjugate(getVerb(db, 'saber')!, 'present_subjunctive')[0]).toBe('sepa');
    expect(conjugate(getVerb(db, 'mantener')!, 'present')[1]).toBe('mantienes');
  });
});

describe('buildDrillSet', () => {
  it('only uses tenses unlocked at the level and starts with regular verbs', () => {
    const db = setup();
    const set = buildDrillSet(db, 'A2', 10);
    expect(set).toHaveLength(10);
    expect(set.every((d) => tensesUpTo('A2').includes(d.tense))).toBe(true);
    const first = getVerb(db, set[0].infinitive)!;
    expect(isIrregular(first)).toBe(false);
    expect(isIrregular(getVerb(db, set[9].infinitive)!)).toBe(true);
  });

  it('defaults an unplaced learner to A1 present', () => {
    const set = buildDrillSet(setup(), null, 6);
    expect(set.every((d) => d.tense === 'present')).toBe(true);
  });
});

describe('answerDrill', () => {
  it('accepts the right form without explanation', async () => {
    const res = await answerDrill(setup(), null, 1, { infinitive: 'tener', tense: 'present', person: 0, answer: 'tengo' });
    expect(res).toMatchObject({ result: 'correct', expected: 'tengo' });
    expect(res!.explanation).toBeUndefined();
  });

  it('explains a miss with the full table, without AI when none is configured', async () => {
    const res = await answerDrill(setup(), null, 1, { infinitive: 'tener', tense: 'preterite', person: 0, answer: 'tení' });
    expect(res).toMatchObject({ result: 'wrong', expected: 'tuve' });
    expect(res!.explanation).toMatch(/tuv-/);
    expect(res!.table).toEqual(['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron']);
    expect(res!.aiTip).toBeUndefined();
  });

  it('adds an AI tip on a miss and serves repeats from the cache', async () => {
    const db = setup();
    const ai = mockAi();
    const req = { infinitive: 'tener', tense: 'preterite' as const, person: 0, answer: 'tení' };
    expect((await answerDrill(db, ai, 1, req))!.aiTip).toContain('tuve');
    expect((await answerDrill(db, ai, 1, req))!.aiTip).toContain('tuve');
    expect(ai.calls).toBe(1);
    const usage = db.prepare('SELECT feature, input_tokens FROM usage').all();
    expect(usage).toEqual([{ feature: 'grammar-tip', input_tokens: 40 }]);
  });

  it('still answers when the AI call fails', async () => {
    const ai: AiClient = { complete: async () => Promise.reject(new Error('down')) };
    const res = await answerDrill(setup(), ai, 1, { infinitive: 'ser', tense: 'present', person: 0, answer: 'es' });
    expect(res).toMatchObject({ result: 'wrong', expected: 'soy' });
    expect(res!.aiTip).toBeUndefined();
  });

  it('rejects unknown verbs and bad persons', async () => {
    const db = setup();
    expect(await answerDrill(db, null, 1, { infinitive: 'nope', tense: 'present', person: 0, answer: 'x' })).toBeNull();
    expect(await answerDrill(db, null, 1, { infinitive: 'ser', tense: 'present', person: 9, answer: 'x' })).toBeNull();
  });
});
