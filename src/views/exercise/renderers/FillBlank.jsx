import { C } from '../../../design/tokens.js'
import { chStyle } from '../helpers.js'

export default function FillBlank({ ex, sel, setSel, ch }) {
  return (
    <div>
      <div className="rounded-xl p-5 mb-5 font-display text-xl sm:text-2xl text-center"
        style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
        {ex.sentenceBefore}{' '}
        <span className="inline-block min-w-[100px] px-3 py-1 rounded-md font-display"
          style={{ backgroundColor: sel !== null ? C.bg : 'transparent', border: `2px dashed ${sel !== null ? C.ink : C.inkSoft}`, color: sel !== null ? C.ink : C.inkSoft }}>
          {sel !== null ? ex.options[sel] : '____'}
        </span>{' '}{ex.sentenceAfter}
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
