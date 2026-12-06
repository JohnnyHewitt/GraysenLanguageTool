import {
  CEFR_LEVELS,
  addDays,
  checkAnswer,
  pickFeedback,
  QUALITY,
  schedule,
  type CardDirection,
  type CefrLevel,
  type PartOfSpeech,
  type ReviewCard,
  type SubmitAnswerResponse,
} from '@glt/shared';
import type { Db } from './database';
import { startOfDaySql, toSqlDate } from './time';

/** New words introduced per profile per day. */
export const NEW_PER_DAY = 10;
/** Maximum cards returned in one review queue. */
export const QUEUE_SIZE = 20;
/** A word's English→Spanish card is unlocked after this many successful Spanish→English reviews. */
export const REVERSE_AFTER_REPS = 2;

interface CardRow {
  id: number;
  profile_id: number;
  item_id: string;
  direction: CardDirection;
  ease: number;
  interval_days: number;
  repetitions: number;
  due_at: string;
  es: string;
  en_json: string;
  pos: PartOfSpeech;
  gender: 'm' | 'f' | null;
  level: CefrLevel;
  review_count: number;
}

const CARD_SELECT = `
  SELECT c.*, v.es, v.en_json, v.pos, v.gender, v.level,
    (SELECT COUNT(*) FROM reviews r WHERE r.card_id = c.id) AS review_count
  FROM cards c JOIN vocab_items v ON v.es = c.item_id`;

function toReviewCard(row: CardRow): ReviewCard {
  const en = JSON.parse(row.en_json) as string[];
  return {
    cardId: row.id,
    direction: row.direction,
    prompt: row.direction === 'es-en' ? row.es : en[0],
    pos: row.pos,
    gender: row.gender,
    level: row.level,
    isNew: row.review_count === 0,
  };
}

function levelsUpTo(level: CefrLevel | null): CefrLevel[] {
  return CEFR_LEVELS.slice(0, CEFR_LEVELS.indexOf(level ?? 'A1') + 1);
}

/** Adds up to today's remaining allowance of new words, lowest level first. Returns the number added. */
export function introduceNewCards(db: Db, profileId: number, level: CefrLevel | null, now: Date): number {
  const createdToday = (
    db
      .prepare("SELECT COUNT(*) AS n FROM cards WHERE profile_id = ? AND direction = 'es-en' AND created_at >= ?")
      .get(profileId, startOfDaySql(now)) as { n: number }
  ).n;
  const allowance = NEW_PER_DAY - createdToday;
  if (allowance <= 0) return 0;

  const levels = levelsUpTo(level);
  const items = db
    .prepare(
      `SELECT es FROM vocab_items v
       WHERE v.level IN (${levels.map(() => '?').join(',')})
         AND NOT EXISTS (SELECT 1 FROM cards c WHERE c.profile_id = ? AND c.item_id = v.es)
       ORDER BY CASE v.level WHEN 'A1' THEN 1 WHEN 'A2' THEN 2 WHEN 'B1' THEN 3 ELSE 4 END, v.rowid
       LIMIT ?`,
    )
    .all(...levels, profileId, allowance) as { es: string }[];

  const insert = db.prepare(
    "INSERT INTO cards (profile_id, item_id, direction, due_at, created_at) VALUES (?, ?, 'es-en', ?, ?)",
  );
  for (const { es } of items) insert.run(profileId, es, toSqlDate(now), toSqlDate(now));
  return items.length;
}

export function getReviewQueue(db: Db, profileId: number, level: CefrLevel | null, now: Date): ReviewCard[] {
  introduceNewCards(db, profileId, level, now);
  const rows = db
    .prepare(`${CARD_SELECT} WHERE c.profile_id = ? AND c.due_at <= ? ORDER BY c.due_at, c.id LIMIT ?`)
    .all(profileId, toSqlDate(now), QUEUE_SIZE) as unknown as CardRow[];
  return rows.map(toReviewCard);
}

export function submitAnswer(
  db: Db,
  profileId: number,
  cardId: number,
  answer: string,
  now: Date,
  random: () => number = Math.random,
): SubmitAnswerResponse | null {
  const row = db.prepare(`${CARD_SELECT} WHERE c.id = ? AND c.profile_id = ?`).get(cardId, profileId) as unknown as
    | CardRow
    | undefined;
  if (!row) return null;

  const en = JSON.parse(row.en_json) as string[];
  const accepted = row.direction === 'es-en' ? en : [row.es];
  const check = checkAnswer(answer, accepted, row.direction === 'es-en' ? 'en' : 'es');

  const next = schedule(
    { ease: row.ease, intervalDays: row.interval_days, repetitions: row.repetitions },
    QUALITY[check.result],
  );
  const nextDueAt = toSqlDate(addDays(now, next.intervalDays));

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE cards SET ease = ?, interval_days = ?, repetitions = ?, due_at = ? WHERE id = ?').run(
      next.ease,
      next.intervalDays,
      next.repetitions,
      nextDueAt,
      cardId,
    );
    db.prepare('INSERT INTO reviews (card_id, grade, answer, reviewed_at) VALUES (?, ?, ?, ?)').run(
      cardId,
      QUALITY[check.result],
      answer,
      toSqlDate(now),
    );
    if (row.direction === 'es-en' && next.repetitions >= REVERSE_AFTER_REPS) {
      db.prepare(
        "INSERT OR IGNORE INTO cards (profile_id, item_id, direction, due_at, created_at) VALUES (?, ?, 'en-es', ?, ?)",
      ).run(profileId, row.item_id, toSqlDate(now), toSqlDate(now));
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    result: check.result,
    feedback: pickFeedback(check.result, random),
    expected: check.result === 'wrong' ? accepted[0] : check.matched,
    accepted,
    nextDueAt,
  };
}
