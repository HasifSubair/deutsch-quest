export const DEFAULT_PROGRESS = {
  xp: 0, streakBest: 0, badges: [], lessonsCompleted: [],
  totalCorrect: 0, totalAttempts: 0, reviewsCompleted: 0,
  sprachbadCompleted: [], version: 2,
}

export async function loadProgress() {
  try {
    const res = await fetch('/api/progress')
    if (!res.ok) return { ...DEFAULT_PROGRESS }
    return await res.json()
  } catch {
    return { ...DEFAULT_PROGRESS }
  }
}

export async function saveProgress(p) {
  try {
    const res = await fetch('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function clearProgress() {
  try {
    await fetch('/api/progress', { method: 'DELETE' })
  } catch {}
}
