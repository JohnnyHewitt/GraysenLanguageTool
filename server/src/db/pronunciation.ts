import { CEFR_LEVELS, type CefrLevel, type PronunciationItem } from '@glt/shared';
import type { Db } from './database';

export const DEFAULT_COUNT = 5;

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Words to say aloud: prefers words the learner has already met in vocab review,
 * then fills from the curriculum up to their level.
 */
export function pickPronunciationItems(
  db: Db,
  profileId: number,
  level: CefrLevel | null,
  count = DEFAULT_COUNT,
  random: () => number = Math.random,
): PronunciationItem[] {
  const toItem = (r: { es: string; en_json: string }) => ({ es: r.es, en: (JSON.parse(r.en_json) as string[])[0] });

  const known = db
    .prepare(
      `SELECT DISTINCT v.es, v.en_json FROM cards c JOIN vocab_items v ON v.es = c.item_id WHERE c.profile_id = ?`,
    )
    .all(profileId) as { es: string; en_json: string }[];
  const picked = shuffle(known, random).slice(0, count).map(toItem);
  if (picked.length >= count) return picked;

  const levels = CEFR_LEVELS.slice(0, CEFR_LEVELS.indexOf(level ?? 'A1') + 1);
  const pool = db
    .prepare(`SELECT es, en_json FROM vocab_items WHERE level IN (${levels.map(() => '?').join(',')})`)
    .all(...levels) as { es: string; en_json: string }[];
  const have = new Set(picked.map((p) => p.es));
  const fill = shuffle(
    pool.filter((r) => !have.has(r.es)),
    random,
  )
    .slice(0, count - picked.length)
    .map(toItem);
  return [...picked, ...fill];
}
