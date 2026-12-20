import { createPortal } from 'react-dom'

// Decorative Christmas scenery (pure SVG + CSS): snowy ground, lit pine trees and presents.
// Bottom strip on phones, tall side panels on laptops. Never intercepts clicks.
export function SceneryDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xs-g" x1="0" x2="1"><stop offset="0" stopColor="#0a3427" /><stop offset=".5" stopColor="#1d7050" /><stop offset="1" stopColor="#0d4533" /></linearGradient>
        <linearGradient id="xs-snow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe0ea" /></linearGradient>
        <linearGradient id="xs-shade" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></linearGradient>
      </defs>
      <symbol id="xs-tree" viewBox="0 0 100 160">
        <ellipse cx="50" cy="156" rx="34" ry="4" fill="#000" opacity=".25" />
        <rect x="45" y="134" width="10" height="22" rx="1" fill="#4a2f1b" />
        <path d="M50 10 L78 50 H65 L88 88 H71 L96 130 H4 L29 88 H12 L35 50 H22 Z" fill="url(#xs-g)" />
        <path d="M50 10 L62 28 L50 24 L38 28 Z M22 50 H78 L72 56 L60 52 L50 57 L40 52 L28 56 Z M12 88 H88 L82 95 L68 90 L50 96 L32 90 L18 95 Z M4 130 H96 L90 138 L72 132 L50 139 L28 132 L10 138 Z" fill="url(#xs-snow)" opacity=".95" />
        <polygon points="50,0 53,8 62,8 55,13 58,22 50,16 42,22 45,13 38,8 47,8" fill="#ffd966" />
        {[[38, 36, '#ffd36b'], [60, 42, '#ff6b6b'], [28, 70, '#7bd49a'], [50, 66, '#ffd36b'], [72, 74, '#ff6b6b'], [20, 108, '#ffd36b'], [44, 100, '#7bd49a'], [66, 106, '#ff6b6b'], [82, 118, '#ffd36b'], [34, 124, '#ff6b6b'], [58, 122, '#7bd49a']].map(([x, y, c], i) => (
          <circle key={i} className="xs-lt" cx={x} cy={y} r="2.6" fill={c} style={{ animationDelay: (i % 5) * 0.35 + 's' }} />
        ))}
      </symbol>
      <symbol id="xs-gifts" viewBox="0 0 120 80">
        <ellipse cx="60" cy="78" rx="54" ry="3.5" fill="#000" opacity=".25" />
        <rect x="4" y="34" width="52" height="44" rx="3" fill="#b82527" /><rect x="4" y="34" width="52" height="44" rx="3" fill="url(#xs-shade)" />
        <rect x="26" y="34" width="8" height="44" fill="#f0cf7a" /><rect x="4" y="52" width="52" height="7" fill="#f0cf7a" opacity=".9" />
        <path d="M30 34 C14 14 8 30 28 34 Z M30 34 C46 14 52 30 32 34 Z" fill="#f4d98c" /><circle cx="30" cy="34" r="3.2" fill="#d9a93f" />
        <rect x="58" y="46" width="42" height="32" rx="3" fill="#146b4a" /><rect x="58" y="46" width="42" height="32" rx="3" fill="url(#xs-shade)" />
        <rect x="75" y="46" width="7" height="32" fill="#e9565a" /><rect x="58" y="59" width="42" height="6" fill="#e9565a" opacity=".9" />
        <rect x="40" y="14" width="34" height="22" rx="3" fill="#d9a93f" /><rect x="40" y="14" width="34" height="22" rx="3" fill="url(#xs-shade)" />
        <rect x="53" y="14" width="7" height="22" fill="#b82527" />
        <path d="M57 14 C46 2 42 12 55 14 Z M57 14 C68 2 72 12 59 14 Z" fill="#c9302f" />
      </symbol>
    </svg>
  )
}

const Mound = ({ className }) => (
  <svg className={className} viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 52 Q60 18 130 40 T260 34 T400 46 V100 H0 Z" fill="url(#xs-snow)" />
    <path d="M0 62 Q80 40 160 58 T320 52 T400 62 V100 H0 Z" fill="#fff" opacity=".7" />
  </svg>
)
const T = ({ s }) => <svg className="xs-tree" style={s} aria-hidden="true"><use href="#xs-tree" /></svg>
const G = ({ s }) => <svg className="xs-gifts" style={s} aria-hidden="true"><use href="#xs-gifts" /></svg>

export default function XmasScenery({ inline = false }) {
  const scene = (
    <div className="xs" aria-hidden="true">
      <SceneryDefs />
      <div className="xs-bottom">
        <T s={{ left: '-1%', height: '9.5rem', bottom: '1.4rem' }} />
        <T s={{ left: '15%', height: '6.2rem', bottom: '1.6rem' }} />
        <G s={{ left: '33%', height: '3.4rem', bottom: '1.5rem' }} />
        <G s={{ right: '30%', height: '2.8rem', bottom: '1.4rem' }} />
        <T s={{ right: '10%', height: '7.6rem', bottom: '1.5rem' }} />
        <T s={{ right: '-2%', height: '10rem', bottom: '1.3rem' }} />
        <Mound className="xs-mound" />
      </div>
      {['left', 'right'].map((side) => (
        <div key={side} className={'xs-side ' + side}>
          <T s={{ left: '-14%', width: '92%', bottom: '3.4rem' }} />
          <T s={{ left: '58%', width: '46%', bottom: '3.8rem' }} />
          <G s={{ left: '26%', width: '58%', bottom: '1.7rem' }} />
          <Mound className="xs-mound" />
        </div>
      ))}
    </div>
  )
  // Portalled to <body> so page layout rules can never squeeze or offset it
  return inline ? scene : createPortal(scene, document.body)
}