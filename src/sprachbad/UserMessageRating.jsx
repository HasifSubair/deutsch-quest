import { useState } from 'react'
import { Volume2, Lightbulb } from 'lucide-react'
import { C, LEVEL_COLORS } from '../design/tokens.js'
import { speakGerman } from '../lib/speech.js'

export default function UserMessageRating({ rating, correctionOk }) {
  const [expanded, setExpanded] = useState(false)
  const level = rating.level || 'A1'
  const nextLabel = rating.nextLevelLabel || ''
  const hasNext = !!(rating.aspirationalNextLevel && rating.aspirationalNextLevel.trim())
  const levelColor = LEVEL_COLORS[level] || C.inkSoft

  return (
    <div className="flex flex-col items-end gap-1 max-w-[90%] w-full">
      <div className="flex items-center gap-1.5 px-1">
        {correctionOk && <span className="text-[10px]" style={{ color: C.green }}>✓</span>}
        <span className="font-mono text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded"
          style={{ backgroundColor: levelColor, color: C.bg }}>
          {level}
        </span>
        {hasNext && (
          <button onClick={() => setExpanded(e => !e)}
            className="font-mono text-[9px] tracking-widest uppercase inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-opacity"
            style={{ color: C.inkSoft, border: `1px dashed ${C.border}` }}>
            {expanded ? '↑ hide' : `↗ see at ${nextLabel}`}
          </button>
        )}
      </div>

      {expanded && hasNext && (
        <div className="rounded-xl p-3 anim-rise" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="font-mono text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded"
              style={{ backgroundColor: LEVEL_COLORS[nextLabel] || C.gold, color: C.bg }}>
              {nextLabel}
            </span>
            <span className="font-mono text-[9px] tracking-widest uppercase" style={{ color: C.inkSoft }}>version</span>
          </div>
          <div className="flex items-start gap-2 mb-2">
            <button onClick={() => speakGerman(rating.aspirationalNextLevel)}
              className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
              style={{ backgroundColor: C.ink, color: C.bg }}>
              <Volume2 size={10} />
            </button>
            <div className="font-display font-bold text-sm leading-snug" style={{ color: C.ink }}>
              {rating.aspirationalNextLevel}
            </div>
          </div>
          {rating.nextLevelNote && (
            <div className="flex gap-1.5 items-start">
              <Lightbulb size={10} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
              <p className="font-body text-xs leading-snug italic" style={{ color: C.inkSoft }}>
                {rating.nextLevelNote}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
