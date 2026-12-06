import type { CefrLevel, Profile } from '@glt/shared';
import type { Db } from './database';

interface ProfileRow {
  id: number;
  name: string;
  level: CefrLevel | null;
  streak_count: number;
  last_session_date: string | null;
  created_at: string;
}

const toProfile = (r: ProfileRow): Profile => ({
  id: r.id,
  name: r.name,
  level: r.level,
  streakCount: r.streak_count,
  lastSessionDate: r.last_session_date,
  createdAt: r.created_at,
});

export function listProfiles(db: Db): Profile[] {
  const rows = db.prepare('SELECT * FROM profiles ORDER BY name').all() as unknown as ProfileRow[];
  return rows.map(toProfile);
}

export function getProfile(db: Db, id: number): Profile | null {
  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id) as unknown as ProfileRow | undefined;
  return row ? toProfile(row) : null;
}

export function findProfileByName(db: Db, name: string): Profile | null {
  const row = db.prepare('SELECT * FROM profiles WHERE name = ?').get(name.trim()) as unknown as
    | ProfileRow
    | undefined;
  return row ? toProfile(row) : null;
}

export function setProfileLevel(db: Db, id: number, level: CefrLevel): Profile | null {
  db.prepare('UPDATE profiles SET level = ? WHERE id = ?').run(level, id);
  return getProfile(db, id);
}

export function createProfile(db: Db, name: string): Profile {
  const result = db.prepare('INSERT INTO profiles (name) VALUES (?)').run(name.trim());
  return getProfile(db, Number(result.lastInsertRowid))!;
}
