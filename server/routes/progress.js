import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

const DEFAULT_PROGRESS = {
  xp: 0, streakBest: 0, badges: [], lessonsCompleted: [],
  totalCorrect: 0, totalAttempts: 0, reviewsCompleted: 0,
  sprachbadCompleted: [], version: 2,
}

router.get('/', (req, res) => {
  const row = db.prepare('SELECT data FROM progress WHERE id = 1').get()
  if (!row) return res.json({ ...DEFAULT_PROGRESS })
  try {
    res.json({ ...DEFAULT_PROGRESS, ...JSON.parse(row.data) })
  } catch {
    res.json({ ...DEFAULT_PROGRESS })
  }
})

router.put('/', (req, res) => {
  db.prepare('INSERT OR REPLACE INTO progress (id, data) VALUES (1, ?)').run(JSON.stringify(req.body))
  res.json({ ok: true })
})

router.delete('/', (req, res) => {
  db.prepare('DELETE FROM progress WHERE id = 1').run()
  db.prepare('DELETE FROM lessons WHERE is_generated = 1').run()
  res.json({ ok: true })
})

export default router
