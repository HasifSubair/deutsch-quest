import { C } from '../design/tokens.js'

export default function BigButton({ children, onClick, disabled, variant = 'primary', icon }) {
  const s = {
    primary:   { bg: C.red,   fg: C.bg,  sh: C.redDeep },
    secondary: { bg: C.bg,    fg: C.ink, sh: C.ink, bd: `2px solid ${C.ink}` },
    success:   { bg: C.green, fg: C.bg,  sh: '#1E4A30' },
    gold:      { bg: C.gold,  fg: C.ink, sh: C.ink, bd: `2px solid ${C.ink}` },
  }[variant]
  return (
    <button onClick={onClick} disabled={disabled}
      className="btn-tactile w-full py-4 px-6 rounded-xl font-display font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ backgroundColor: s.bg, color: s.fg, border: s.bd || 'none', '--sc': s.sh }}>
      {children}{icon}
    </button>
  )
}
