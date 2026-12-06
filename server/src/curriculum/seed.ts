import type { GrammarTopic, VerbEntry, VocabFile } from '@glt/shared';
import type { Db } from '../db/database';
import vocabA1 from './data/vocab-a1.json';
import vocabA2 from './data/vocab-a2.json';
import vocabB1 from './data/vocab-b1.json';
import vocabB2 from './data/vocab-b2.json';
import verbsData from './data/verbs.json';
import grammarData from './data/grammar.json';

export interface Curriculum {
  vocab: VocabFile[];
  verbs: VerbEntry[];
  topics: GrammarTopic[];
}

export const SEED_CURRICULUM: Curriculum = {
  vocab: [vocabA1, vocabA2, vocabB1, vocabB2] as VocabFile[],
  verbs: verbsData as VerbEntry[],
  topics: grammarData as GrammarTopic[],
};

export interface SeedCounts {
  vocab: number;
  verbs: number;
  topics: number;
}

/** Upserts the curriculum into the database. Safe to run on every start. */
export function seedCurriculum(db: Db, curriculum: Curriculum = SEED_CURRICULUM): SeedCounts {
  const upsertVocab = db.prepare(`
    INSERT INTO vocab_items (es, level, en_json, pos, gender) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(es) DO UPDATE SET level = excluded.level, en_json = excluded.en_json,
      pos = excluded.pos, gender = excluded.gender`);
  const upsertVerb = db.prepare(`
    INSERT INTO verbs (infinitive, level, en, spec_json) VALUES (?, ?, ?, ?)
    ON CONFLICT(infinitive) DO UPDATE SET level = excluded.level, en = excluded.en, spec_json = excluded.spec_json`);
  const upsertTopic = db.prepare(`
    INSERT INTO grammar_topics (id, level, tense, title, summary) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET level = excluded.level, tense = excluded.tense,
      title = excluded.title, summary = excluded.summary`);

  const counts: SeedCounts = { vocab: 0, verbs: 0, topics: 0 };
  db.exec('BEGIN');
  try {
    for (const file of curriculum.vocab) {
      for (const item of file.items) {
        upsertVocab.run(item.es, file.level, JSON.stringify(item.en), item.pos, item.gender ?? null);
        counts.vocab++;
      }
    }
    for (const verb of curriculum.verbs) {
      upsertVerb.run(verb.infinitive, verb.level, verb.en, JSON.stringify(verb));
      counts.verbs++;
    }
    for (const t of curriculum.topics) {
      upsertTopic.run(t.id, t.level, t.tense, t.title, t.summary);
      counts.topics++;
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return counts;
}
