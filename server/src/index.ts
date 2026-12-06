import { createApp } from './app';
import { openDatabase } from './db/database';

const port = Number(process.env.PORT ?? 3001);
const dbPath = process.env.DB_PATH ?? 'data/glt.db';

const db = openDatabase(dbPath);

createApp(db).listen(port, () => {
  console.log(`Server listening on http://localhost:${port} (db: ${dbPath})`);
});
