import { describe, expect, it } from 'vitest';
import { MIGRATIONS, currentVersion, migrate } from './migrations';
import { DatabaseSync } from './sqlite';

const tables = (db: DatabaseSync) =>
  (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map(
    (r) => r.name,
  );

describe('migrate', () => {
  it('creates the schema on a fresh database', () => {
    const db = new DatabaseSync(':memory:');
    expect(migrate(db)).toBe(MIGRATIONS.length);
    expect(currentVersion(db)).toBe(MIGRATIONS.length);
    expect(tables(db)).toEqual(
      expect.arrayContaining(['profiles', 'cards', 'reviews', 'sessions', 'ai_cache', 'usage']),
    );
  });

  it('is a no-op when already up to date', () => {
    const db = new DatabaseSync(':memory:');
    migrate(db);
    expect(migrate(db)).toBe(0);
  });
});
