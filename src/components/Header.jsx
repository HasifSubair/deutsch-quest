import { Check, CloudOff, Zap, Flame } from 'lucide-react'
import { C } from '../design/tokens.js'
import { getLevel } from '../lib/levels.js'

export default function Header({ progress, view, onHome, saveStatus }) {
  const { current, next } = getLevel(progress.xp)
  const pct = next ? Math.round(((progress.xp - current.minXp) / (next.minXp - current.minXp)) * 100) : 100
  return (
    <header className="relative z-10" style={{ borderBottom: `1.5px solid ${C.border}` }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button onClick={onHome} disabled={view === 'home'} className="flex items-center gap-2 disabled:cursor-default">
          <div className="w-9 h-9 rounded-md flex items-center justify-center font-display font-black text-lg"
            style={{ backgroundColor: C.red, color: C.bg, transform: 'rotate(-2deg)' }}>D</div>
          <div className="text-left">
            <div className="font-display font-bold text-lg leading-none" style={{ color: C.ink }}>
              Deutsch<span style={{ color: C.red }}>Quest</span>
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase mt-0.5 flex items-center gap-1" style={{ color: C.inkSoft }}>
              <span>A1 · {current.nameEn}</span>
              {saveStatus === 'saved' && <Check size={11} strokeWidth={3} style={{ color: C.green }} />}
              {saveStatus === 'error' && <CloudOff size={11} style={{ color: C.red }} />}
            </div>
          </div>
        </button>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-2.5 py-1.5 rounded-md flex items-center gap-1.5 font-mono text-xs font-bold"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
            <Zap size={13} style={{ color: C.gold }} fill={C.gold} />{progress.xp} XP
          </div>
          <div className="px-2.5 py-1.5 rounded-md flex items-center gap-1.5 font-mono text-xs font-bold"
            style={{ backgroundColor: C.bgSoft, color: C.ink, border: `1.5px solid ${C.border}` }}>
            <Flame size={13} style={{ color: C.red }} fill={C.red} />{progress.streakBest}
          </div>
        </div>
      </div>
      {next && (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-2">
          <div className="relative h-1 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
            <div className="absolute inset-y-0 left-0 transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: C.gold }} />
          </div>
          <div className="flex justify-between mt-1 font-mono text-[10px] tracking-wide" style={{ color: C.inkSoft }}>
            <span>Level {current.level}</span><span>{next.minXp - progress.xp} XP to {next.nameEn}</span>
          </div>
        </div>
      )}
    </header>
  )
}
