import { HelpCircle } from 'lucide-react'
import { C } from '../design/tokens.js'

export default function AskTutorFab({ onClick }) {
  return (
    <button onClick={onClick}
      className="btn-tactile fixed z-30 flex items-center gap-2 py-2.5 pl-3 pr-2.5 rounded-l-xl font-display font-bold text-sm"
      style={{
        right: 0, top: '50%', transform: 'translateY(-50%)',
        backgroundColor: C.gold, color: C.ink,
        border: `2px solid ${C.ink}`, borderRight: 'none',
        '--sc': C.ink, boxShadow: '-3px 0 0 0 ' + C.ink,
      }}
      aria-label="Ask your tutor">
      Tutor <HelpCircle size={15} />
    </button>
  )
}
