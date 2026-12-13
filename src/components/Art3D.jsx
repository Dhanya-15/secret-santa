const Sp = ({ x, y, s = 1, d = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="spark" style={{ animationDelay: d + 's' }} fill="#F4DC9A" d="M0-9L2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z" />
  </g>
)

// Render once inside the page; every illustration reuses these gradients
export const Defs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      {[['Gold', '#F4DC9A', '#D5AD59', '#8F6A22'], ['Red', '#E0494B', '#B92325', '#6E1214'],
        ['Em', '#2C8A66', '#0D513C', '#04281E'], ['Ivory', '#FFFFFF', '#FFF8E9', '#D9C9A6']].map(([n, a, b, c]) => (
        <linearGradient id={'g' + n} key={n} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} />
        </linearGradient>
      ))}
      <radialGradient id="gGlow"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".45" stopColor="#F4C95D" stopOpacity=".7" /><stop offset="1" stopColor="#D5AD59" stopOpacity="0" /></radialGradient>
    </defs>
  </svg>
)

const TOP = '60,30 100,45 60,60 20,45', LEFT = '20,45 60,60 60,100 20,85', RIGHT = '60,60 100,45 100,85 60,100'
const Bow = () => (
  <g transform="translate(60 42)">
    <ellipse cx="-11" cy="-3" rx="11" ry="6" transform="rotate(-25 -11 -3)" fill="url(#gGold)" />
    <ellipse cx="11" cy="-3" rx="11" ry="6" transform="rotate(25 11 -3)" fill="url(#gGold)" />
    <circle r="4.5" fill="url(#gGold)" stroke="#8F6A22" strokeWidth=".6" />
  </g>
)

function Box({ c, open, lock, stars }) {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true">
      <polygon points={LEFT} fill={`url(#g${c})`} /><polygon points={LEFT} fill="#000" opacity=".28" />
      <polygon points={RIGHT} fill={`url(#g${c})`} /><polygon points={RIGHT} fill="#000" opacity=".08" />
      <polygon points="55,58.1 60,60 65,58.1 65,98.1 60,100 55,98.1" fill="url(#gGold)" />
      {open && <>
        <polygon points={TOP} fill="#1b0a08" />
        <polygon points="40,45 80,45 98,-8 22,-8" fill="url(#gGlow)" opacity=".55" />
        <ellipse cx="60" cy="45" rx="34" ry="14" fill="url(#gGlow)" />
      </>}
      <g transform={open ? 'translate(6 -34) rotate(10 60 45)' : undefined}>
        <polygon points="20,45 60,60 60,68 20,53" fill={`url(#g${c})`} /><polygon points="20,45 60,60 60,68 20,53" fill="#000" opacity=".3" />
        <polygon points="60,60 100,45 100,53 60,68" fill={`url(#g${c})`} />
        <polygon points={TOP} fill={`url(#g${c})`} /><polygon points={TOP} fill="#fff" opacity=".16" />
        <polygon points="60,30 64,31.5 64,58.5 60,60 56,58.5 56,31.5" fill="url(#gGold)" />
        <Bow />
      </g>
      {lock && (
        <g transform="translate(40 73) skewY(20.6)">
          <path d="M-6 -4v-5a6 6 0 0 1 12 0v5" fill="none" stroke="url(#gGold)" strokeWidth="3" />
          <rect x="-8" y="-4" width="16" height="13" rx="2" fill="url(#gGold)" /><circle cy="2" r="2" fill="#6E4B0F" />
        </g>
      )}
      {stars && <><Sp x={34} y={10} s={1.1} /><Sp x={86} y={4} s={.8} d={.8} /><Sp x={62} y={-12} s={.9} d={1.4} /></>}
      {open && !stars && <><Sp x={30} y={14} s={.8} /><Sp x={92} y={10} s={.7} d={1} /></>}
    </svg>
  )
}

export const OpenGift = () => <Box c="Red" open />
export const Surprise = () => <Box c="Em" open stars />
export const WrappedGift = () => <Box c="Red" />
export const LockedGift = () => <Box c="Em" lock />

export const Envelope = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <g transform="rotate(-8 60 66)">
      <rect x="12" y="38" width="96" height="62" rx="5" fill="url(#gIvory)" />
      <polygon points="12,100 60,66 108,100" fill="#D9C9A6" opacity=".5" />
      <polygon points="12,38 108,38 60,76" fill="#F1E5D1" stroke="#D5AD59" strokeWidth="1.2" />
      <circle cx="60" cy="72" r="8" fill="url(#gRed)" /><circle cx="60" cy="72" r="4" fill="none" stroke="#F4DC9A" strokeWidth="1" />
    </g>
    <Sp x={18} y={26} /><Sp x={100} y={34} s={.8} d={.7} /><Sp x={78} y={14} s={.6} d={1.3} />
  </svg>
)

export const Bubbles = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <rect x="8" y="20" width="68" height="42" rx="16" fill="url(#gGold)" /><polygon points="22,60 20,76 38,62" fill="#C79A3F" />
    {[28, 42, 56].map((x) => <circle key={x} cx={x} cy="41" r="4" fill="#FFF8E9" />)}
    <rect x="44" y="62" width="68" height="40" rx="16" fill="url(#gEm)" stroke="#D5AD59" strokeWidth="1.5" />
    <polygon points="98,100 104,114 86,101" fill="#0D513C" />
    <rect x="58" y="76" width="40" height="5" rx="2.5" fill="#FFF8E9" opacity=".85" /><rect x="58" y="86" width="26" height="5" rx="2.5" fill="#FFF8E9" opacity=".6" />
    <Sp x={96} y={22} s={.8} /><Sp x={14} y={84} s={.7} d={1} />
  </svg>
)

export const Pouch = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M60 34C30 52 18 88 38 106H82C102 88 90 52 60 34Z" fill="url(#gGold)" />
    <path d="M60 34C45 56 44 84 50 106H38C18 88 30 52 60 34Z" fill="#000" opacity=".13" />
    <path d="M44 38C52 46 68 46 76 38L72 28C66 34 54 34 48 28Z" fill="url(#gRed)" />
    <path d="M48 28L38 14M72 28L82 14" stroke="url(#gRed)" strokeWidth="5" strokeLinecap="round" />
    <circle cx="60" cy="76" r="13" fill="none" stroke="#8F6A22" strokeWidth="2.5" />
    <text x="60" y="82" textAnchor="middle" fontSize="16" fontWeight="700" fill="#8F6A22" fontFamily="Playfair Display,serif">¤</text>
    <ellipse cx="100" cy="104" rx="13" ry="5" fill="url(#gGold)" stroke="#8F6A22" strokeWidth=".8" />
    <Sp x={94} y={40} s={.8} /><Sp x={20} y={50} s={.6} d={1.1} />
  </svg>
)

export const Notebook = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <rect x="30" y="16" width="64" height="88" rx="5" fill="#F1E5D1" />
    <rect x="24" y="12" width="64" height="88" rx="5" fill="url(#gEm)" stroke="#D5AD59" strokeWidth="1.2" />
    <rect x="24" y="12" width="9" height="88" rx="4" fill="#000" opacity=".28" />
    {[34, 48, 62].map((y) => <g key={y}><circle cx="46" cy={y} r="3" fill="none" stroke="#F4DC9A" strokeWidth="1.5" /><rect x="54" y={y - 1.5} width="26" height="3" rx="1.5" fill="#F4DC9A" opacity=".85" /></g>)}
    <path d="M70 100v18l5-5 5 5v-18Z" fill="url(#gRed)" />
    <g transform="rotate(32 92 66)"><rect x="88" y="26" width="7" height="58" rx="3" fill="url(#gGold)" /><polygon points="88,84 95,84 91.5,96" fill="#F1E5D1" /><polygon points="90.5,92 92.5,92 91.5,96" fill="#6E1214" /></g>
    <Sp x={104} y={20} s={.7} />
  </svg>
)