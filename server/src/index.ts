import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFoundryAi, loadFoundryConfig } from './ai/foundry';
import { createApp } from './app';
import { seedCurriculum } from './curriculum/seed';
import { openDatabase } from './db/database';
import type { AiStatus } from './routes/ai';

const port = Number(process.env.PORT ?? 3001);
const dbPath = process.env.DB_PATH ?? 'data/glt.db';
// server/dist/index.js (or server/src/index.ts in dev) → <root>/client/dist
const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

const db = openDatabase(dbPath);
const seeded = seedCurriculum(db);
console.log(`Curriculum loaded: ${seeded.vocab} words, ${seeded.verbs} verbs, ${seeded.topics} topics`);

const foundry = loadFoundryConfig(process.env);
const ai = foundry.ok ? createFoundryAi(foundry.config) : null;
const aiStatus: AiStatus = foundry.ok
  ? { configured: true, resource: foundry.config.resource, models: foundry.config.models }
  : { configured: false, missing: foundry.missing, error: foundry.error };

if (foundry.ok) {
  const { resource, models } = foundry.config;
  console.log(`AI: Foundry resource "${resource}" (cheap: ${models.cheap}, strong: ${models.strong})`);
} else {
  console.log(
    `AI disabled — ${foundry.error ?? `missing ${foundry.missing.join(', ')}`}. Rule-based features still work.`,
  );
}

const serveClient = existsSync(path.join(clientDir, 'index.html'));
createApp(db, { ai, aiStatus, clientDir: serveClient ? clientDir : null }).listen(port, () => {
  console.log(
    `Server listening on http://localhost:${port} (db: ${dbPath}${serveClient ? `, web app: ${clientDir}` : ''})`,
  );
});
