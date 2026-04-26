import { ChevronLeft } from 'lucide-react'
import { C } from '../design/tokens.js'
import { BADGES } from '../data/badges.js'

export default function BadgesView({ progress, onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <h1 className="font-display font-black text-3xl" style={{ color: C.ink }}>Badges</h1>
      </div>
      <p className="font-body text-sm mb-5" style={{ color: C.inkSoft }}>
        You've earned <strong>{progress.badges.length}</strong> of <strong>{BADGES.length}</strong>. Keep going.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {BADGES.map(b => {
          const earned = progress.badges.includes(b.id)
          return (
            <div key={b.id} className="rounded-xl p-4 text-center"
              style={{ backgroundColor: earned ? C.bgSoft : C.bg, border: `1.5px solid ${earned ? C.gold : C.border}`, opacity: earned ? 1 : 0.55 }}>
              <div className="text-4xl mb-2" style={{ filter: earned ? 'none' : 'grayscale(1)' }}>{earned ? b.icon : '🔒'}</div>
              <div className="font-display font-bold text-sm leading-tight" style={{ color: C.ink }}>{b.name}</div>
              <div className="font-body text-[10px] mt-1 leading-tight" style={{ color: C.inkSoft }}>{b.desc}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
