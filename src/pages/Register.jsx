import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { AuthShell, Field, Notice, ICONS } from '../components/AuthShell'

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
    // With a session, the route guard sends you onward. Otherwise email confirmation is on.
    if (!data.session) setInfo('Account created. Check your email and confirm your address, then log in.')
  }

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Join the Secret Santa Celebration!"
      footer={
        <>
          <Notice>{error}</Notice>
          <Notice kind="ok">{info}</Notice>
          <button className="btn btn-red btn-block" form="register-form" disabled={busy}>
            {ICONS.gift}{busy ? 'Creating...' : 'Create My Account'}
          </button>
          <p className="alt">Already have an account? <Link to="/login" state={state}>Login</Link></p>
        </>
      }
    >
      <form id="register-form" onSubmit={submit} noValidate>
        <Field label="Full Name" icon="user" placeholder="Your full name" autoComplete="name" value={f.name} onChange={set('name')} />
        <Field label="Email Address" icon="mail" type="email" placeholder="you@example.com" autoComplete="email" value={f.email} onChange={set('email')} />
        <Field label="Password" icon="lock" type="password" placeholder="At least 8 characters" autoComplete="new-password" value={f.password} onChange={set('password')} />
        <Field label="Confirm Password" icon="lock" type="password" placeholder="Repeat your password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />
        <Field label="Delivery Address" icon="home" multiline placeholder="House, street, city, PIN" autoComplete="street-address" value={f.address} onChange={set('address')} />
        <Field label="Wishlist" icon="gift" multiline rows={3} placeholder="One gift idea per line" value={f.wishlist} onChange={set('wishlist')} />
      </form>
    </AuthShell>
  )
}