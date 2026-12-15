import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import { AuthShell, Field, Notice, ICONS, useCardMotion } from '../components/AuthShell'

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v)

export default function Register() {
  const { state } = useLocation()
  const { holdRedirect } = useAuth()
  const { motion, setMotion, leave, goto } = useCardMotion()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError(''); setInfo('')
    if (f.name.trim().length < 2) return setError('Enter your full name.')
    if (!emailOk(f.email)) return setError('Enter a valid email address.')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')
    if (!isConfigured) return setError('Supabase is not configured. Add your keys to .env and restart.')

    setBusy(true)
    holdRedirect(true)   // keep this page on screen until the exit animation finishes
    const { data, error: err } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: { data: { full_name: f.name.trim() } },
    })
    if (err) { holdRedirect(false); setBusy(false); return setError(err.message) }

    if (data.session) {            // signed in straight away: 3D exit, then the app moves on
      await leave()
      holdRedirect(false)
      return
    }
    holdRedirect(false)            // email confirmation is on: celebrate with a flip
    setBusy(false)
    setMotion('flip')
    setInfo('Account created. Check your email and confirm your address, then log in.')
  }

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Join the Secret Santa Celebration!"
      motion={motion}
      footer={
        <>
          <Notice>{error}</Notice>
          <Notice kind="ok">{info}</Notice>
          <button className="btn btn-red btn-block" form="register-form" disabled={busy}>
            {ICONS.gift}{busy ? 'Creating...' : 'Create My Account'}
          </button>
          <p className="alt">
            Already have an account? <Link to="/login" state={state} onClick={goto('/login', state)}>Login</Link>
          </p>
        </>
      }
    >
      <form id="register-form" onSubmit={submit} noValidate>
        <Field label="Full Name" icon="user" placeholder="Your full name" autoComplete="name" value={f.name} onChange={set('name')} />
        <Field label="Email Address" icon="mail" type="email" placeholder="you@example.com" autoComplete="email" value={f.email} onChange={set('email')} />
        <Field label="Password" icon="lock" type="password" placeholder="At least 8 characters" autoComplete="new-password" value={f.password} onChange={set('password')} />
        <Field label="Confirm Password" icon="lock" type="password" placeholder="Repeat your password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />
      </form>
    </AuthShell>
  )
}