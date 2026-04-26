import { useState, useEffect } from 'react'
import { C } from './design/tokens.js'
import GlobalStyles from './design/GlobalStyles.jsx'
import Header from './components/Header.jsx'
import AskTutorDrawer from './components/AskTutorDrawer.jsx'
import AskTutorFab from './components/AskTutorFab.jsx'
import GeneratingLessonOverlay from './components/GeneratingLessonOverlay.jsx'
import HomeView from './views/HomeView.jsx'
import GrammarView from './views/GrammarView.jsx'
import ExerciseView from './views/exercise/ExerciseView.jsx'
import ResultsView from './views/ResultsView.jsx'
import BadgesView from './views/BadgesView.jsx'
import SprachbadHome from './sprachbad/SprachbadHome.jsx'
import SprachbadView from './sprachbad/SprachbadView.jsx'
import SprachbadResultsView from './sprachbad/SprachbadResultsView.jsx'
import { BADGES } from './data/badges.js'
import { loadProgress, saveProgress, clearProgress, DEFAULT_PROGRESS } from './lib/storage.js'
import { getLevel } from './lib/levels.js'
import { generateLessonFromAPI } from './lib/generateLesson.js'

export default function DeutschQuest() {
  const [view, setView] = useState('home')
  const [progress, setProgress] = useState(DEFAULT_PROGRESS)
  const [loaded, setLoaded] = useState(false)
  const [lessons, setLessons] = useState([])
  const [activeLessonId, setActiveLessonId] = useState(null)
  const [resultsData, setResultsData] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpContext, setHelpContext] = useState(null)
  const [reviewMode, setReviewMode] = useState(false)
  const [reviewExercises, setReviewExercises] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [genStage, setGenStage] = useState('')
  const [genError, setGenError] = useState(null)
  const [sprachbadScene, setSprachbadScene] = useState(null)
  const [sprachbadStats, setSprachbadStats] = useState(null)

  // Load progress and lessons (static + generated) from the backend
  useEffect(() => {
    ;(async () => {
      const [p, fetchedLessons] = await Promise.all([
        loadProgress(),
        fetch('/api/lessons').then(r => r.json()).catch(() => null),
      ])
      setProgress(p)
      if (fetchedLessons && fetchedLessons.length > 0) setLessons(fetchedLessons)
      setLoaded(true)
    })()
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.getVoices()
  }, [])

  async function commitProgress(np) {
    setSaveStatus('saving')
    const ok = await saveProgress(np)
    setSaveStatus(ok ? 'saved' : 'error')
    setTimeout(() => setSaveStatus('idle'), 1800)
  }

  useEffect(() => { if (loaded) commitProgress(progress) }, [progress, loaded])

  const activeLesson = lessons.find(l => l.id === activeLessonId)

  function startLesson(id) { setActiveLessonId(id); setReviewMode(false); setReviewExercises(null); setView('grammar') }

  function handleGrammarDone() {
    setProgress(p => p.badges.includes('grammar-kenner') ? p : { ...p, badges: [...p.badges, 'grammar-kenner'] })
    setView('exercise')
  }

  function handleExerciseComplete(stats, missedIdx) {
    if (reviewMode) {
      // Review session: award review-pro, small XP, go back to results with reviewDone flag
      const xp = stats.correct * 5
      const newBadgeIds = new Set(progress.badges)
      const awarded = []
      if (!newBadgeIds.has('review-pro')) { newBadgeIds.add('review-pro'); awarded.push(BADGES.find(b => b.id === 'review-pro')) }
      const np = {
        ...progress, xp: progress.xp + xp, badges: Array.from(newBadgeIds),
        totalCorrect: progress.totalCorrect + stats.correct, totalAttempts: progress.totalAttempts + stats.attempts,
        reviewsCompleted: (progress.reviewsCompleted || 0) + 1,
      }
      setProgress(np)
      commitProgress(np)
      setResultsData(prev => ({ ...prev, reviewDone: true, xpEarned: (prev?.xpEarned || 0) + xp, newBadges: awarded, missed: [] }))
      setReviewMode(false)
      setReviewExercises(null)
      setView('results')
      return
    }

    // Normal lesson completion
    let xp = stats.firstTryCorrect * 10 + (stats.correct - stats.firstTryCorrect) * 5
    if (stats.firstTryCorrect === activeLesson.exercises.length) xp += 20
    const firstTime = !progress.lessonsCompleted.includes(activeLesson.id)
    if (firstTime) xp += 30

    const oldL = getLevel(progress.xp).current.level
    const newXp = progress.xp + xp
    const newL = getLevel(newXp).current
    const leveledUp = newL.level > oldL ? newL : null

    const newBadgeIds = new Set(progress.badges)
    const awarded = []
    const tryAward = id => {
      if (!newBadgeIds.has(id)) { newBadgeIds.add(id); const b = BADGES.find(x => x.id === id); if (b) awarded.push(b) }
    }
    if (stats.correct > 0) tryAward('first-word')
    if (stats.bestStreak >= 3) tryAward('three-in-row')
    if (stats.firstTryCorrect === activeLesson.exercises.length) tryAward('perfect')
    if (firstTime) tryAward(`lesson-${activeLesson.id}`)
    if (leveledUp && leveledUp.level >= 2) tryAward('level-up')

    const newLC = firstTime ? [...progress.lessonsCompleted, activeLesson.id] : progress.lessonsCompleted
    const np = {
      ...progress, xp: newXp, streakBest: Math.max(progress.streakBest, stats.bestStreak),
      badges: Array.from(newBadgeIds), lessonsCompleted: newLC,
      totalCorrect: progress.totalCorrect + stats.correct, totalAttempts: progress.totalAttempts + stats.attempts,
    }
    setProgress(np)
    commitProgress(np)

    setResultsData({ stats, newBadges: awarded, xpEarned: xp, leveledUp, missed: missedIdx, reviewDone: false })
    setView('results')
  }

  function startReview() {
    if (!resultsData || !activeLesson) return
    const missedIdxs = resultsData.missed || []
    const exs = missedIdxs.map(idx => activeLesson.exercises[idx]).filter(Boolean)
    setReviewExercises(exs)
    setReviewMode(true)
    setView('exercise')
  }

  async function handleReset() {
    if (!confirmReset) { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 4000); return }
    await clearProgress()
    setProgress(DEFAULT_PROGRESS)
    const fetchedLessons = await fetch('/api/lessons').then(r => r.json()).catch(() => [])
    setLessons(fetchedLessons)
    setConfirmReset(false)
    setView('home')
  }

  function awardCuriousBadge() {
    setProgress(p => {
      if (p.badges.includes('curious')) return p
      const np = { ...p, badges: [...p.badges, 'curious'] }
      commitProgress(np)
      return np
    })
  }

  function startSprachbadScene(scene) {
    setSprachbadScene(scene)
    setSprachbadStats(null)
    setView('sprachbad-scene')
  }

  function handleSprachbadComplete(stats) {
    setSprachbadStats(stats)
    // XP: 8 per good answer + 15 bonus if everything was good (skip bonus for very short scenes)
    const xp = stats.good * 8 + (stats.good >= 4 && stats.good === stats.exchanges ? 15 : 0)
    const isCustom = sprachbadScene.isCustom || sprachbadScene.id?.startsWith('custom-')
    const already = (progress.sprachbadCompleted || []).includes(sprachbadScene.id)
    const newBadges = new Set(progress.badges)
    if (!newBadges.has('sprachbad')) newBadges.add('sprachbad')
    const np = {
      ...progress,
      xp: progress.xp + xp,
      badges: Array.from(newBadges),
      // Only persist completion for the built-in scenes, not one-off custom ones
      sprachbadCompleted: (isCustom || already)
        ? progress.sprachbadCompleted
        : [...(progress.sprachbadCompleted || []), sprachbadScene.id],
    }
    setProgress(np)
    commitProgress(np)
    setView('sprachbad-results')
  }

  function retrySprachbadScene() {
    setSprachbadStats(null)
    setView('sprachbad-scene')
  }

  function openHelp(ctx) { setHelpContext(ctx); setHelpOpen(true) }
  function updateHelpContext(ctx) { setHelpContext(ctx) }

  function getNextLessonAfterCurrent() {
    if (!activeLesson) return null
    const idx = lessons.findIndex(l => l.id === activeLesson.id)
    if (idx < 0 || idx >= lessons.length - 1) return null
    return lessons[idx + 1]
  }

  async function requestNextLesson() {
    setGenerating(true)
    setGenError(null)
    setGenStage('Getting ready...')
    try {
      const newLesson = await generateLessonFromAPI(lessons, setGenStage)
      setGenStage('Almost there...')
      await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLesson),
      })
      setLessons(prev => [...prev, newLesson])
      setGenerating(false)
    } catch (e) {
      setGenerating(false)
      setGenError(e.message || 'Something went wrong. Try again?')
    }
  }

  return (
    <div className="paper min-h-screen font-body grain relative" style={{ color: C.ink }}>
      <GlobalStyles />

      {(view === 'home' || view === 'badges') && (
        <Header progress={progress} view={view} onHome={() => setView('home')} saveStatus={saveStatus} />
      )}

      {view === 'home' && (
        <>
          <HomeView lessons={lessons} progress={progress} onStartLesson={startLesson}
            onShowBadges={() => setView('badges')} onReset={handleReset}
            onRequestNextLesson={requestNextLesson} isGenerating={generating}
            onOpenSprachbad={() => setView('sprachbad-home')} />
          {confirmReset && (
            <div className="fixed bottom-6 left-4 right-4 max-w-md mx-auto anim-rise z-30">
              <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={{ backgroundColor: C.ink, color: C.bg }}>
                <div className="font-body text-sm">Tap again to <strong>delete all progress</strong>.</div>
                <button onClick={() => setConfirmReset(false)}
                  className="font-mono text-[11px] uppercase tracking-wider px-2 py-1 rounded"
                  style={{ backgroundColor: C.bg, color: C.ink }}>Cancel</button>
              </div>
            </div>
          )}
          {genError && (
            <div className="fixed bottom-6 left-4 right-4 max-w-md mx-auto anim-rise z-30">
              <div className="rounded-xl p-4" style={{ backgroundColor: '#FCEAE7', border: `2px solid ${C.red}` }}>
                <div className="font-display font-bold text-sm mb-1" style={{ color: C.red }}>Couldn't generate the lesson</div>
                <div className="font-body text-xs mb-2" style={{ color: C.ink }}>{genError}</div>
                <button onClick={() => setGenError(null)}
                  className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded"
                  style={{ backgroundColor: C.ink, color: C.bg }}>Dismiss</button>
              </div>
            </div>
          )}
        </>
      )}

      {view === 'grammar' && activeLesson && (
        <GrammarView lesson={activeLesson} onDone={handleGrammarDone}
          onBack={() => setView('home')} onAskTutor={openHelp} onContextUpdate={updateHelpContext} />
      )}

      {view === 'exercise' && activeLesson && (
        <ExerciseView lesson={activeLesson}
          exercises={reviewMode ? reviewExercises : null}
          reviewMode={reviewMode}
          onComplete={handleExerciseComplete}
          onBack={() => { setReviewMode(false); setReviewExercises(null); setView('home') }}
          onAskTutor={openHelp} onContextUpdate={updateHelpContext} />
      )}

      {view === 'results' && activeLesson && resultsData && (
        <ResultsView lesson={activeLesson}
          stats={resultsData.stats} newBadges={resultsData.newBadges}
          xpEarned={resultsData.xpEarned} leveledUp={resultsData.leveledUp}
          missed={resultsData.missed} reviewDone={resultsData.reviewDone}
          nextLesson={getNextLessonAfterCurrent()}
          onHome={() => { setView('home'); setActiveLessonId(null); setResultsData(null) }}
          onReplay={() => { setResultsData(null); setView('grammar') }}
          onNextLesson={() => {
            const nx = getNextLessonAfterCurrent()
            if (nx) { setActiveLessonId(nx.id); setResultsData(null); setView('grammar') }
          }}
          onStartReview={startReview} />
      )}

      {view === 'badges' && <BadgesView progress={progress} onBack={() => setView('home')} />}

      {view === 'sprachbad-home' && (
        <SprachbadHome progress={progress}
          onPickScene={startSprachbadScene}
          onBack={() => setView('home')} />
      )}

      {view === 'sprachbad-scene' && sprachbadScene && (
        <SprachbadView scene={sprachbadScene}
          onComplete={handleSprachbadComplete}
          onBack={() => setView('sprachbad-home')} />
      )}

      {view === 'sprachbad-results' && sprachbadScene && sprachbadStats && (
        <SprachbadResultsView scene={sprachbadScene} stats={sprachbadStats}
          onHome={() => { setView('home'); setSprachbadScene(null); setSprachbadStats(null) }}
          onRetry={retrySprachbadScene}
          onPickAnother={() => { setSprachbadStats(null); setView('sprachbad-home') }} />
      )}

      {!helpOpen && helpContext && (view === 'exercise' || view === 'grammar') && (
        <AskTutorFab onClick={() => setHelpOpen(true)} />
      )}
      <AskTutorDrawer open={helpOpen} onClose={() => setHelpOpen(false)}
        context={helpContext} onFirstUse={awardCuriousBadge} />

      {generating && <GeneratingLessonOverlay stage={genStage} />}
    </div>
  )
}
