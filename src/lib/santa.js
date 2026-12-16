import { fireConfetti } from './confetti'

const SVG = `<svg viewBox="0 0 620 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="sfRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0585a"/><stop offset="1" stop-color="#8f1b1d"/></linearGradient>
<linearGradient id="sfGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E7B0"/><stop offset=".5" stop-color="#D5AD59"/><stop offset="1" stop-color="#9a7428"/></linearGradient>
<linearGradient id="sfBrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98450"/><stop offset="1" stop-color="#6b4223"/></linearGradient>
<g id="sfDeer">
<path d="M16 40 6 62M24 44 16 64M60 44 74 62M54 44 62 64" stroke="#5a3719" stroke-width="5" stroke-linecap="round" fill="none"/>
<ellipse cx="40" cy="38" rx="30" ry="14" fill="url(#sfBrown)"/>
<path d="M60 32Q72 28 76 12L88 14Q86 34 70 46Z" fill="#a06c3e"/>
<ellipse cx="88" cy="14" rx="11" ry="7" transform="rotate(18 88 14)" fill="#b98450"/>
<circle cx="90" cy="11" r="1.8" fill="#2a1608"/>
<ellipse cx="80" cy="12" rx="3" ry="5" transform="rotate(-20 80 12)" fill="#8a5a33"/>
<path d="M82 8 78-4M80 2 73-1M85 7 90-6M88 0 95-2" stroke="#EAD9AE" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M12 34Q4 28 8 24 14 28 16 34Z" fill="#f4ead0"/>
<path d="M50 26Q56 40 50 52" stroke="url(#sfGold)" stroke-width="3.2" fill="none"/>
</g>
</defs>
<g transform="translate(0 40)">
<rect x="58" y="22" width="36" height="34" rx="3" fill="#0D513C"/><rect x="73" y="22" width="6" height="34" fill="url(#sfGold)"/><rect x="58" y="36" width="36" height="6" fill="url(#sfGold)"/>
<path d="M76 22c-8-12-18-4-8 0M76 22c8-12 18-4 8 0" stroke="#D5AD59" stroke-width="3" fill="none"/>
<rect x="98" y="12" width="32" height="44" rx="3" fill="#B92325"/><rect x="111" y="12" width="6" height="44" fill="url(#sfGold)"/><rect x="98" y="30" width="32" height="6" fill="url(#sfGold)"/>
<rect x="26" y="30" width="30" height="26" rx="3" fill="#F3E7CF"/><rect x="38" y="30" width="6" height="26" fill="url(#sfGold)"/>
<ellipse cx="152" cy="42" rx="18" ry="16" fill="url(#sfRed)"/>
<path d="M168 40 188 50" stroke="#B92325" stroke-width="7" stroke-linecap="round"/><circle cx="190" cy="51" r="4.5" fill="#fff"/>
<circle cx="152" cy="22" r="9" fill="#f2c9a0"/><ellipse cx="152" cy="29" rx="9" ry="7" fill="#fff"/>
<path d="M142 18Q144-4 166 6 158 6 161 18Z" fill="url(#sfRed)"/><rect x="141" y="16" width="22" height="5" rx="2.5" fill="#fff"/><circle cx="168" cy="6" r="4.5" fill="#fff"/>
<path d="M14 58Q8 40 24 38 26 52 40 56L200 56Q222 54 226 30 236 60 206 86L38 86Q16 84 14 58Z" fill="url(#sfRed)"/>
<path d="M30 56 206 56" stroke="url(#sfGold)" stroke-width="4" stroke-linecap="round"/>
<path d="M22 100 206 100Q236 100 232 70" stroke="url(#sfGold)" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M60 100 64 82M150 100 146 82" stroke="url(#sfGold)" stroke-width="4"/>
</g>
<path d="M192 91Q250 80 318 78M318 78Q380 72 433 70M433 70Q490 62 548 58" stroke="url(#sfGold)" stroke-width="1.8" fill="none" opacity=".85"/>
<use href="#sfDeer" transform="translate(270 38)"/><use href="#sfDeer" transform="translate(385 30)"/>
<g transform="translate(500 18)"><use href="#sfDeer"/><circle cx="98" cy="17" r="7" fill="#ff5a5a" opacity=".35"/><circle cx="98" cy="17" r="3.4" fill="#E0272B"/></g>
</svg>`

let flying = false
const GIFT_BG = 'linear-gradient(90deg,transparent 40%,#D5AD59 40% 60%,transparent 60%),linear-gradient(0deg,transparent 40%,#D5AD59 40% 60%,transparent 60%),#B92325'

// Santa, his sleigh of gifts and the reindeer fly across the whole page, with confetti
export function flySanta() {
  if (flying || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  flying = true
  const W = window.innerWidth
  const w = Math.min(560, W * .82)
  const el = document.createElement('div')
  Object.assign(el.style, { position: 'fixed', zIndex: 60, left: 0, top: 9 + Math.random() * 10 + 'vh', width: w + 'px', pointerEvents: 'none', willChange: 'transform' })
  el.innerHTML = SVG
  const svg = el.firstChild
  svg.style.cssText = 'width:100%;height:auto;display:block;filter:drop-shadow(0 12px 14px rgba(0,0,0,.35))'
  document.body.appendChild(el)
  svg.animate([{ transform: 'translateY(-5px) rotate(-1.2deg)' }, { transform: 'translateY(6px) rotate(1.2deg)' }],
    { duration: 900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' })
  const dur = Math.max(6500, W * 6)
  const run = el.animate([{ transform: `translate(${-w - 40}px,0)` }, { transform: `translate(${W + 40}px,-8vh)` }],
    { duration: dur, easing: 'cubic-bezier(.35,.1,.65,.9)' })
  fireConfetti(3200)
  const mid = setTimeout(() => fireConfetti(2800), dur * .45)
  let n = 0
  const trail = setInterval(() => {
    const r = el.getBoundingClientRect()
    for (let i = 0; i < 2; i++) {
      const sp = document.createElement('i'), size = 4 + Math.random() * 6
      Object.assign(sp.style, { position: 'fixed', zIndex: 59, pointerEvents: 'none', borderRadius: '50%', background: '#F4DC9A',
        boxShadow: '0 0 10px 2px rgba(244,200,100,.8)', width: size + 'px', height: size + 'px',
        left: r.left + r.width * .06 + Math.random() * 24 + 'px', top: r.top + r.height * (.5 + Math.random() * .35) + 'px' })
      document.body.appendChild(sp)
      sp.animate([{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${-20 - Math.random() * 30}px,${30 + Math.random() * 50}px) scale(.3)` }],
        { duration: 900 + Math.random() * 500 }).onfinish = () => sp.remove()
    }
    if (n++ % 6 === 0) {                         // a small gift tumbles out of the sleigh
      const g = document.createElement('i')
      Object.assign(g.style, { position: 'fixed', zIndex: 59, pointerEvents: 'none', width: '16px', height: '16px', borderRadius: '2px', background: GIFT_BG,
        left: r.left + r.width * .3 + 'px', top: r.top + r.height * .55 + 'px' })
      document.body.appendChild(g)
      g.animate([{ opacity: 1, transform: 'translateY(0) rotate(0)' }, { opacity: 0, transform: `translateY(${window.innerHeight * .4}px) rotate(${240 + Math.random() * 200}deg)` }],
        { duration: 1700, easing: 'cubic-bezier(.4,0,.8,.6)' }).onfinish = () => g.remove()
    }
  }, 120)
  run.onfinish = () => { clearInterval(trail); clearTimeout(mid); el.remove(); flying = false }
}