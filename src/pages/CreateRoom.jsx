import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { hasWishlist } from '../lib/profile'
import { createRoom, symbolOf } from '../lib/rooms'
import { useMedia } from '../lib/live'
import Shell from '../components/Shell'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { Field, CurrencySelect, Notice } from '../components/AuthShell'
import ExchangeDateInfo from '../components/ExchangeDateInfo'
import { budgetError } from '../lib/rooms'

const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }

export default function CreateRoom() {
  const nav = useNavigate()
  const { user } = useAuth()
  const [needWish, setNeedWish] = useState(false)
  const wide = useMedia('(min-width: 861px)')
  const [f, setF] = useState({ name: '', currency: 'INR', min: '100', max: '1000', date: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const sym = symbolOf(f.currency)

  async function submit(e) {
    e.preventDefault()
    setError(''); setNeedWish(false)
    const min = Number(f.min), max = Number(f.max)
    if (f.name.trim().length < 2) return setError('Give your group a name (at least 2 characters).')
    const bad = budgetError(f.min, f.max)
    if (bad) return setError(bad)
    if (!f.date) return setError('Choose the gift exchange date. It is required.')
    if (f.date < todayStr()) return setError('The exchange date cannot be in the past.')
    setBusy(true)
    try {
      if (!(await hasWishlist(user.id).catch(() => true))) { setNeedWish(true); setBusy(false); return }
      nav('/rooms/' + (await createRoom({ name: f.name.trim(), min, max, date: f.date, currency: f.currency })))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Shell wide>
      <Art.Defs />
      <div className="cr">
        <aside className="cr-side">
          <p className="script">Start a celebration</p>
          <h1>Create a room</h1>
          <p className="meta">You become the host. After this step you get a private link to invite your friends.</p>
          {wide && <div className="art" aria-hidden="true"><Real3D variant="open" /></div>}
        </aside>

        <section className="panel cr-form">
          <form className="form3d" onSubmit={submit} noValidate>
            <Field label="Group name" icon="gift" placeholder="e.g. Office Secret Santa" value={f.name} onChange={set('name')} />
            <CurrencySelect label="Currency" noIcon value={f.currency} onChange={set('currency')} />
            <div className="row">
              <Field label="Minimum budget" icon={sym} type="number" min="100" step="1" inputMode="numeric" placeholder="100" value={f.min} onChange={set('min')} />
              <Field label="Maximum budget" icon={sym} type="number" min="100" step="1" inputMode="numeric" placeholder="100" value={f.max} onChange={set('max')} />
            </div>
            <Field label="Gift exchange date" req labelExtra={<ExchangeDateInfo />} icon="calendar" type="date" placeholder="Select exchange date" min={todayStr()} value={f.date} onChange={set('date')} />
            <Notice>{error}</Notice>
            {needWish && (
              <div className="wish-gate" role="note">
                <b>Add your wishlist first</b>
                <p>You need at least one wishlist item to create or join a game, so your Secret Santa knows what to get you.</p>
                <Link className="btn btn-red" to="/profile" state={{ returnTo: '/create-room' }}>Add my wishlist</Link>
              </div>
            )}
            <button className="btn btn-red btn-3d btn-block" disabled={busy}>{busy ? 'Creating...' : 'Create Room'}</button>
          </form>
        </section>
      </div>
    </Shell>
  )
}