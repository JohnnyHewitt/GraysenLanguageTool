import { createApp } from './app';
import { seedCurriculum } from './curriculum/seed';
import { openDatabase } from './db/database';

const port = Number(process.env.PORT ?? 3001);
const dbPath = process.env.DB_PATH ?? 'data/glt.db';

const db = openDatabase(dbPath);
const seeded = seedCurriculum(db);
console.log(`Curriculum loaded: ${seeded.vocab} words, ${seeded.verbs} verbs, ${seeded.topics} topics`);

createApp(db).listen(port, () => {
  console.log(`Server listening on http://localhost:${port} (db: ${dbPath})`);
});
