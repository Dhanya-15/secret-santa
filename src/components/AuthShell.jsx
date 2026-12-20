import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Snow from './Snow'
import { CURRENCIES } from '../lib/rooms'

const svg = (children) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const ICONS = {
  info: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>),
  flag: svg(<><path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" /></>),
  user: svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>),
  mail: svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  lock: svg(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  home: svg(<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" />),
  gift: svg(<><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v9h14v-9M12 8v13" /><path d="M12 8C9.5 8 8 6.8 8 5.5S9 4 10 4c1.6 0 2 2.4 2 4Zm0 0c2.5 0 4-1.2 4-2.5S15 4 14 4c-1.6 0-2 2.4-2 4Z" /></>),
  coin: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5H15" /></>),
  eye: svg(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: svg(<><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1" /></>),
  copy: svg(<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>),
  refresh: svg(<><path d="M20 11a8 8 0 0 0-14-4L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14 4l2-2" /><path d="M20 20v-5h-5" /></>),
  check: svg(<path d="M5 12.5l4.5 4.5L19 7.5" />),
  trash: svg(<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />),
  phone: svg(<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>),
}

Object.assign(ICONS, {
  calendar: svg(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  rooms: svg(<><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></>),
  logout: svg(<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9" />),
  arrow: svg(<path d="M5 12h14M13 6l6 6-6 6" />),
  users: svg(<><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.6 3.1-6 7-6s7 2.4 7 6" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2.4.7 4 2.5 4 5.8" /></>),
  send: svg(<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />),
  exit: svg(<><path d="M13 4h3a2 2 0 0 1 2 2v14" /><path d="M2 20h3M13 20h9M10 12v.01" /><path d="M13 4.56v16.16a1 1 0 0 1-1.24.97L5 20V5.56a2 2 0 0 1 1.5-1.94l4-1A2 2 0 0 1 13 4.56Z" /></>),
  link: svg(<><path d="M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>),
})

const Bow = () => (
  <svg className="acard-bow" viewBox="0 0 64 42" aria-hidden="true">
    <defs>
      <linearGradient id="bowg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F4DC9A" /><stop offset="1" stopColor="#C79A3F" />
      </linearGradient>
    </defs>
    <path d="M32 22C22 4 4 6 6 18c2 11 20 6 26 4Z" fill="url(#bowg)" />
    <path d="M32 22c10-18 28-16 26-4-2 11-20 6-26 4Z" fill="url(#bowg)" />
    <path d="M30 24 20 40M34 24l10 16" stroke="#B8903F" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="22" r="5" fill="#E8C877" stroke="#B8903F" />
  </svg>
)

// Fixed full-screen page. Only the card body scrolls; header and footer stay put.
export function AuthShell({ title, subtitle, children, footer, motion = '' }) {
  return (
    <main className="auth">
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-shade" aria-hidden="true" />
      <Snow count={26} />
      <div className="sparks" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ left: (i * 37) % 100 + '%', animationDelay: -(i * 1.3) + 's', animationDuration: 8 + (i % 5) * 2 + 's' }} />
        ))}
      </div>

      <header className="auth-brand">
        <Link to="/" className="logo">{ICONS.gift}Secret Santa</Link>
      </header>

      <div className="auth-tag" aria-hidden="true">
        <p>Make Christmas a Little More</p>
        <strong>Magical</strong>
      </div>

      <section className={'acard ' + motion}>
        <div className="acard-head">
          <Bow />
          <h1>{title}</h1>
          <p className="acard-sub">{subtitle}</p>
        </div>
        <div className="acard-body">{children}</div>
        {footer && <div className="acard-foot">{footer}</div>}
      </section>
    </main>
  )
}

// `icon` may be a key from ICONS (user, mail, lock, home, gift, coin) or any plain text
export function Field({ icon, type = 'text', multiline, label, labelExtra, req, ...rest }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPw = type === 'password'
  return (
    <div className="fgroup">
      {label && (
        <div className="lbl-row">
          <label className="lbl" htmlFor={id}>{label}{req && <span className="req" aria-hidden="true"> *</span>}</label>
          {labelExtra}
        </div>
      )}
      <div className="field" data-ph={type === 'date' ? rest.placeholder : undefined} data-empty={type === 'date' && !rest.value ? '1' : undefined}>
        <span className="ico" aria-hidden="true">{ICONS[icon] ?? icon}</span>
        {multiline
          ? <textarea id={id} rows={2} aria-label={label || rest.placeholder} {...rest} />
          : <input id={id} type={isPw && show ? 'text' : type} aria-label={label || rest.placeholder} aria-required={req || undefined} {...rest} />}
        {isPw && (
          <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? ICONS.eyeOff : ICONS.eye}
          </button>
        )}
      </div>
    </div>
  )
}

export const Notice = ({ kind = 'error', children }) =>
  children ? <p className={'notice ' + kind} role={kind === 'error' ? 'alert' : 'status'}>{children}</p> : null

export const CurrencySelect = ({ label, noIcon, ...props }) => {
  const id = useId()
  return (
    <div className="fgroup">
      {label && <div className="lbl-row"><label className="lbl" htmlFor={id}>{label}</label></div>}
      <div className={'field' + (noIcon ? ' field-plain' : '')}>
        {!noIcon && <span className="ico" aria-hidden="true">{ICONS.coin}</span>}
        <span className="ico" aria-hidden="true">{ICONS.coin}</span>
        <select id={id} aria-label={label || 'Currency'} {...props}>
          {CURRENCIES.map(([code, text]) => <option key={code} value={code}>{text}</option>)}
        </select>
      </div>
    </div>
  )
}

// 3D card motion: 'leaving' (exit before navigating) or 'flip' (a full turn)
export function useCardMotion() {
  const nav = useNavigate()
  const [motion, setMotion] = useState('')
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms))
  const leave = async () => { setMotion('leaving'); await wait(650) }
  // Click handler for links that switch between Login and Register
  const goto = (to, state) => async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    setMotion('leaving')
    await wait(450)
    nav(to, { state })
  }
  return { motion, setMotion, leave, goto }
}