import { C } from '../../../design/tokens.js'
import { chStyle } from '../helpers.js'

export default function CompleteDialogue({ ex, sel, setSel, ch }) {
  return (
    <div>
      <div className="rounded-xl p-4 mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {ex.dialogue.map((d, i) => (
          <div key={i} className={`flex gap-3 ${i < ex.dialogue.length - 1 ? 'mb-3' : ''}`}>
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm"
              style={{ backgroundColor: i % 2 === 0 ? C.red : C.ink, color: C.bg }}>{d.speaker[0]}</div>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10px] tracking-widest uppercase mb-0.5" style={{ color: C.inkSoft }}>{d.speaker}</div>
              <div className="font-display text-base sm:text-lg" style={{ color: C.ink }}>
                {d.isBlank ? d.line.split('___').map((part, j) => (
                  <span key={j}>{part}{j === 0 && (
                    <span className="inline-block min-w-[80px] px-2 py-0.5 rounded-md mx-1 font-display font-bold"
                      style={{ backgroundColor: sel !== null ? C.bg : 'transparent', border: `2px dashed ${sel !== null ? C.ink : C.inkSoft}`, color: sel !== null ? C.ink : C.inkSoft }}>
                      {sel !== null ? ex.options[sel] : '____'}
                    </span>
                  )}</span>
                )) : d.line}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ex.options.map((o, i) => {
          const { b, g } = chStyle(sel === i, i === ex.correct, ch)
          return <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
            className="rounded-xl py-3 px-4 font-display font-bold text-base transition-all"
            style={{ border: `2px solid ${b}`, backgroundColor: g, color: C.ink }}>{o}</button>
        })}
      </div>
    </div>
  )
}
