import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

function rowToLesson(row) {
  return {
    id: row.id,
    number: row.number,
    level: row.level,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    grammar: JSON.parse(row.grammar),
    exercises: JSON.parse(row.exercises),
    isGenerated: row.is_generated === 1,
  }
}

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM lessons ORDER BY number').all()
  res.json(rows.map(rowToLesson))
})

router.post('/', (req, res) => {
  const l = req.body
  if (!l.id || !l.exercises || !l.grammar) return res.status(400).json({ error: 'Invalid lesson' })
  db.prepare(`
    INSERT OR REPLACE INTO lessons (id, number, level, title, subtitle, description, grammar, exercises, is_generated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(l.id, l.number, l.level, l.title, l.subtitle, l.description || '', JSON.stringify(l.grammar), JSON.stringify(l.exercises))
  res.json({ ok: true })
})

export default router
