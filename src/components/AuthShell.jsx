import { useState } from 'react'
import { Link } from 'react-router-dom'
import Snow from './Snow'
import { CURRENCIES } from '../lib/rooms'

export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="auth-scene">
      <Snow />
      <header className="auth-top">
        <Link to="/" className="logo"><span className="logo-gift">🎁</span>Secret Santa</Link>
        <p className="tagline">Share Joy • Spread Kindness • Make it Magical</p>
      </header>
      <section className="auth-sign" aria-hidden="true">
        <div className="sign-board">
          <p>Make Christmas<br />a Little More</p>
          <strong>Magical</strong>
        </div>
      </section>
      <section className="auth-card">
        <div className="bells" aria-hidden="true">🔔</div>
        <h1>{title}</h1>
        <p className="sub">{subtitle}</p>
        {children}
        <div className="trees" aria-hidden="true">🌲🌲🎄🌲🌲</div>
      </section>
    </main>
  )
}

export function Field({ icon, type = 'text', multiline, ...rest }) {
  const [show, setShow] = useState(false)
  const isPw = type === 'password'
  return (
    <label className="field">
      <span className="ico" aria-hidden="true">{icon}</span>
      {multiline
        ? <textarea rows={3} aria-label={rest.placeholder} {...rest} />
        : <input type={isPw && show ? 'text' : type} aria-label={rest.placeholder} {...rest} />}
      {isPw && (
        <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? '🙈' : '👁'}
        </button>
      )}
    </label>
  )
}

export const Notice = ({ kind = 'error', children }) =>
  children ? <p className={'notice ' + kind} role={kind === 'error' ? 'alert' : 'status'}>{children}</p> : null
export const CurrencySelect = (props) => (
  <label className="field">
    <span className="ico" aria-hidden="true">💱</span>
    <select aria-label="Currency" {...props}>
      {CURRENCIES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
    </select>
  </label>
)