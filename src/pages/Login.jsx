import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { AuthShell, Field, Notice } from '../components/AuthShell'

export default function Login() {
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Enter your email and password.')
    if (!isConfigured) return setError('Supabase is not configured. Add your keys to .env and restart.')
    setBusy(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (err) return setError(err.message)
    // No redirect needed: the route guard in main.jsx sends you to the invite link or dashboard
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your Secret Santa rooms.">
      <form onSubmit={submit} noValidate>
        <Field icon="mail" type="email" placeholder="Email Address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field icon="lock" type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Link className="forgot" to="/forgot-password">Forgot password?</Link>
        <Notice>{error}</Notice>
        <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log In'}</button>
      </form>
      <div className="or"><span>or</span></div>
      <Link className="btn btn-ghost btn-block" to="/register" state={state}>New here? <b>Register →</b></Link>
    </AuthShell>
  )
}