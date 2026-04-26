import { ArrowRight, RotateCcw, Home } from 'lucide-react'
import { C, LEVEL_COLORS } from '../design/tokens.js'
import BigButton from '../components/BigButton.jsx'

export default function SprachbadResultsView({ scene, stats, onHome, onRetry, onPickAnother }) {
  const acc = stats.exchanges > 0 ? Math.round((stats.good / stats.exchanges) * 100) : 100
  const praise = acc >= 90 ? 'Ausgezeichnet!' : acc >= 70 ? 'Sehr gut!' : acc >= 50 ? 'Gut gemacht!' : 'Weiter üben!'
  const levels = stats.levels || {}
  const levelEntries = Object.entries(levels).sort((a, b) => {
    const order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 }
    return (order[a[0]] || 99) - (order[b[0]] || 99)
  })
  const totalRated = levelEntries.reduce((sum, [, n]) => sum + n, 0)

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="text-center mb-6">
        <div className="inline-block mb-4 anim-pop">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto text-4xl"
            style={{ backgroundColor: C.green, color: C.bg, transform: 'rotate(-4deg)', border: `3px solid ${C.ink}` }}>
            {scene.emoji}
          </div>
        </div>
        <h1 className="font-display font-black text-4xl sm:text-5xl leading-tight mb-2" style={{ color: C.ink }}>{praise}</h1>
        <p className="font-body text-base" style={{ color: C.inkSoft }}>
          Szene "{scene.title}" abgeschlossen.
        </p>
      </div>

      <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.ink, color: C.bg }}>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Antworten</div>
            <div className="font-display font-black text-3xl">{stats.exchanges}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Richtig</div>
            <div className="font-display font-black text-3xl" style={{ color: C.goldSoft }}>{stats.good}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase opacity-70">Genauigkeit</div>
            <div className="font-display font-black text-3xl">{acc}%</div>
          </div>
        </div>
      </div>

      {totalRated > 0 && (
        <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
          <div className="flex items-center justify-between mb-3">
            <div className="font-display font-bold text-base" style={{ color: C.ink }}>Your level in this scene</div>
            <div className="font-mono text-[10px] tracking-widest uppercase" style={{ color: C.inkSoft }}>CEFR</div>
          </div>
          <div className="flex rounded-lg overflow-hidden h-8 mb-3" style={{ border: `1px solid ${C.border}` }}>
            {levelEntries.map(([lvl, count]) => {
              const pct = (count / totalRated) * 100
              return (
                <div key={lvl}
                  className="flex items-center justify-center font-mono text-[10px] font-bold tracking-wider"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: LEVEL_COLORS[lvl] || C.inkSoft,
                    color: C.bg,
                    minWidth: pct > 8 ? 'auto' : 0,
                  }}
                  title={`${lvl}: ${count} answers`}>
                  {pct > 12 ? lvl : ''}
                </div>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {levelEntries.map(([lvl, count]) => (
              <div key={lvl} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: LEVEL_COLORS[lvl] || C.inkSoft }} />
                <span className="font-mono text-[10px] tracking-wider" style={{ color: C.inkSoft }}>
                  {lvl} × {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <BigButton onClick={onPickAnother} icon={<ArrowRight size={20} />}>Andere Szene</BigButton>
        <BigButton onClick={onRetry} variant="secondary" icon={<RotateCcw size={18} />}>Nochmal</BigButton>
        <BigButton onClick={onHome} variant="secondary" icon={<Home size={18} />}>Zurück</BigButton>
      </div>
    </div>
  )
}
