import { callAnthropic } from './anthropic.js'

const MODEL = 'claude-sonnet-4-6'

export async function generateLessonFromAPI(existingLessons, onStage) {
  const lessonSummaries = existingLessons.map(l => ({
    number: l.number, title: l.title, subtitle: l.subtitle,
    concepts: Array.from(new Set(l.exercises.map(e => e.concept).filter(Boolean))),
  }))

  onStage('Picking a topic that builds on what you know...')

  const prompt = `You are creating the next lesson for a German learning app targeting a junior high school student (12-14 years old) on the A1 path toward Goethe B1.

Lessons they've already completed:
${JSON.stringify(lessonSummaries, null, 2)}

Create ONE new A1 lesson that builds naturally on these. Pick ONE coherent topic. Good candidates for what comes next: colors, days of the week, school vocabulary, basic verbs (haben, mögen), food, hobbies, telling time. Pick based on what flows best.

Return ONLY valid JSON (no markdown fences, no commentary), matching this exact schema:

{
  "id": "a1-${existingLessons.length + 1}",
  "level": "A1",
  "number": ${existingLessons.length + 1},
  "title": "German title (2-3 words max)",
  "subtitle": "Short English tagline",
  "description": "One-sentence description.",
  "grammar": [
    {"heading": "string", "body": "2-4 sentence explanation in plain English. Define grammar terms. No em dashes. Student is still learning English grammar, so explain words like 'verb' or 'article' the first time.",
     "examples": [{"de": "German", "en": "English meaning"}],
     "tip": "Optional short tip or mnemonic."}
  ],
  "exercises": [
    {"type": "multiple-choice", "prompt": "...", "options": ["a","b","c","d"], "correct": 0, "concept": "concept-id"},
    {"type": "fill-blank", "prompt": "...", "sentenceBefore": "...", "sentenceAfter": "...", "options": ["a","b","c","d"], "correct": 0, "hint": "optional", "concept": "concept-id"},
    {"type": "translate-de-en", "prompt": "Translate to English:", "german": "...", "wordBank": ["..."], "correct": ["word1","word2"], "concept": "concept-id"},
    {"type": "translate-en-de", "prompt": "Translate to German:", "english": "...", "wordBank": ["..."], "correct": ["Wort1","Wort2"], "hint": "optional", "concept": "concept-id"},
    {"type": "match-pairs", "prompt": "...", "leftHeader": "...", "rightHeader": "...", "pairs": [{"left":"a","right":"1"}], "concept": "concept-id"},
    {"type": "listen-choose", "prompt": "...", "audio": "German sentence to speak", "options": [{"text":"...","translation":"..."}], "correct": 0, "concept": "concept-id"},
    {"type": "complete-dialogue", "prompt": "...", "dialogue": [{"speaker":"Anna","line":"..."},{"speaker":"Ben","line":"... ___ ...","isBlank":true}], "options": ["a","b","c","d"], "correct": 0, "concept": "concept-id"}
  ]
}

Requirements:
- 5 to 6 grammar scenes. Last scene is a "Ready?" style transition with empty examples array.
- Exactly 10 exercises. Mix types: include at least one multiple-choice, fill-blank, translate-de-en, translate-en-de, listen-choose. Match-pairs and complete-dialogue are great too.
- Each exercise has a "concept" field with a short kebab-case id (e.g. "colors", "days-week"). Reuse ids across exercises that test the same rule.
- Build on known grammar: sein, heißen, basic pronouns, numbers. Don't introduce too many new concepts at once.
- German should be correct and natural.
- No em dashes anywhere.
- For match-pairs, pairs array should have 4 items.
- For listen-choose, options should have 3-4 items.
- For multiple-choice, options should have exactly 4 items.`

  onStage('Drafting the grammar explanations...')

  const message = await callAnthropic({
    model: MODEL,
    max_tokens: 8000,
    messages: [{ role: 'user', content: prompt }],
  })

  onStage('Writing the exercises...')

  const text = message.content.filter(b => b.type === 'text').map(b => b.text).join('').trim()
  let cleaned = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim()
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace >= 0 && lastBrace > firstBrace) cleaned = cleaned.slice(firstBrace, lastBrace + 1)

  let lesson
  try { lesson = JSON.parse(cleaned) }
  catch (e) { throw new Error('The tutor returned something I couldn\'t parse. Try again?') }

  if (!lesson.exercises || !Array.isArray(lesson.exercises) || lesson.exercises.length === 0) throw new Error('The lesson was missing exercises. Try again?')
  if (!lesson.grammar || !Array.isArray(lesson.grammar) || lesson.grammar.length === 0) throw new Error('The lesson was missing grammar. Try again?')

  return lesson
}
