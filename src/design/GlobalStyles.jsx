import { C } from './tokens.js'

export default function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;0,9..144,900&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
      .font-display{font-family:'Fraunces',serif;font-optical-sizing:auto}
      .font-body{font-family:'Manrope',system-ui,sans-serif}
      .font-mono{font-family:'JetBrains Mono',monospace}
      .paper{background-color:${C.bg};background-image:radial-gradient(circle at 1px 1px,rgba(31,26,20,0.04) 1px,transparent 0);background-size:24px 24px}
      .grain::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.25'/%3E%3C/svg%3E")}
      @keyframes pop{0%{transform:scale(.8);opacity:0}50%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
      .anim-pop{animation:pop .35s cubic-bezier(0.34,1.56,0.64,1)}
      @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
      .anim-shake{animation:shake .35s ease-in-out}
      @keyframes rise{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
      .anim-rise{animation:rise .4s ease-out both}
      @keyframes slide-up{from{transform:translateY(100%)}to{transform:translateY(0)}}
      .anim-slide-up{animation:slide-up .3s cubic-bezier(0.2,0.9,0.3,1)}
      @keyframes slide-right{from{transform:translateX(100%)}to{transform:translateX(0)}}
      .anim-slide-right{animation:slide-right .3s cubic-bezier(0.2,0.9,0.3,1)}
      @keyframes bounce-dot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}
      .bounce-dot{animation:bounce-dot 1.2s infinite}
      .btn-tactile{transition:all .12s ease;box-shadow:0 3px 0 0 var(--sc,${C.ink})}
      .btn-tactile:active:not(:disabled){transform:translateY(3px);box-shadow:0 0 0 0 var(--sc,${C.ink})}
      .stamp{display:inline-block;transform:rotate(-3deg);border:2px solid currentColor;padding:2px 10px;font-family:'Fraunces',serif;font-weight:700;letter-spacing:.05em;text-transform:uppercase;font-size:11px}
      .dashed-box{background-image:repeating-linear-gradient(0deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(90deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(180deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px),repeating-linear-gradient(270deg,${C.border},${C.border} 6px,transparent 6px,transparent 12px);background-size:2px 100%,100% 2px,2px 100%,100% 2px;background-position:0 0,0 0,100% 0,0 100%;background-repeat:no-repeat}
      input:focus,button:focus,textarea:focus{outline:none}
      input:focus-visible,textarea:focus-visible{outline:2px solid ${C.red};outline-offset:2px}
    `}</style>
  )
}
