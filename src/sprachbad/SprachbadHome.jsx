import { useState } from 'react'
import { ChevronLeft, Sparkles, ArrowRight, X, Check } from 'lucide-react'
import { C } from '../design/tokens.js'
import Stamp from '../components/Stamp.jsx'
import { SPRACHBAD_SCENES } from './scenes.js'
import { generateCustomScene } from './api.js'

export default function SprachbadHome({ onPickScene, onBack, progress }) {
  const completed = progress.sprachbadCompleted || []
  const [customOpen, setCustomOpen] = useState(false)
  const [customInput, setCustomInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)

  async function handleGenerate() {
    const situation = customInput.trim()
    if (!situation || generating) return
    setGenerating(true)
    setGenError(null)
    try {
      const scene = await generateCustomScene(situation)
      setGenerating(false)
      onPickScene(scene)
    } catch (e) {
      console.error('Custom scene generation failed:', e)
      setGenError(e.message || 'Could not build that scene. Try rephrasing?')
      setGenerating(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 anim-rise">
      <div className="flex items-center gap-2 mb-5">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
      </div>
      <div className="mb-2"><Stamp color={C.green}>Immersion · German only</Stamp></div>
      <h1 className="font-display font-black text-4xl sm:text-5xl leading-[1.05]" style={{ color: C.ink }}>Sprachbad</h1>
      <p className="font-body text-base mt-2 mb-6" style={{ color: C.inkSoft }}>
        Real conversations. Just listen, understand, and reply in German.
      </p>

      <div className="rounded-xl p-4 mb-6 flex gap-3" style={{ backgroundColor: '#FAF2D9', border: `1.5px dashed ${C.gold}` }}>
        <Sparkles size={18} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
        <div>
          <div className="font-display font-bold text-sm mb-1" style={{ color: C.ink }}>How it works</div>
          <p className="font-body text-xs leading-relaxed" style={{ color: C.ink }}>
            Pick a scene or describe your own. The other person speaks German; reply in German. Each of your answers gets rated from A1 to C1, with a hint of how you'd say it at the next level up.
          </p>
        </div>
      </div>

      {/* Custom scene creator */}
      <div className="mb-6 rounded-2xl overflow-hidden" style={{ border: `2px solid ${C.ink}` }}>
        {!customOpen ? (
          <button onClick={() => setCustomOpen(true)}
            className="w-full p-4 flex items-center gap-4 text-left"
            style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: C.gold, color: C.ink, border: `1.5px solid ${C.bg}` }}>
              <Sparkles size={18} fill={C.ink} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-mono text-[9px] tracking-widest uppercase opacity-75 mb-0.5">Your own scene</div>
              <div className="font-display font-black text-lg leading-tight">Describe a situation</div>
              <div className="font-body text-xs opacity-90 mt-0.5">"Checking out of my hotel" · "At the doctor" · "Ordering at a bakery"</div>
            </div>
            <ArrowRight size={18} />
          </button>
        ) : (
          <div className="p-4" style={{ backgroundColor: C.ink, color: C.bg }}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-display font-bold text-base">Describe your scene</div>
              <button onClick={() => { setCustomOpen(false); setCustomInput(''); setGenError(null) }}
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(251,246,236,0.15)' }}>
                <X size={13} />
              </button>
            </div>
            <p className="font-body text-xs opacity-85 mb-3">
              Who are you talking to, and why? You can write in English or German.
            </p>
            <textarea
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              placeholder="I'm checking out of my hotel room and telling the receptionist..."
              rows={3}
              disabled={generating}
              className="w-full rounded-lg px-3 py-2 font-body text-sm mb-3"
              style={{ backgroundColor: C.bg, color: C.ink, border: `1.5px solid ${C.border}`, resize: 'vertical' }}
            />
            {genError && (
              <div className="rounded-lg px-3 py-2 mb-3 font-body text-xs"
                style={{ backgroundColor: '#FCEAE7', color: C.red, border: `1px solid ${C.red}` }}>
                {genError}
              </div>
            )}
            <button
              onClick={handleGenerate}
              disabled={!customInput.trim() || generating}
              className="btn-tactile w-full py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ backgroundColor: C.gold, color: C.ink, border: `2px solid ${C.bg}`, '--sc': C.bg }}>
              {generating ? (
                <>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
                    <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
                  </span>
                  Building your scene...
                </>
              ) : (
                <>Start conversation <ArrowRight size={18} /></>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="font-mono text-[10px] tracking-widest uppercase mb-3" style={{ color: C.inkSoft }}>Or pick a ready-made scene</div>

      <div className="space-y-3">
        {SPRACHBAD_SCENES.map(scene => {
          const done = completed.includes(scene.id)
          return (
            <button key={scene.id} onClick={() => onPickScene(scene)}
              className="w-full rounded-xl p-4 flex items-center gap-4 text-left transition-all hover:translate-x-0.5"
              style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${done ? C.green : C.border}` }}>
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                style={{ backgroundColor: C.bg, border: `1.5px solid ${C.border}` }}>
                {scene.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <div className="font-display font-bold text-base" style={{ color: C.ink }}>{scene.title}</div>
                  {done && <Check size={14} strokeWidth={3} style={{ color: C.green }} />}
                </div>
                <div className="font-body text-xs italic" style={{ color: C.inkSoft }}>{scene.setup}</div>
                <div className="font-mono text-[10px] tracking-wider mt-1" style={{ color: C.inkSoft }}>
                  Stufe {scene.difficulty} · up to {scene.maxExchanges} exchanges
                </div>
              </div>
              <ArrowRight size={16} style={{ color: C.inkSoft }} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
