import { C } from '../../design/tokens.js'

export function chStyle(sel, corr, checked) {
  let b = C.border, g = C.bgSoft
  if (checked && sel && corr)       { b = C.green; g = '#E3F0E6' }
  else if (checked && sel && !corr) { b = C.red;   g = '#FCEAE7' }
  else if (checked && corr)         { b = C.green; g = '#E3F0E6' }
  else if (sel)                     { b = C.ink;   g = C.bg }
  return { b, g }
}

const SHUFFLED_TYPES = new Set(['multiple-choice', 'fill-blank', 'listen-choose', 'formality', 'complete-dialogue'])

export function shuffleExercise(ex) {
  if (!SHUFFLED_TYPES.has(ex.type) || !ex.options?.length) return ex
  const indices = ex.options.map((_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]]
  }
  return { ...ex, options: indices.map(i => ex.options[i]), correct: indices.indexOf(ex.correct) }
}

export function exLabel(type) {
  return {
    'multiple-choice':   'Choose one',
    'fill-blank':        'Fill the blank',
    'translate-de-en':   'Translate → English',
    'translate-en-de':   'Translate → German',
    'match-pairs':       'Match the pairs',
    'listen-choose':     'Listen carefully',
    'formality':         'Formal or casual?',
    'complete-dialogue': 'Complete the dialogue',
  }[type] || 'Exercise'
}
