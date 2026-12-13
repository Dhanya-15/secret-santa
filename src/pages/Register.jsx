import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { AuthShell, Field, Notice } from '../components/AuthShell'

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v)

export default function Register() {
  const { state } = useLocation()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', address: '', wishlist: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError(''); setInfo('')
    const items = f.wishlist.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
    if (f.name.trim().length < 2) return setError('Enter your full name.')
    if (!emailOk(f.email)) return setError('Enter a valid email address.')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')
    if (f.address.trim().length < 10) return setError('Enter your complete delivery address.')
    if (!items.length) return setError('Add at least one wishlist item (one per line).')
    if (!isConfigured) return setError('Supabase is not configured. Add your keys to .env and restart.')

    setBusy(true)
    const { data, error: err } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: { data: { full_name: f.name.trim(), address: f.address.trim(), wishlist: items } },
    })
    setBusy(false)
    if (err) return setError(err.message)
    // If email confirmation is off, a session exists and the route guard redirects automatically
    if (!data.session) setInfo('Account created. Check your email and confirm your address, then log in.')
  }

  return (
    <AuthShell title="Register" subtitle="Join the Secret Santa Celebration!">
      <form onSubmit={submit} noValidate>
        <Field icon="" placeholder="Full Name" autoComplete="name" value={f.name} onChange={set('name')} />
        <Field icon="✉️" type="email" placeholder="Email Address" autoComplete="email" value={f.email} onChange={set('email')} />
        <Field icon="🔒" type="password" placeholder="Password" autoComplete="new-password" value={f.password} onChange={set('password')} />
        <Field icon="🔒" type="password" placeholder="Confirm Password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />
        <Field icon="🏠" multiline placeholder="Delivery Address" autoComplete="street-address" value={f.address} onChange={set('address')} />
        <Field icon="🎁" multiline placeholder="Your Wishlist (one item per line)" value={f.wishlist} onChange={set('wishlist')} />
        <Notice>{error}</Notice>
        <Notice kind="ok">{info}</Notice>
        <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Creating…' : '🎁 Create My Account'}</button>
      </form>
      <div className="or"><span>or</span></div>
      <Link className="btn btn-ghost btn-block" to="/login" state={state}>Already have an account? <b>Login →</b></Link>
    </AuthShell>
  )
}