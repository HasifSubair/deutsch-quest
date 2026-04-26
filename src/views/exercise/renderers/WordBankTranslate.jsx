import { Volume2 } from 'lucide-react'
import { C } from '../../../design/tokens.js'
import { arrEq } from '../../../lib/utils.js'
import { speakGerman } from '../../../lib/speech.js'

export default function WordBankTranslate({ ex, ans, setAns, ch, src, lang }) {
  const avail = ex.wordBank.map((w, i) => ({ word: w, idx: i }))
  const used = ans.map(a => a.idx)
  const rem = avail.filter(a => !used.includes(a.idx))
  const correct = ch && arrEq(ans.map(a => a.word), ex.correct)
  return (
    <div>
      <div className="rounded-xl p-4 mb-4 flex items-center gap-3" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {lang === 'de' && (
          <button onClick={() => speakGerman(src)} className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: C.red, color: C.bg }}><Volume2 size={16} /></button>
        )}
        <div className={lang === 'de' ? 'font-display font-bold text-lg sm:text-xl' : 'font-body font-semibold text-lg'} style={{ color: C.ink }}>{src}</div>
      </div>
      <div className="min-h-[72px] rounded-xl p-3 mb-3 flex flex-wrap gap-2 items-start content-start"
        style={{ backgroundColor: C.bg, border: `2px dashed ${ch ? (correct ? C.green : C.red) : C.border}` }}>
        {ans.length === 0 && <span className="font-body text-sm italic py-1" style={{ color: C.inkSoft }}>Tap words to build your sentence...</span>}
        {ans.map((a, i) => (
          <button key={`${a.idx}-${i}`} onClick={() => !ch && setAns(ans.filter((_, j) => j !== i))} disabled={ch}
            className="btn-tactile px-3 py-1.5 rounded-md font-display font-bold text-base"
            style={{ backgroundColor: C.ink, color: C.bg, '--sc': '#000' }}>{a.word}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {rem.map(({ word, idx }) => (
          <button key={idx} onClick={() => !ch && setAns([...ans, { word, idx }])} disabled={ch}
            className="btn-tactile px-3 py-1.5 rounded-md font-display font-bold text-base"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}`, '--sc': C.border }}>{word}</button>
        ))}
      </div>
    </div>
  )
}
