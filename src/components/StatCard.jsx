import { C } from '../design/tokens.js'

export default function StatCard({ label, value, sub, onClick }) {
  return (
    <button onClick={onClick} disabled={!onClick}
      className="rounded-xl p-3 sm:p-4 text-left disabled:cursor-default"
      style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
      <div className="font-mono text-[9px] tracking-widest uppercase" style={{ color: C.inkSoft }}>{label}</div>
      <div className="font-display font-black text-2xl sm:text-3xl mt-1 leading-none" style={{ color: C.ink }}>{value}</div>
      <div className="font-body text-[11px] mt-1 truncate" style={{ color: C.inkSoft }}>{sub}</div>
    </button>
  )
}
