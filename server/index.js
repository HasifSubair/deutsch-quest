import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') })

import express from 'express'
import cors from 'cors'
import './db.js'
import lessonsRouter from './routes/lessons.js'
import progressRouter from './routes/progress.js'
import anthropicRouter from './routes/anthropic.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))
app.use(express.json({ limit: '4mb' }))

app.use('/api/lessons', lessonsRouter)
app.use('/api/progress', progressRouter)
app.use('/api/anthropic', anthropicRouter)

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
