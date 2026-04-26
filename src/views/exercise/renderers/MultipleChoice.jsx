import { C } from '../../../design/tokens.js'
import { chStyle } from '../helpers.js'

export default function MultipleChoice({ ex, sel, setSel, ch }) {
  return (
    <div className="grid gap-3">
      {ex.options.map((o, i) => {
        const { b, g } = chStyle(sel === i, i === ex.correct, ch)
        return <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
          className="text-left rounded-xl px-4 py-3 font-body text-base transition-all"
          style={{ border: `2px solid ${b}`, backgroundColor: g, color: C.ink, fontWeight: sel === i ? 600 : 500 }}>{o}</button>
      })}
    </div>
  )
}
