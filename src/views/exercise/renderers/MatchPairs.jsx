import { C } from '../../../design/tokens.js'

export default function MatchPairs({ ex, mat, setMat, ch, sel, setSel, ordRef }) {
  const lefts = ex.pairs.map((p, i) => ({ text: p.left, idx: i }))
  if (!ordRef.current) {
    const rs = ex.pairs.map((p, i) => ({ text: p.right, idx: i }))
    ordRef.current = [...rs].sort((a, b) => a.text.localeCompare(b.text)).reverse()
  }
  const rights = ordRef.current

  function click(side, idx) {
    if (ch) return
    if (mat.some(m => m[side] === idx)) return
    const ns = { ...sel, [side]: idx }
    if (ns.left !== null && ns.right !== null) { setMat([...mat, { left: ns.left, right: ns.right }]); setSel({ left: null, right: null }) }
    else setSel(ns)
  }
  function rem(m) { if (!ch) setMat(mat.filter(x => !(x.left === m.left && x.right === m.right))) }
  function render(text, idx, side) {
    const isSel = sel[side] === idx
    const m = mat.find(x => x[side] === idx)
    const matched = !!m
    const ok = ch && m && m.left === m.right
    const wrong = ch && m && m.left !== m.right
    let bd = C.border, bg = C.bgSoft
    if (ok)         { bd = C.green; bg = '#E3F0E6' }
    else if (wrong)   { bd = C.red;   bg = '#FCEAE7' }
    else if (matched) { bd = C.ink;   bg = C.bg }
    else if (isSel)   { bd = C.red;   bg = '#FCEAE7' }
    return <button key={`${side}-${idx}`} onClick={() => matched ? rem(m) : click(side, idx)} disabled={ch}
      className="rounded-xl py-3 px-3 font-display font-bold text-base sm:text-lg transition-all"
      style={{ border: `2px solid ${bd}`, backgroundColor: bg, color: C.ink }}>{text}</button>
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-3">
        <div className="font-mono text-[10px] tracking-widest uppercase text-center" style={{ color: C.inkSoft }}>{ex.leftHeader || 'Left'}</div>
        {lefts.map(it => render(it.text, it.idx, 'left'))}
      </div>
      <div className="flex flex-col gap-3">
        <div className="font-mono text-[10px] tracking-widest uppercase text-center" style={{ color: C.inkSoft }}>{ex.rightHeader || 'Right'}</div>
        {rights.map(it => render(it.text, it.idx, 'right'))}
      </div>
    </div>
  )
}
