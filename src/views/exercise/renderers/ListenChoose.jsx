import { useEffect } from 'react'
import { Volume2 } from 'lucide-react'
import { C } from '../../../design/tokens.js'
import { speakGerman } from '../../../lib/speech.js'
import { chStyle } from '../helpers.js'

export default function ListenChoose({ ex, sel, setSel, ch }) {
  useEffect(() => { const t = setTimeout(() => speakGerman(ex.audio), 400); return () => clearTimeout(t) }, [ex.audio])
  return (
    <div>
      <button onClick={() => speakGerman(ex.audio)}
        className="btn-tactile w-full py-8 rounded-2xl mb-5 flex items-center justify-center gap-3 font-display font-bold text-lg"
        style={{ backgroundColor: C.red, color: C.bg, '--sc': C.redDeep }}>
        <Volume2 size={28} />Tap to replay
      </button>
      <div className="grid gap-3">
        {ex.options.map((o, i) => {
          const { b, g } = chStyle(sel === i, i === ex.correct, ch)
          return (
            <button key={i} onClick={() => !ch && setSel(i)} disabled={ch}
              className="text-left rounded-xl px-4 py-3 transition-all"
              style={{ border: `2px solid ${b}`, backgroundColor: g }}>
              <div className="font-display font-bold text-lg" style={{ color: C.ink }}>{o.text}</div>
              {ch && <div className="font-body text-xs mt-1" style={{ color: C.inkSoft }}>{o.translation}</div>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
