/**
 * One-off seed script — run manually if you need to reset the static lessons.
 * Usage: node server/seed.js
 *
 * This is NOT run automatically at startup. The shipped deutsch-quest.db
 * already contains lessons 1-8. Only run this to rebuild from JSON fixtures.
 */
import { db } from './db.js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const fixturesPath = join(__dirname, 'fixtures', 'lessons.json')

let lessons
try {
  lessons = JSON.parse(readFileSync(fixturesPath, 'utf-8'))
} catch {
  console.error('No fixtures found at server/fixtures/lessons.json')
  process.exit(1)
}

const upsert = db.prepare(`
  INSERT OR REPLACE INTO lessons (id, number, level, title, subtitle, description, grammar, exercises, is_generated)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
`)

db.transaction(() => {
  for (const l of lessons) {
    upsert.run(l.id, l.number, l.level, l.title, l.subtitle, l.description || '',
      JSON.stringify(l.grammar), JSON.stringify(l.exercises))
  }
})()

console.log(`Seeded ${lessons.length} lessons.`)
