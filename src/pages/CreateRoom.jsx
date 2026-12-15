import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createRoom, symbolOf } from '../lib/rooms'
import Shell from '../components/Shell'
import { Field, CurrencySelect, Notice } from '../components/AuthShell'

export default function CreateRoom() {
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', currency: 'INR', min: '500', max: '1000', date: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const sym = symbolOf(f.currency)

  async function submit(e) {
    e.preventDefault()
    setError('')
    const min = Number(f.min), max = Number(f.max)
    if (f.name.trim().length < 2) return setError('Give your group a name (at least 2 characters).')
    if (!(min >= 0) || !(max >= 0)) return setError('Enter a valid budget.')
    if (min > max) return setError('Minimum budget cannot be more than the maximum.')
    setBusy(true)
    try {
      nav('/rooms/' + (await createRoom({ name: f.name.trim(), min, max, date: f.date, currency: f.currency })))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Shell>
      <section className="panel">
        <h1>Create a room</h1>
        <p className="meta">You'll be the administrator. You get an invitation link to share after this step.</p>
        <form onSubmit={submit} noValidate>
          <Field icon="gift" placeholder="Group name (e.g. Office Secret Santa)" value={f.name} onChange={set('name')} />
          <CurrencySelect value={f.currency} onChange={set('currency')} />
          <div className="row">
            <Field icon={sym} type="number" min="0" placeholder={`Minimum budget (${sym})`} value={f.min} onChange={set('min')} />
            <Field icon={sym} type="number" min="0" placeholder={`Maximum budget (${sym})`} value={f.max} onChange={set('max')} />
          </div>
          <Field icon="calender" type="date" placeholder="Gift exchange date (optional)" value={f.date} onChange={set('date')} />
          <Notice>{error}</Notice>
          <button className="btn btn-red btn-block" disabled={busy}>{busy ? 'Creating…' : 'Create Room'}</button>
        </form>
      </section>
    </Shell>
  )
}