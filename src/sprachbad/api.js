import { callAnthropic } from '../lib/anthropic.js'

const MODEL = 'claude-sonnet-4-6'

function extractJSON(raw) {
  let cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
  const fb = cleaned.indexOf('{')
  const lb = cleaned.lastIndexOf('}')
  if (fb < 0 || lb <= fb) throw new Error('No JSON object found in response')
  cleaned = cleaned.slice(fb, lb + 1)

  try {
    return JSON.parse(cleaned)
  } catch {
    // Progressive trim: walk backward from last } until valid JSON found
    for (let end = lb; end > fb; end--) {
      try { return JSON.parse(cleaned.slice(0, end - fb + 1)) } catch { /* keep trying */ }
    }
    throw new Error('JSON parse failed after progressive trim')
  }
}

async function apiPost(body) {
  const message = await callAnthropic(body)
  const txt = message.content.filter(b => b.type === 'text').map(b => b.text).join('').trim()
  if (!txt) throw new Error('Empty response from API')
  return txt
}

/**
 * Send one conversation turn to the AI and get back reply + judgment + rating.
 *
 * @param {object} scene   - The active scene object
 * @param {Array}  history - Full message array including the just-sent user message
 * @param {string} text    - The user's message text (for prompt clarity)
 * @param {number} exchangeCount - Current exchange count (after incrementing)
 * @returns {{ reply: string, judgment: object, rating: object, end: boolean }}
 */
export async function conversationTurn(scene, history, text, exchangeCount) {
  const shouldEnd = exchangeCount >= scene.maxExchanges
  const canEnd = exchangeCount >= scene.minExchanges

  const systemPrompt = `You are ${scene.character}.

Scene: ${scene.setup}
Goal: ${scene.goal}

You are talking to a German learner. Their baseline is A1 level (basic greetings, pronouns, sein, heißen, haben, mögen, numbers 0-100, days, colors, family, school, food, drinks, simple present-tense sentences, mein/meine, ein/eine, der/die/das).

RULES for YOUR reply (the "reply" field):
- Reply ONLY in German. Match the student's level: if they speak A1, reply in A1. If A2+, you can use slightly richer German back.
- Keep replies SHORT: 1-2 sentences, usually ending with a question.
- Stay in character as ${scene.character}.
- Do NOT correct grammar in your reply. A separate field handles that.
- No em dashes.
- ${shouldEnd ? 'FINAL exchange: say goodbye (Tschüss / Bis bald) and set end: true.' : canEnd ? 'You can continue with a question OR end naturally.' : 'Continue with a question to make progress toward your goal.'}

RULES for JUDGING the student's message: "${text}"

ACCEPT (ok: true): minor spelling typos (extra/swapped/missing letters, e.g. "Sier" for "Sie"), missing umlauts (ae/oe/ue), lowercase nouns, short but valid answers, valid alternate phrasings.

FLAG (ok: false): non-existent German words (e.g. "ziegen" is not a word), wrong question or connector words that change meaning (e.g. "wenn" instead of "wann"), wrong auxiliary verb, verb conjugation errors that would confuse a native speaker, word used from the completely wrong word class.

When flagging, identify EVERY significant error in the message. Fill in:
- errorType: short label for the primary error (e.g. "wrong question word", "non-existent word")
- errorExplanation: one plain-English sentence per error, covering ALL significant errors (2-4 sentences). For non-existent or wrong words, name what the student was likely trying to say and give the correct German word or form (e.g. "You were probably going for 'umziehen' — past tense: 'Wann sind Sie hier eingezogen?'")
- corrected: a FULLY corrected version of the entire message, fixing every error
- highlightWrong: the single most important wrong substring exactly as the student wrote it
- highlightRight: the correct replacement for that one substring only

RULES for RATING the student's message (the "rating" field):

Rate the German sophistication on this scale:
- "A1" = simple present-tense sentences, basic vocab, subject + verb + object, maybe one clause. E.g. "Ich heiße Hasif." / "Ich komme aus Berlin."
- "A2" = uses past tense (war, hatte, perfekt with haben/sein), modal verbs (können, wollen, müssen), simple subordinate clauses with weil or dass, more varied vocab.
- "B1" = multiple connected clauses, comfortable past narratives, relative clauses (der/die/das as connectors), subjunctive for politeness (würde, hätte), wider vocab.
- "B2" = complex sentence structures, passive voice, Konjunktiv II in argument, idiomatic expressions, abstract topics.
- "C1" = near-native flow, nuanced connectors (dennoch, allerdings, beziehungsweise), advanced vocab, stylistic variation.

For the "aspirationalNextLevel" field: show a natural way the same IDEA could be expressed at ONE level higher. If rated A1, show an A2 version. If A2, show B1. Etc. For C1, show a refined C1 variant rather than C2. Keep it the same meaning, just richer grammar/vocab. Include a short "nextLevelLabel" like "A2" and a 1-sentence "nextLevelNote" explaining WHAT is richer about it (e.g. "This uses the past tense 'war' and a weil-clause").

If the student's answer is just "Ja" / "Nein" / a single word, give a reasonable A1 rating and show what a fuller answer at A2 would look like.`

  const conversationLog = history.slice(0, -1)
    .map(m => `${m.role === 'assistant' ? scene.character.split(',')[0] : 'Student'}: ${m.content}`)
    .join('\n')

  const userContent = `${systemPrompt}

Conversation so far:
${conversationLog}

Student's latest: ${text}

Respond with ONLY this JSON object, no other text, no markdown fences:
{"reply":"...","judgment":{"ok":true,"errorType":"","errorExplanation":"","corrected":"","highlightWrong":"","highlightRight":""},"rating":{"level":"A1","aspirationalNextLevel":"","nextLevelLabel":"A2","nextLevelNote":""},"end":false}`

  const txt = await apiPost({
    model: MODEL,
    max_tokens: 2000,
    messages: [{ role: 'user', content: userContent }],
  })

  const parsed = extractJSON(txt)
  return {
    reply: parsed.reply?.trim() || '',
    judgment: parsed.judgment || null,
    rating: parsed.rating || null,
    end: !!(parsed.end || shouldEnd),
  }
}

/**
 * Generate a custom scene from a free-text situation description.
 *
 * @param {string} situation - User's description of the desired scenario
 * @returns {object} Scene object with id, title, emoji, difficulty, setup, character, goal, opener, minExchanges, maxExchanges
 */
export async function generateCustomScene(situation) {
  const prompt = `A German learner wants to roleplay a custom scene. They described the situation:

"${situation}"

Create a scene definition. Return ONLY this JSON, no other text, no markdown fences:
{
  "id": "custom-<short-slug>",
  "title": "<German title, 2-4 words>",
  "emoji": "<one relevant emoji>",
  "difficulty": 2,
  "setup": "<one-sentence German description of the situation>",
  "character": "<brief English description of who the learner is talking to: name, role, tone. Keep it one sentence>",
  "goal": "<one sentence in English describing what the character is trying to accomplish in the conversation>",
  "opener": "<the character's FIRST German line to the learner, 1-2 sentences, appropriate to the situation. Use Sie or du based on context>",
  "minExchanges": 5,
  "maxExchanges": 20
}

Keep the German at A2 level (not too hard, not too easy). The character should sound natural for the situation. No em dashes anywhere.`

  const txt = await apiPost({
    model: MODEL,
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }],
  })

  const scene = extractJSON(txt)
  if (!scene.opener || !scene.character || !scene.goal) throw new Error('Scene missing required fields')

  return {
    ...scene,
    minExchanges: scene.minExchanges || 5,
    maxExchanges: Math.min(scene.maxExchanges || 20, 20),
    emoji: scene.emoji || '💬',
    difficulty: scene.difficulty || 2,
    isCustom: true,
  }
}
