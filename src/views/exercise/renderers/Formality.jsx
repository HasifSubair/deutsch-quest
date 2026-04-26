import { C } from '../../../design/tokens.js'
import { chStyle } from '../helpers.js'

export default function Formality({ ex, sel, setSel, ch }) {
  return (
    <div className="grid gap-3">
      {ex.options.map((o, i) => {
        const { b, g } = chStyle(sel === i, i === ex.correct, ch)
        return (
          <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
            className="text-left rounded-xl px-4 py-3 transition-all"
            style={{ border: `2px solid ${b}`, backgroundColor: g }}>
            <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{o.text}</div>
            {ch && <div className="font-body text-xs mt-1" style={{ color: C.inkSoft }}>{o.label}</div>}
          </button>
        )
      })}
    </div>
  )
}
