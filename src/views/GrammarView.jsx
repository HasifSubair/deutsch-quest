import { useState, useEffect } from 'react'
import { ChevronLeft, Volume2, Sparkles, ArrowRight } from 'lucide-react'
import { C } from '../design/tokens.js'
import { speakGerman } from '../lib/speech.js'
import BigButton from '../components/BigButton.jsx'

export default function GrammarView({ lesson, onDone, onBack, onAskTutor, onContextUpdate }) {
  const [i, setI] = useState(0)
  const scene = lesson.grammar[i]
  const last = i === lesson.grammar.length - 1

  function buildContext() {
    let content = `Grammar topic: ${scene.heading}\n\n${scene.body}`
    if (scene.examples.length > 0) content += '\n\nExamples shown:\n' + scene.examples.map(e => `  ${e.de}  (${e.en})`).join('\n')
    if (scene.tip) content += `\n\nTip: ${scene.tip}`
    return { lessonTitle: lesson.title, lessonLevel: lesson.level, currentContent: content }
  }

  // Auto-open panel on first scene, silently update context on subsequent scenes
  useEffect(() => {
    if (i === 0) onAskTutor(buildContext())
    else onContextUpdate?.(buildContext())
  }, [i])

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 flex gap-1">
          {lesson.grammar.map((_, j) => (
            <div key={j} className="flex-1 h-1 rounded-full transition-all duration-300"
              style={{ backgroundColor: j <= i ? C.red : C.border }} />
          ))}
        </div>
      </div>
      <div key={i} className="anim-rise pb-20">
        <div className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: C.red }}>
          Grammatik · {i + 1} / {lesson.grammar.length}
        </div>
        <h2 className="font-display font-black text-3xl sm:text-4xl mb-3 leading-tight" style={{ color: C.ink }}>{scene.heading}</h2>
        <p className="font-body text-base mb-5 leading-relaxed" style={{ color: C.ink }}>{scene.body}</p>

        {scene.examples.length > 0 && (
          <div className="rounded-xl overflow-hidden mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
            {scene.examples.map((ex, k) => (
              <div key={k} className="flex items-center gap-3 p-3 sm:p-4"
                style={{ borderBottom: k < scene.examples.length - 1 ? `1px dashed ${C.border}` : 'none' }}>
                <button onClick={() => speakGerman(ex.de)}
                  className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: C.red, color: C.bg }}><Volume2 size={15} /></button>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-base sm:text-lg" style={{ color: C.ink }}>{ex.de}</div>
                  <div className="font-body text-xs sm:text-sm mt-0.5" style={{ color: C.inkSoft }}>{ex.en}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {scene.tip && (
          <div className="rounded-xl p-4 mb-5 flex gap-3" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
            <Sparkles size={18} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
            <p className="font-body text-sm leading-relaxed" style={{ color: C.ink }}>{scene.tip}</p>
          </div>
        )}
      </div>
      <BigButton onClick={() => { if (last) onDone(); else setI(i + 1) }} icon={<ArrowRight size={20} />}>
        {last ? 'Start the 10 exercises' : 'Continue'}
      </BigButton>
    </div>
  )
}
