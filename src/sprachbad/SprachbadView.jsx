import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, Volume2, HelpCircle, Mic, Send, ArrowRight, X, Lightbulb, RotateCcw } from 'lucide-react'
import { C } from '../design/tokens.js'
import { speakGerman } from '../lib/speech.js'
import { callAnthropic } from '../lib/anthropic.js'
import BigButton from '../components/BigButton.jsx'
import UserMessageRating from './UserMessageRating.jsx'
import { conversationTurn } from './api.js'

export default function SprachbadView({ scene, onComplete, onBack }) {
  const [messages, setMessages] = useState([])
  const [userInput, setUserInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [showTranslation, setShowTranslation] = useState({})
  const [translating, setTranslating] = useState(null)
  const [stats, setStats] = useState({ exchanges: 0, good: 0, corrected: 0 })
  const [isListening, setIsListening] = useState(false)
  const [micError, setMicError] = useState(null)
  const [conversationDone, setConversationDone] = useState(false)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const recogRef = useRef(null)
  const spokenRef = useRef(new Set())

  useEffect(() => {
    setMessages([{ role: 'assistant', content: scene.opener }])
  }, [scene.id])

  useEffect(() => {
    const lastIdx = messages.length - 1
    const last = messages[lastIdx]
    if (last && last.role === 'assistant' && !spokenRef.current.has(lastIdx)) {
      spokenRef.current.add(lastIdx)
      const t = setTimeout(() => speakGerman(last.content), 300)
      return () => clearTimeout(t)
    }
  }, [messages])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, thinking])

  useEffect(() => {
    const last = messages[messages.length - 1]
    if (last?.role === 'assistant' && !thinking && !conversationDone) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [messages, thinking, conversationDone])

  const inIframe = typeof window !== 'undefined' && window.self !== window.top
  const speechSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

  function toggleListen() {
    if (isListening) { recogRef.current?.stop(); setIsListening(false); return }
    if (!speechSupported) {
      setMicError('Your browser does not support speech input. Try Chrome or Edge.')
      setTimeout(() => setMicError(null), 4000)
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const r = new SR()
    r.lang = 'de-DE'
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setUserInput(prev => prev ? `${prev} ${transcript}` : transcript)
      setIsListening(false)
    }
    r.onerror = (e) => {
      setIsListening(false)
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMicError(inIframe
          ? 'Microphone is blocked in this preview. Works when installed as a web app.'
          : 'Microphone access was denied. Check your browser settings.')
      } else if (e.error === 'no-speech') {
        setMicError("I didn't hear anything. Try again.")
      } else {
        setMicError(`Speech error: ${e.error}`)
      }
      setTimeout(() => setMicError(null), 4000)
    }
    r.onend = () => setIsListening(false)
    recogRef.current = r
    try {
      r.start()
      setIsListening(true)
    } catch (e) {
      setIsListening(false)
      setMicError('Could not start microphone. Try tapping again.')
      setTimeout(() => setMicError(null), 3000)
    }
  }

  async function translateMessage(idx) {
    if (showTranslation[idx] || translating === idx) return
    setTranslating(idx)
    const msg = messages[idx]
    if (!msg || msg.role !== 'assistant') { setTranslating(null); return }
    try {
      const message = await callAnthropic({
        model: 'claude-sonnet-4-6',
        max_tokens: 150,
        messages: [{ role: 'user', content: `Translate this German sentence to natural English. Reply with ONLY the translation, no preamble:\n\n"${msg.content}"` }],
      })
      const en = message.content.filter(b => b.type === 'text').map(b => b.text).join('').trim().replace(/^["']|["']$/g, '')
      setShowTranslation(prev => ({ ...prev, [idx]: en }))
    } catch (e) { /* silently fail */ }
    setTranslating(null)
  }

  async function sendMessage() {
    const text = userInput.trim()
    if (!text || thinking || conversationDone) return

    // Only accepted user messages + AI replies go to the API as conversation history
    const acceptedPrior = messages.filter(m => m.role === 'assistant' || m.accepted === true)
    const historyForApi = [...acceptedPrior, { role: 'user', content: text }]

    const userMsgIdx = messages.length
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setUserInput('')
    setThinking(true)

    const exchangeCount = stats.exchanges + 1

    try {
      const result = await conversationTurn(scene, historyForApi, text, exchangeCount)
      const { reply, judgment, rating, end } = result

      if (judgment?.ok === false) {
        // Rejected: annotate message with errors, pre-populate input for retry, no AI reply
        setMessages(prev => prev.map((m, i) => i === userMsgIdx
          ? { ...m, correction: judgment, rating, accepted: false }
          : m))
        setStats(s => ({ ...s, corrected: s.corrected + 1 }))
        setUserInput(text)
      } else {
        // Accepted: record stats, add AI reply
        setMessages(prev => prev.map((m, i) => i === userMsgIdx
          ? { ...m, correction: judgment, rating, accepted: true }
          : m))
        setStats(s => {
          const lvl = rating?.level
          return {
            ...s,
            exchanges: s.exchanges + 1,
            good: judgment?.ok ? s.good + 1 : s.good,
            levels: lvl ? { ...(s.levels || {}), [lvl]: ((s.levels || {})[lvl] || 0) + 1 } : s.levels,
          }
        })

        if (reply) {
          setMessages(prev => [...prev, { role: 'assistant', content: reply }])
        } else {
          console.error('Sprachbad: parsed response but no reply field:', result)
          setMessages(prev => [...prev, { role: 'assistant', content: 'Hmm, interessant! Erzähl mir mehr.' }])
        }

        if (end) setConversationDone(true)
      }
    } catch (e) {
      console.error('Sprachbad error:', e)
      const detail = e?.message ? ` [${e.message}]` : ''
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Entschuldigung! (Sorry, I had a technical hiccup${detail}. Please try again.)`,
        isError: true,
      }])
    }
    setThinking(false)
  }

  function finishScene() { onComplete(stats) }

  const progressPct = Math.min(100, (stats.exchanges / scene.maxExchanges) * 100)

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex flex-col h-screen">
      <div className="flex items-center gap-3 mb-3 flex-shrink-0">
        <button onClick={onBack} className="p-1"><ChevronLeft size={20} style={{ color: C.ink }} /></button>
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: C.green, color: C.bg, border: `1.5px solid ${C.ink}` }}>
            {scene.emoji}
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-base leading-none truncate" style={{ color: C.ink }}>{scene.title}</div>
            <div className="font-mono text-[9px] tracking-widest uppercase mt-0.5 truncate" style={{ color: C.inkSoft }}>
              Sprachbad · {stats.exchanges}/{scene.maxExchanges} exchanges
            </div>
          </div>
        </div>
        <div className="w-16 relative h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.bgSoft }}>
          <div className="absolute inset-y-0 left-0 transition-all duration-500 rounded-full"
            style={{ width: `${progressPct}%`, backgroundColor: C.green }} />
        </div>
      </div>

      {stats.exchanges < 2 && (
        <div className="rounded-lg px-3 py-2 mb-3 flex items-center gap-2 flex-shrink-0" style={{ backgroundColor: C.bgSoft, border: `1.5px dashed ${C.border}` }}>
          <span className="font-mono text-[10px] tracking-wider uppercase" style={{ color: C.inkSoft }}>Szene:</span>
          <span className="font-body text-xs italic" style={{ color: C.ink }}>{scene.setup}</span>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto rounded-2xl p-3 sm:p-4 mb-3"
        style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
        {messages.map((m, i) => (
          <div key={i} className="mb-3 anim-rise">
            {m.role === 'assistant' ? (
              <div className="flex items-start gap-2 max-w-[90%]">
                <button onClick={() => speakGerman(m.content)}
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                  style={{ backgroundColor: C.ink, color: C.bg }} aria-label="Replay">
                  <Volume2 size={13} />
                </button>
                <div className="min-w-0">
                  <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 font-display text-base sm:text-lg leading-snug"
                    style={{ backgroundColor: C.bg, color: C.ink, border: `1.5px solid ${C.border}` }}>
                    {m.content}
                  </div>
                  {showTranslation[i] ? (
                    <div className="mt-1 px-1 font-body text-xs italic" style={{ color: C.inkSoft }}>
                      🇬🇧 {showTranslation[i]}
                    </div>
                  ) : (
                    <button onClick={() => translateMessage(i)} disabled={translating === i}
                      className="mt-1 px-1 font-mono text-[10px] tracking-wider uppercase opacity-50 hover:opacity-100 inline-flex items-center gap-1"
                      style={{ color: C.inkSoft }}>
                      <HelpCircle size={10} /> {translating === i ? 'Übersetze...' : 'Verstehst du nicht? (translate)'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-end gap-1">
                <div className="max-w-[90%]">
                  <div className="rounded-2xl rounded-tr-sm px-3.5 py-2.5 font-body text-base"
                    style={{
                      backgroundColor: m.correction?.ok === false ? '#FCEAE7' : C.ink,
                      color: m.correction?.ok === false ? C.ink : C.bg,
                      border: m.correction?.ok === false ? `1.5px solid ${C.red}` : 'none',
                    }}>
                    {m.correction?.ok === false && m.correction.highlightWrong ? (
                      (() => {
                        const target = m.correction.highlightWrong
                        const idx = m.content.toLowerCase().indexOf(target.toLowerCase())
                        if (idx < 0) return m.content
                        return (
                          <>
                            {m.content.slice(0, idx)}
                            <span style={{ textDecoration: 'line-through', color: C.red, fontWeight: 700 }}>
                              {m.content.slice(idx, idx + target.length)}
                            </span>
                            {m.content.slice(idx + target.length)}
                          </>
                        )
                      })()
                    ) : m.content}
                  </div>
                </div>

                {m.correction && m.correction.ok === false && (
                  <div className="max-w-[90%] rounded-xl p-3 anim-pop"
                    style={{ backgroundColor: '#E3F0E6', border: `1.5px solid ${C.green}` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: C.red, color: C.bg }}>
                        {m.correction.errorType || 'correction'}
                      </span>
                    </div>
                    {m.correction.corrected && (
                      <div className="flex items-start gap-2 mb-2">
                        <button onClick={() => speakGerman(m.correction.corrected)}
                          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: C.green, color: C.bg }}>
                          <Volume2 size={10} />
                        </button>
                        <div className="font-display font-bold text-sm" style={{ color: C.ink }}>
                          {m.correction.highlightRight && m.correction.corrected.toLowerCase().includes(m.correction.highlightRight.toLowerCase()) ? (
                            (() => {
                              const t = m.correction.highlightRight
                              const idx = m.correction.corrected.toLowerCase().indexOf(t.toLowerCase())
                              if (idx < 0) return m.correction.corrected
                              return (
                                <>
                                  {m.correction.corrected.slice(0, idx)}
                                  <span style={{ backgroundColor: '#C7E8D0', padding: '0 3px', borderRadius: 3, fontWeight: 900 }}>
                                    {m.correction.corrected.slice(idx, idx + t.length)}
                                  </span>
                                  {m.correction.corrected.slice(idx + t.length)}
                                </>
                              )
                            })()
                          ) : m.correction.corrected}
                        </div>
                      </div>
                    )}
                    {m.correction.errorExplanation && (
                      <div className="flex gap-1.5 items-start">
                        <Lightbulb size={11} style={{ color: C.gold, flexShrink: 0, marginTop: 2 }} fill={C.gold} />
                        <p className="font-body text-xs leading-snug" style={{ color: C.ink }}>
                          {m.correction.errorExplanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {m.rating && m.rating.level && (
                  <UserMessageRating rating={m.rating} correctionOk={m.correction?.ok !== false} />
                )}
              </div>
            )}
          </div>
        ))}

        {thinking && (
          <div className="flex items-start gap-2 anim-rise">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: C.ink, color: C.bg }}>
              <span className="text-xs">{scene.emoji}</span>
            </div>
            <div className="rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5"
              style={{ backgroundColor: C.bg, border: `1.5px solid ${C.border}` }}>
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
            </div>
          </div>
        )}
      </div>

      {!thinking && messages.length > 0 && messages[messages.length - 1]?.role === 'user' && messages[messages.length - 1]?.accepted === false && (
        <div className="mb-2 flex items-center gap-1.5 flex-shrink-0" style={{ color: C.gold }}>
          <RotateCcw size={11} />
          <span className="font-mono text-[10px] tracking-wider uppercase">Fix your message and try again</span>
        </div>
      )}

      {micError && (
        <div className="rounded-lg px-3 py-2 mb-2 flex items-center gap-2 anim-rise flex-shrink-0"
          style={{ backgroundColor: '#FCEAE7', border: `1.5px solid ${C.red}` }}>
          <X size={14} style={{ color: C.red, flexShrink: 0 }} />
          <span className="font-body text-xs" style={{ color: C.ink }}>{micError}</span>
        </div>
      )}

      {conversationDone ? (
        <BigButton onClick={finishScene} variant="success" icon={<ArrowRight size={20} />}>
          Szene beenden · See how you did
        </BigButton>
      ) : (
        <div className="flex items-end gap-2 flex-shrink-0">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !thinking) sendMessage() }}
              placeholder="Antworte auf Deutsch..."
              disabled={thinking}
              className="w-full rounded-xl px-4 py-3 pr-12 font-display text-base"
              style={{ backgroundColor: C.bg, border: `2px solid ${C.border}`, color: C.ink }}
            />
            {speechSupported && !inIframe && (
              <button
                onClick={toggleListen}
                disabled={thinking}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: isListening ? C.red : C.bgSoft,
                  color: isListening ? C.bg : C.ink,
                  border: `1.5px solid ${isListening ? C.red : C.border}`,
                }}
                aria-label={isListening ? 'Stop' : 'Speak'}>
                <Mic size={15} />
              </button>
            )}
          </div>
          <button
            onClick={sendMessage}
            disabled={!userInput.trim() || thinking}
            className="btn-tactile w-12 h-12 rounded-xl flex items-center justify-center disabled:opacity-40"
            style={{ backgroundColor: C.red, color: C.bg, '--sc': C.redDeep }}>
            <Send size={18} />
          </button>
        </div>
      )}

      {!conversationDone && stats.exchanges >= scene.minExchanges && (
        <button onClick={() => setConversationDone(true)}
          className="mt-2 font-mono text-[10px] tracking-widest uppercase opacity-50 hover:opacity-100 flex-shrink-0"
          style={{ color: C.inkSoft }}>
          End conversation early →
        </button>
      )}
    </div>
  )
}
