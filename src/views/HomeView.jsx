import { Headphones, ArrowRight, PartyPopper, Sparkles, Check, RotateCcw, Lock } from 'lucide-react'
import { C } from '../design/tokens.js'
import { getLevel } from '../lib/levels.js'
import { BADGES } from '../data/badges.js'
import Stamp from '../components/Stamp.jsx'
import StatCard from '../components/StatCard.jsx'
import BigButton from '../components/BigButton.jsx'

export default function HomeView({ lessons, progress, onStartLesson, onShowBadges, onReset, onRequestNextLesson, isGenerating, onOpenSprachbad }) {
  const accuracy = progress.totalAttempts > 0 ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100) : 0
  const { current } = getLevel(progress.xp)
  const nextLesson = lessons.find(l => !progress.lessonsCompleted.includes(l.id))
  const completed = lessons.filter(l => progress.lessonsCompleted.includes(l.id))
  const allDone = !nextLesson

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="relative mb-6">
        <div className="mb-1"><Stamp>A1 · Goethe B1 Track</Stamp></div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-[1.05]" style={{ color: C.ink }}>Willkommen!</h1>
        <p className="font-body text-base mt-2" style={{ color: C.inkSoft }}>
          Let's learn German, one <em className="font-display" style={{ color: C.red }}>echt</em> step at a time.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
        <StatCard label="Level" value={current.level} sub={current.nameEn} />
        <StatCard label="Badges" value={progress.badges.length} sub={`of ${BADGES.length}`} onClick={onShowBadges} />
        <StatCard label="Accuracy" value={`${accuracy}%`} sub={`${progress.totalCorrect}/${progress.totalAttempts}`} />
      </div>

      <button onClick={onOpenSprachbad}
        className="btn-tactile w-full mb-6 rounded-2xl p-4 flex items-center gap-4 text-left"
        style={{ backgroundColor: C.green, color: C.bg, border: `2px solid ${C.ink}`, '--sc': C.ink }}>
        <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: 'rgba(251,246,236,0.15)', border: `1.5px solid rgba(251,246,236,0.3)` }}>
          <Headphones size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[9px] tracking-widest uppercase opacity-75 mb-0.5">Immersion mode</div>
          <div className="font-display font-black text-lg leading-tight">Sprachbad</div>
          <div className="font-body text-xs opacity-90 mt-0.5">Listen. Respond in German. Learn like a kid.</div>
        </div>
        <ArrowRight size={18} />
      </button>

      {nextLesson && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>
            {completed.length === 0 ? 'Your first lesson' : 'Your next lesson'}
          </h2>
          <div className="rounded-2xl p-5 sm:p-6 relative overflow-hidden" style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-30" style={{ backgroundColor: C.red }} />
            <div className="absolute top-4 right-4 font-display text-[120px] font-black leading-none opacity-20" style={{ color: C.goldSoft }}>
              {String(nextLesson.number).padStart(2, '0')}
            </div>
            <div className="relative">
              <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: C.goldSoft }}>
                Lektion {nextLesson.number} · {nextLesson.level}
              </div>
              <h3 className="font-display font-black text-3xl sm:text-4xl mb-1">{nextLesson.title}</h3>
              <p className="font-body text-sm opacity-85 mb-5">{nextLesson.subtitle}</p>
              <BigButton onClick={() => onStartLesson(nextLesson.id)} variant="primary" icon={<ArrowRight size={20} />}>Let's go</BigButton>
            </div>
          </div>
        </div>
      )}

      {allDone && (
        <div className="mb-6 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.gold}` }}>
          <div className="p-5" style={{ backgroundColor: C.gold, color: C.ink }}>
            <PartyPopper size={28} />
            <h3 className="font-display font-black text-2xl mt-2">You finished everything!</h3>
            <p className="font-body text-sm mt-1">All available lessons done. Ready for what's next?</p>
          </div>
          <div className="p-5" style={{ backgroundColor: C.bgSoft }}>
            <p className="font-body text-sm mb-4" style={{ color: C.ink }}>
              Generate a new lesson on the fly. Your tutor picks a topic that builds on what you already know.
            </p>
            <BigButton onClick={onRequestNextLesson} disabled={isGenerating} variant="gold" icon={!isGenerating && <Sparkles size={18} />}>
              {isGenerating ? 'Generating your next lesson...' : 'Generate the next lesson'}
            </BigButton>
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>Completed</h2>
          <div className="space-y-2">
            {completed.map(l => (
              <button key={l.id} onClick={() => onStartLesson(l.id)}
                className="w-full rounded-xl p-4 flex items-center gap-3 text-left transition-all hover:translate-x-0.5"
                style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
                <div className="flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: C.green, color: C.bg }}><Check size={18} strokeWidth={3} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-base" style={{ color: C.ink }}>Lektion {l.number}: {l.title}</div>
                  <div className="font-body text-xs" style={{ color: C.inkSoft }}>{l.subtitle} · Tap to practice again</div>
                </div>
                <RotateCcw size={16} style={{ color: C.inkSoft }} />
              </button>
            ))}
          </div>
        </div>
      )}

      {!allDone && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-xl mb-3" style={{ color: C.ink }}>Coming next</h2>
          <div className="dashed-box rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
              <Lock size={18} style={{ color: C.inkSoft }} />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base" style={{ color: C.ink }}>???</div>
              <p className="font-body text-xs" style={{ color: C.inkSoft }}>Keep going. New lesson unlocks after the next one.</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12 text-center">
        <button onClick={onReset}
          className="font-mono text-[10px] tracking-widest uppercase inline-flex items-center gap-1.5 opacity-50 hover:opacity-100 transition-opacity"
          style={{ color: C.inkSoft }}>
          <RotateCcw size={11} /> Reset all progress
        </button>
      </div>
    </div>
  )
}
