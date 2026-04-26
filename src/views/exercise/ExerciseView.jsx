import { useState, useRef, useMemo, useEffect } from 'react'
import { ChevronLeft, RotateCcw, Sparkles, CheckCircle2, X, ArrowRight } from 'lucide-react'
import { C } from '../../design/tokens.js'
import { arrEq } from '../../lib/utils.js'
import { speakGerman } from '../../lib/speech.js'
import BigButton from '../../components/BigButton.jsx'
import { exLabel, shuffleExercise } from './helpers.js'
import MultipleChoice from './renderers/MultipleChoice.jsx'
import FillBlank from './renderers/FillBlank.jsx'
import WordBankTranslate from './renderers/WordBankTranslate.jsx'
import MatchPairs from './renderers/MatchPairs.jsx'
import ListenChoose from './renderers/ListenChoose.jsx'
import Formality from './renderers/Formality.jsx'
import CompleteDialogue from './renderers/CompleteDialogue.jsx'

export default function ExerciseView({ lesson, exercises, reviewMode, onComplete, onBack, onAskTutor, onContextUpdate }) {
  const list = useMemo(() => (exercises || lesson.exercises).map(shuffleExercise), [exercises, lesson.exercises])
  const [i, setI] = useState(0)
  const [stats, setStats] = useState({ correct: 0, attempts: 0, streak: 0, bestStreak: 0, firstTryCorrect: 0 })
  const [missed, setMissed] = useState([])
  const [sel, setSel] = useState(null)
  const [ans, setAns] = useState([])
  const [mat, setMat] = useState([])
  const [matSel, setMatSel] = useState({ left: null, right: null })
  const [ch, setCh] = useState(false)
  const [ok, setOk] = useState(null)
  const [attempts, setAttempts] = useState(0)
  const ordRef = useRef(null)
  const ex = list[i]
  const total = list.length

  function buildContext() {
    let content = `Exercise ${i + 1} of ${total}: "${ex.prompt}"\nType: ${ex.type}`
    if (ex.type === 'multiple-choice') content += `\nOptions: ${ex.options.join(' / ')}`
    else if (ex.type === 'fill-blank') content += `\nSentence: "${ex.sentenceBefore} ___ ${ex.sentenceAfter || ''}"\nOptions: ${ex.options.join(' / ')}`
    else if (ex.type === 'translate-de-en') content += `\nGerman: "${ex.german}"`
    else if (ex.type === 'translate-en-de') content += `\nEnglish: "${ex.english}"`
    else if (ex.type === 'listen-choose') content += `\nAudio: "${ex.audio}"\nOptions: ${ex.options.map(o => o.text).join(' / ')}`
    else if (ex.type === 'match-pairs') content += `\nPairs: ${ex.pairs.map(p => `${p.left}↔${p.right}`).join(', ')}`
    else if (ex.type === 'formality') content += `\nOptions: ${ex.options.map(o => o.text).join(' / ')}`
    else if (ex.type === 'complete-dialogue') content += `\nDialogue:\n${ex.dialogue.map(d => `${d.speaker}: ${d.line}`).join('\n')}\nOptions: ${ex.options.join(' / ')}`
    if (ex.hint) content += `\n\nHint: ${ex.hint}`
    content += `\n\nGuide the student, don't give away the answer.`
    return { lessonTitle: lesson.title, lessonLevel: lesson.level, currentContent: content }
  }

  // Auto-open panel on mount, silently update context as exercise index changes
  const mountedRef = useRef(false)
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      onAskTutor(buildContext())
    } else {
      onContextUpdate?.(buildContext())
    }
  }, [i])

  function reset() {
    setSel(null); setAns([]); setMat([]); setMatSel({ left: null, right: null })
    setCh(false); setOk(null); setAttempts(0); ordRef.current = null
  }

  function canCh() {
    if (['multiple-choice', 'fill-blank', 'listen-choose', 'formality', 'complete-dialogue'].includes(ex.type)) return sel !== null
    if (ex.type === 'translate-de-en' || ex.type === 'translate-en-de') return ans.length > 0
    if (ex.type === 'match-pairs') return mat.length === ex.pairs.length
    return false
  }

  function check() {
    let c = false
    if (['multiple-choice', 'fill-blank', 'listen-choose', 'formality', 'complete-dialogue'].includes(ex.type)) c = sel === ex.correct
    else if (ex.type === 'translate-de-en' || ex.type === 'translate-en-de') c = arrEq(ans.map(a => a.word), ex.correct)
    else if (ex.type === 'match-pairs') c = mat.every(m => m.left === m.right)

    const na = attempts + 1
    setAttempts(na)
    setOk(c)
    setCh(true)
    if (!c) setMissed(prev => prev.includes(i) ? prev : [...prev, i])
    setStats(s => {
      const ns = c ? s.streak + 1 : 0
      return {
        correct: s.correct + (c ? 1 : 0),
        attempts: s.attempts + 1,
        streak: ns,
        bestStreak: Math.max(s.bestStreak, ns),
        firstTryCorrect: s.firstTryCorrect + (c && na === 1 ? 1 : 0),
      }
    })
    if (c && ex.type === 'listen-choose') setTimeout(() => speakGerman(ex.audio), 300)
  }

  function tryAgain() { setCh(false); setOk(null); if (ex.type === 'match-pairs') setMat(mat.filter(m => m.left === m.right)) }

  function next() {
    if (i < total - 1) { setI(i + 1); reset() }
    else onComplete(stats, missed)
  }

  const pct = ((i + (ch && ok ? 1 : 0)) / total) * 100

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 relative h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
          <div className="absolute inset-y-0 left-0 transition-all duration-500 rounded-full"
            style={{ width: `${pct}%`, backgroundColor: reviewMode ? C.gold : C.red }} />
        </div>
        <div className="font-mono text-xs font-bold" style={{ color: C.ink }}>{i + 1}/{total}</div>
      </div>

      {reviewMode && (
        <div className="rounded-lg px-3 py-2 mb-4 flex items-center gap-2" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
          <RotateCcw size={14} style={{ color: C.gold }} />
          <span className="font-mono text-[11px] tracking-wider uppercase" style={{ color: C.ink }}>
            Review mode · Locking in what tripped you up
          </span>
        </div>
      )}

      <div className={ch && !ok ? 'anim-shake' : 'anim-rise'} key={i}>
        <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: reviewMode ? C.gold : C.red }}>
          {exLabel(ex.type)}
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl mb-5 leading-tight" style={{ color: C.ink }}>{ex.prompt}</h2>

        {ex.type === 'multiple-choice'   && <MultipleChoice   ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'fill-blank'        && <FillBlank        ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'translate-de-en'   && <WordBankTranslate ex={ex} ans={ans} setAns={setAns} ch={ch} src={ex.german}  lang="de" />}
        {ex.type === 'translate-en-de'   && <WordBankTranslate ex={ex} ans={ans} setAns={setAns} ch={ch} src={ex.english} lang="en" />}
        {ex.type === 'match-pairs'       && <MatchPairs       ex={ex} mat={mat} setMat={setMat} ch={ch} sel={matSel} setSel={setMatSel} ordRef={ordRef} />}
        {ex.type === 'listen-choose'     && <ListenChoose     ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'formality'         && <Formality        ex={ex} sel={sel} setSel={setSel} ch={ch} />}
        {ex.type === 'complete-dialogue' && <CompleteDialogue ex={ex} sel={sel} setSel={setSel} ch={ch} />}

        {!ch && ex.hint && attempts === 0 && (
          <div className="mt-4 rounded-xl p-3 flex gap-2 items-start" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
            <Sparkles size={14} style={{ color: C.gold, flexShrink: 0, marginTop: 3 }} fill={C.gold} />
            <p className="font-body text-xs leading-relaxed" style={{ color: C.ink }}>
              <strong className="font-display">Hint:</strong> {ex.hint}
            </p>
          </div>
        )}
      </div>

      {ch && (
        <div className="rounded-xl p-4 mt-4 anim-pop"
          style={{ backgroundColor: ok ? '#E3F0E6' : '#FCEAE7', border: `1.5px solid ${ok ? C.green : C.red}` }}>
          <div className="flex items-center gap-2 mb-1">
            {ok
              ? <><CheckCircle2 size={20} style={{ color: C.green }} fill={C.green} />
                  <span className="font-display font-bold text-lg" style={{ color: C.green }}>{attempts === 1 ? 'Genau! (Exactly!)' : 'Yes! Got it.'}</span></>
              : <><X size={20} style={{ color: C.red, strokeWidth: 3 }} />
                  <span className="font-display font-bold text-lg" style={{ color: C.red }}>Not quite.</span></>}
          </div>
          {!ok && ex.explanation && <p className="font-body text-sm mt-1" style={{ color: C.ink }}>{ex.explanation}</p>}
          {!ok && ex.hint && attempts === 1 && <p className="font-body text-sm mt-1" style={{ color: C.ink }}><strong>Hint:</strong> {ex.hint}</p>}
          {ok && ex.explanation && <p className="font-body text-sm mt-1" style={{ color: C.ink }}>{ex.explanation}</p>}
        </div>
      )}

      <div className="mt-5 mb-8">
        {!ch && <BigButton onClick={check} disabled={!canCh()}>Check</BigButton>}
        {ch && ok && <BigButton onClick={next} variant="success" icon={<ArrowRight size={20} />}>
          {i === total - 1 ? (reviewMode ? 'Finish review' : 'Finish lesson') : 'Continue'}
        </BigButton>}
        {ch && !ok && attempts < 2 && <BigButton onClick={tryAgain} variant="secondary" icon={<RotateCcw size={18} />}>Try again</BigButton>}
        {ch && !ok && attempts >= 2 && <BigButton onClick={next} variant="secondary" icon={<ArrowRight size={18} />}>
          {i === total - 1 ? (reviewMode ? 'Finish review' : 'Finish lesson') : 'Move on'}
        </BigButton>}
      </div>
    </div>
  )
}
