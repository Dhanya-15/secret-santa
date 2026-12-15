import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import { AuthShell, Field, Notice, useCardMotion } from '../components/AuthShell'

export default function Login() {
  const { state } = useLocation()
  const { holdRedirect } = useAuth()
  const { motion, leave, goto } = useCardMotion()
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
    holdRedirect(true)   // keep this page on screen until the exit animation finishes
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) { holdRedirect(false); setBusy(false); return setError(err.message) }

    await leave()        // 3D exit
    holdRedirect(false)  // now the app redirects to your dashboard (or the invite you came from)
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your Secret Santa rooms." motion={motion}>
      <form onSubmit={submit} noValidate>
        <Field icon="mail" type="email" placeholder="Email Address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field icon="lock" type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Link className="forgot" to="/forgot-password">Forgot password?</Link>
        <Notice>{error}</Notice>
        <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Logging in...' : 'Log In'}</button>
      </form>
      <div className="or"><span>or</span></div>
      <Link className="btn btn-ghost btn-block" to="/register" state={state} onClick={goto('/register', state)}>
        New here? <b>Register →</b>
      </Link>
    </AuthShell>
  )
}