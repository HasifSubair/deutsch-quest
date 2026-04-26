# DeutschQuest

A German learning app that takes you from absolute beginner (A1) through to B1 on the Goethe track. Structured lessons cover grammar, vocabulary, and exercises — and once you finish the built-in content, Claude generates new lessons that pick up exactly where you left off. Includes **Sprachbad**, a free-conversation immersion mode where you practice real German with an AI partner.

## Screenshots

![Home screen](docs/screenshots/home_screen.png)
*Home screen with lesson card and stats*

![Exercise with instant feedback](docs/screenshots/exercise.png)
*Exercise with instant feedback*

![Sprachbad — free conversation with an AI partner](docs/screenshots/sprachbad.png)
*Sprachbad — free conversation with an AI partner*

![Tutor chat](docs/screenshots/your_tutor.png)
*Tutor chat — ask anything about the current lesson*

## Setup

```bash
cp .env.example .env      # fill in ANTHROPIC_API_KEY and CLAUDE_MODEL
npm install
cd server && npm install && cd ..
npm run dev               # starts both backend (port 3001) and frontend (port 5173)
```

### API key

1. Copy `.env.example` to `.env`
2. Paste your key from [console.anthropic.com](https://console.anthropic.com): `ANTHROPIC_API_KEY=sk-ant-...`
3. Set `CLAUDE_MODEL` to the model you want (default: `claude-sonnet-4-6`)
4. `.env` is git-ignored — never commit it

The API key lives on the backend only. The frontend never touches it.

## Folder layout

```text
server/
  index.js               Express server (port 3001)
  db.js                  SQLite setup (better-sqlite3)
  deutsch-quest.db       Pre-seeded database — lessons 1-8 included
  fixtures/lessons.json  Canonical lesson data (used by seed.js to rebuild DB)
  seed.js                One-off script to reset static lessons: node server/seed.js
  routes/
    lessons.js           GET /api/lessons, POST /api/lessons
    progress.js          GET/PUT/DELETE /api/progress
    anthropic.js         POST /api/anthropic/messages (proxies to Anthropic, key stays server-side)

src/
  App.jsx                Root component — all state, handlers, view router
  main.jsx               React entry point
  design/                Color tokens (tokens.js) and global CSS (GlobalStyles.jsx)
  lib/                   Helpers: storage, levels, speech, utils, lesson generation, Anthropic fetch wrapper
  components/            Shared UI: Header, BigButton, AskTutorDrawer, AskTutorFab, overlays
  data/badges.js         Static badge definitions
  concepts/              CONCEPTS dictionary used in the results review panel
  views/                 Top-level screens: HomeView, GrammarView, ResultsView, BadgesView
  views/exercise/        ExerciseView orchestrator, per-type renderers, helpers
  sprachbad/             Immersion mode: scene list, chat view, home/results screens, API calls
archive/
  deutsch-quest.jsx      Original single-file source kept for reference
```

## Adding a new lesson

New lessons beyond the initial 8 are generated automatically by the app (via the "Generate next lesson" button on the home screen). Generated lessons are stored in the local SQLite database and never leave your machine.

To add a lesson manually, POST to the API directly or add it to `server/fixtures/lessons.json` and run:

```bash
node server/seed.js
```

## Database

`server/deutsch-quest.db` ships pre-populated with lessons 1–8. Your progress and any generated lessons are stored in the same file and are ignored by git after the initial commit (`git update-index --skip-worktree server/deutsch-quest.db`), so they never get published.

To reset everything back to a clean state:

```bash
# In the app: tap "Reset all progress" on the home screen
# Or directly:
curl -X DELETE http://localhost:3001/api/progress
```
