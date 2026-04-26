import { Sparkles } from 'lucide-react'
import { C } from '../design/tokens.js'

export default function GeneratingLessonOverlay({ stage }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ backgroundColor: 'rgba(31,26,20,0.85)' }}>
      <div className="max-w-sm w-full rounded-2xl p-6 text-center" style={{ backgroundColor: C.bg, border: `2px solid ${C.gold}` }}>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center anim-pop"
          style={{ backgroundColor: C.gold, color: C.ink }}>
          <Sparkles size={28} fill={C.ink} />
        </div>
        <h3 className="font-display font-black text-2xl mb-2" style={{ color: C.ink }}>Creating your next lesson</h3>
        <p className="font-body text-sm mb-4" style={{ color: C.inkSoft }}>{stage}</p>
        <div className="flex justify-center gap-1.5">
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
          <span className="w-2 h-2 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
        </div>
      </div>
    </div>
  )
}
