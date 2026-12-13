import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { AuthShell, Field, Notice } from '../components/AuthShell'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.')
    if (!isConfigured) return setError('Supabase is not configured. Add your keys to .env and restart.')
    setBusy(true)
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + '/reset-password',
    })
    setBusy(false)
    if (err) return setError(err.message)
    setSent(true)
  }

  return (
    <AuthShell title="Forgot password?" subtitle="We'll email you a link to set a new one.">
      {sent ? (
        <Notice kind="ok">If an account exists for {email}, a reset link is on its way. Check your inbox and spam folder.</Notice>
      ) : (
        <form onSubmit={submit} noValidate>
          <Field icon="mail" type="email" placeholder="Email Address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Notice>{error}</Notice>
          <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Sending…' : 'Send Reset Link'}</button>
        </form>
      )}
      <div className="or"><span>or</span></div>
      <Link className="btn btn-ghost btn-block" to="/login">Back to <b>Login →</b></Link>
    </AuthShell>
  )
}
