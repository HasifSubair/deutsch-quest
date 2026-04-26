import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, 'deutsch-quest.db')

export const db = new Database(DB_PATH)

db.exec(`
  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    number INTEGER,
    level TEXT,
    title TEXT,
    subtitle TEXT,
    description TEXT,
    grammar TEXT,
    exercises TEXT,
    is_generated INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL
  );
`)
