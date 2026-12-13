import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import { AuthShell, Field, Notice } from '../components/AuthShell'

export default function ResetPassword() {
  const nav = useNavigate()
  const { session, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) return setError(err.message)
    nav('/dashboard')
  }

  return (
    <AuthShell title="New password" subtitle="Choose a password you haven't used before.">
      {!loading && !session ? (
        <>
          <Notice>This reset link is invalid or has expired. Request a new one.</Notice>
          <Link className="btn btn-red btn-block" to="/forgot-password">Request new link</Link>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <Field icon="lock" type="password" placeholder="New Password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field icon="lock" type="password" placeholder="Confirm New Password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Notice>{error}</Notice>
          <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Saving…' : 'Save Password'}</button>
        </form>
      )}
    </AuthShell>
  )
}
