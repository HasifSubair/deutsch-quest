import { C } from '../design/tokens.js'

export default function Stamp({ children, color = C.red }) {
  return <span className="stamp" style={{ color }}>{children}</span>
}
