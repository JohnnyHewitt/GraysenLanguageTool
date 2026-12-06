import { createRequire } from 'node:module';
import type * as Sqlite from 'node:sqlite';

// Vite 5 (used by Vitest) can't resolve the `node:sqlite` builtin, so load it at runtime instead.
const require = createRequire(import.meta.url);

export const { DatabaseSync } = require('node:sqlite') as typeof Sqlite;
export type DatabaseSync = Sqlite.DatabaseSync;
