import { CheckCircle2, PartyPopper, Zap, Star, GraduationCap, Lightbulb, RotateCcw, ArrowRight, Home } from 'lucide-react'
import { C } from '../design/tokens.js'
import { CONCEPTS } from '../concepts/index.js'
import BigButton from '../components/BigButton.jsx'

export default function ResultsView({ lesson, stats, newBadges, xpEarned, leveledUp, missed, reviewDone, nextLesson, onHome, onReplay, onNextLesson, onStartReview }) {
  const perfect = stats.firstTryCorrect === lesson.exercises.length
  const acc = stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0
  const hasMistakes = missed && missed.length > 0
  const concepts = Array.from(new Set((missed || []).map(idx => lesson.exercises[idx]?.concept).filter(Boolean)))

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="text-center mb-6">
        <div className="inline-block mb-4 anim-pop">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: reviewDone ? C.green : C.gold, color: reviewDone ? C.bg : C.ink, transform: 'rotate(-4deg)', border: `3px solid ${C.ink}` }}>
            {reviewDone ? <CheckCircle2 size={36} /> : <PartyPopper size={36} />}
          </div>
        </div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-tight mb-2" style={{ color: C.ink }}>
          {reviewDone ? 'Review abgeschlossen!' : perfect ? 'Perfekt!' : stats.correct >= 7 ? 'Gut gemacht!' : 'Fertig!'}
        </h1>
        <p className="font-body text-base" style={{ color: C.inkSoft }}>
          {reviewDone ? "You locked in the tricky bits. Ready for what's next." :
           perfect ? 'A flawless run. You nailed every single one.' :
           stats.correct >= 7 ? "Solid work. Let's lock in what slipped." :
           'You finished. A few spots to tighten up.'}
        </p>
      </div>

      <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.ink, color: C.bg }}>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Correct</div>
            <div className="font-display font-black text-3xl">{stats.correct}<span className="text-xl opacity-70">/{lesson.exercises.length}</span></div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Accuracy</div>
            <div className="font-display font-black text-3xl" style={{ color: C.goldSoft }}>{acc}%</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Best streak</div>
            <div className="font-display font-black text-3xl">{stats.bestStreak}</div>
          </div>
        </div>
        <div className="rounded-lg p-3 flex items-center justify-between" style={{ backgroundColor: C.red }}>
          <div className="font-display font-bold text-lg flex items-center gap-2">
            <Zap size={18} fill={C.goldSoft} style={{ color: C.goldSoft }} />XP earned
          </div>
          <div className="font-display font-black text-2xl">+{xpEarned}</div>
        </div>
      </div>

      {leveledUp && (
        <div className="rounded-2xl p-4 mb-4 flex items-center gap-3 anim-pop" style={{ backgroundColor: C.gold, border: `2px solid ${C.ink}` }}>
          <Star size={32} fill={C.ink} style={{ color: C.ink }} />
          <div>
            <div className="font-display font-black text-xl" style={{ color: C.ink }}>Level up!</div>
            <div className="font-body text-xs" style={{ color: C.ink }}>You reached {leveledUp.name} ({leveledUp.nameEn})</div>
          </div>
        </div>
      )}

      {newBadges.length > 0 && (
        <div className="mb-5">
          <div className="font-mono text-[10px] tracking-widest uppercase mb-3" style={{ color: C.inkSoft }}>New badges</div>
          <div className="grid gap-3">
            {newBadges.map(b => (
              <div key={b.id} className="rounded-xl p-4 flex items-center gap-4 anim-pop" style={{ backgroundColor: C.bgSoft, border: `2px solid ${C.gold}` }}>
                <div className="text-4xl">{b.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{b.name}</div>
                  <div className="font-body text-xs" style={{ color: C.inkSoft }}>{b.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasMistakes && !reviewDone && (
        <div className="mb-5 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.gold}`, backgroundColor: C.bgSoft }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ backgroundColor: C.gold, color: C.ink }}>
            <GraduationCap size={20} />
            <div className="font-display font-bold text-lg">Let's lock these in</div>
          </div>
          <div className="px-4 pt-4 pb-4">
            <p className="font-body text-sm mb-4" style={{ color: C.ink }}>
              You stumbled on {missed.length} {missed.length === 1 ? 'exercise' : 'exercises'}. Here is the grammar to revisit before moving on:
            </p>
            <div className="space-y-3 mb-4">
              {concepts.map(cid => {
                const concept = CONCEPTS[cid]
                if (!concept) return null
                return (
                  <div key={cid} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                    <div className="flex items-start gap-2">
                      <Lightbulb size={14} style={{ color: C.gold, flexShrink: 0, marginTop: 3 }} fill={C.gold} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-sm mb-1" style={{ color: C.ink }}>{concept.label}</div>
                        <p className="font-body text-xs leading-relaxed" style={{ color: C.inkSoft }}>{concept.rule}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <BigButton onClick={onStartReview} variant="gold" icon={<RotateCcw size={18} />}>
              Start quick review ({missed.length} {missed.length === 1 ? 'question' : 'questions'})
            </BigButton>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {nextLesson && (!hasMistakes || reviewDone) ? (
          <>
            <BigButton onClick={onNextLesson} icon={<ArrowRight size={20} />}>
              Start Lektion {nextLesson.number}: {nextLesson.title}
            </BigButton>
            <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Back to home</BigButton>
          </>
        ) : !nextLesson && (!hasMistakes || reviewDone) ? (
          <>
            <BigButton onClick={onHome} icon={<Home size={18} />}>Back to home</BigButton>
            <BigButton onClick={onReplay} variant="secondary" icon={<RotateCcw size={18} />}>Practice again</BigButton>
          </>
        ) : (
          <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Back to home (skip review)</BigButton>
        )}
      </div>
    </div>
  )
}
