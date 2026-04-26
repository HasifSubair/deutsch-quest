import { useState, useEffect, useRef } from 'react'
import { X, Sparkles, Send } from 'lucide-react'
import { C } from '../design/tokens.js'
import { callAnthropic } from '../lib/anthropic.js'

export default function AskTutorDrawer({ open, onClose, context, onFirstUse }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)
  const firstUseRef = useRef(false)
  const inputRef = useRef(null)

  useEffect(() => { if (open && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100) }, [open])
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight }, [messages, loading])

  if (!open || !context) return null

  async function send(q) {
    const text = (q ?? input).trim()
    if (!text || loading) return
    if (!firstUseRef.current) { firstUseRef.current = true; onFirstUse && onFirstUse() }
    const nm = [...messages, { role: 'user', content: text }]
    setMessages(nm); setInput(''); setLoading(true)

    const instructions = `You are a warm, friendly German tutor helping a junior high school student (12-14 years old) learning German at the A1 level.

Current lesson:
Title: ${context.lessonTitle}
Level: ${context.lessonLevel}

What they are looking at:
${context.currentContent}

How to answer:
- Keep answers short. 2-4 sentences for most questions.
- When you use a grammar word like "pronoun" or "conjugation", briefly explain it in plain English.
- Always include a tiny concrete example.
- Be warm and natural. No em dashes. No corporate phrases. No "Great question!" openers.
- If they are stuck on an exercise, guide them with a leading question. Don't give the answer.
- Use plain prose, no markdown headings. Light asterisk emphasis on a key word is fine.

Now reply to the student. Only your reply, no preamble.`

    const apiMessages = nm.map((m, i) => i === 0 && m.role === 'user'
      ? { role: 'user', content: `${instructions}\n\n---\nStudent's first question: ${m.content}` }
      : { role: m.role, content: m.content })

    try {
      const message = await callAnthropic({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: apiMessages,
      })
      const ans = message.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim()
      setMessages([...nm, { role: 'assistant', content: ans || "Hmm, I didn't catch that. Try asking again?" }])
    } catch (e) {
      const detail = e?.message ? ` (${e.message})` : ''
      setMessages([...nm, { role: 'assistant', content: `Sorry, couldn't reach the tutor${detail}. Try again in a second?` }])
    }
    setLoading(false)
  }

  const suggestions = ["Can you explain this another way?", "Give me another example?", "I'm stuck. What should I think about?"]

  return (
    <div className="fixed right-0 top-0 bottom-0 z-50 flex flex-col anim-slide-right"
      style={{
        width: 408,
        backgroundColor: C.bg,
        borderLeft: `1.5px solid ${C.border}`,
        boxShadow: '-8px 0 32px rgba(31,26,20,0.1)',
      }}>

      <div className="px-4 py-3 flex items-center justify-between flex-shrink-0"
        style={{ borderBottom: `1.5px solid ${C.border}` }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md flex items-center justify-center font-display font-black text-base flex-shrink-0"
            style={{ backgroundColor: C.gold, color: C.ink, transform: 'rotate(-3deg)', border: `2px solid ${C.ink}` }}>?</div>
          <div>
            <div className="font-display font-bold text-base leading-none" style={{ color: C.ink }}>Your tutor</div>
            <div className="font-mono text-[9px] tracking-widest uppercase mt-0.5 truncate max-w-[180px]"
              style={{ color: C.inkSoft }}>{context.lessonTitle}</div>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}` }}>
          <X size={14} style={{ color: C.ink }} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 min-h-0">
        {messages.length === 0 && (
          <div>
            <p className="font-body text-sm mb-4 leading-relaxed" style={{ color: C.inkSoft }}>
              Stuck or curious? I can see what you're working on. Ask me anything about it.
            </p>
            <div className="flex flex-col gap-2">
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => send(s)} disabled={loading}
                  className="text-left rounded-lg px-3 py-2.5 font-body text-sm transition-all"
                  style={{ backgroundColor: C.bgSoft, border: `1px dashed ${C.border}`, color: C.ink }}>
                  <Sparkles size={11} style={{ color: C.gold, display: 'inline', marginRight: 6, marginBottom: 2 }} fill={C.gold} />{s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`mb-3 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} anim-rise`}>
            <div className="max-w-[88%] rounded-2xl px-3.5 py-2.5 font-body text-sm leading-relaxed whitespace-pre-wrap"
              style={{
                backgroundColor: m.role === 'user' ? C.ink : C.bgSoft,
                color: m.role === 'user' ? C.bg : C.ink,
                border: m.role === 'user' ? 'none' : `1px solid ${C.border}`,
              }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start mb-3">
            <div className="rounded-2xl px-4 py-3 flex items-center gap-1.5"
              style={{ backgroundColor: C.bgSoft, border: `1px solid ${C.border}` }}>
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.15s' }} />
              <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ backgroundColor: C.ink, animationDelay: '0.3s' }} />
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 flex items-end gap-2 flex-shrink-0"
        style={{ borderTop: `1.5px solid ${C.border}` }}>
        <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Ask a question..." disabled={loading} rows={3}
          className="flex-1 rounded-2xl px-4 py-2.5 font-body text-sm resize-none"
          style={{ backgroundColor: C.bgSoft, border: `1.5px solid ${C.border}`, color: C.ink }} />
        <button onClick={() => send()} disabled={loading || !input.trim()}
          className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-40 flex-shrink-0"
          style={{ backgroundColor: C.red, color: C.bg }}><Send size={16} /></button>
      </div>
    </div>
  )
}
