import { useEffect, useState } from 'react'
import { useAuth } from '../AuthContext'
import * as db from '../lib/profile'
import Shell from '../components/Shell'
import { Field, Notice, ICONS } from '../components/AuthShell'

const TRASH = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
)

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '?'
const norm = (s = '') => s.trim().replace(/\s+/g, ' ').toLowerCase()
const itemsLabel = (n) => `${n} ${n === 1 ? 'item' : 'items'}`

function WishRow({ n, item, locked, onSave, onRemove }) {
  const [text, setText] = useState(item.item_name)
  const changed = text.trim() !== item.item_name
  return (
    <li className="witem" style={{ '--i': n }}>
      <span className="wnum">{n}</span>
      <input
        aria-label={'Wishlist item ' + n} value={text} maxLength={200} disabled={locked}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && changed) onSave(item.id, text) }}
      />
      {changed && !locked && (
        <button type="button" className="btn btn-gold btn-sm" onClick={() => onSave(item.id, text)}>Save</button>
      )}
      <button type="button" className="icon-btn" disabled={locked} onClick={() => onRemove(item.id)} aria-label={'Remove item ' + n}>
        {TRASH}
      </button>
    </li>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', address: '' })
  const [orig, setOrig] = useState(null)
  const [wishes, setWishes] = useState([])
  const [locked, setLocked] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newItem, setNewItem] = useState('')
  const [pMsg, setPMsg] = useState({ kind: 'error', text: '' })
  const [wMsg, setWMsg] = useState('')

  useEffect(() => {
    Promise.all([db.getProfile(user.id), db.getWishlist(user.id), db.isWishlistLocked()])
      .then(([p, w, l]) => {
        const v = { name: p.full_name, address: p.address }
        setForm(v); setOrig(v); setWishes(w); setLocked(l)
      })
      .catch((e) => setPMsg({ kind: 'error', text: e.message }))
      .finally(() => setLoaded(true))
  }, [user.id])

  const dirty = orig && (form.name.trim() !== orig.name || form.address.trim() !== orig.address)

  async function saveProfile(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setPMsg({ kind: 'error', text: 'Enter your full name.' })
    if (form.address.trim().length < 10) return setPMsg({ kind: 'error', text: 'Enter your complete delivery address.' })
    setSaving(true)
    try {
      await db.saveProfile(user.id, form)
      const v = { name: form.name.trim(), address: form.address.trim() }
      setForm(v); setOrig(v)
      setPMsg({ kind: 'ok', text: 'Saved' })
    } catch (err) { setPMsg({ kind: 'error', text: err.message }) }
    finally { setSaving(false) }
  }

  const run = async (fn) => { setWMsg(''); try { await fn() } catch (err) { setWMsg(err.message) } }
  const add = (e) => {
    e.preventDefault()
    if (!newItem.trim()) return
    if (wishes.some((w) => norm(w.item_name) === norm(newItem))) return setWMsg('That item is already on your wishlist.')
    run(async () => { setWishes([...wishes, await db.addWish(user.id, newItem)]); setNewItem('') })
  }
  const save = (id, text) => text.trim()
    ? wishes.some((w) => w.id !== id && norm(w.item_name) === norm(text))
      ? setWMsg('That item is already on your wishlist.')
      : run(async () => { const r = await db.editWish(id, text); setWishes(wishes.map((w) => (w.id === id ? r : w))) })
    : setWMsg('A wishlist item cannot be empty.')
  const remove = (id) => run(async () => { await db.removeWish(id); setWishes(wishes.filter((w) => w.id !== id)) })

  if (!loaded) return <Shell wide><div className="spin" role="status" aria-label="Loading" /></Shell>

  return (
    <Shell wide>
      <div className="pf">
        <section className="pf-hero">
          <div className="pf-cover" aria-hidden="true" />
          <div className="pf-id">
            <div className="avatar" aria-hidden="true">{initials(orig?.name)}</div>
            <h1 className="pf-name">{orig?.name || 'Your profile'}</h1>
            <p className="pf-mail">{user.email}</p>
            <div className="pf-badges">
              <span className="chip">{ICONS.gift}{itemsLabel(wishes.length)}</span>
              {locked
                ? <span className="chip lock">{ICONS.lock}Wishlist locked</span>
                : <span className="chip ok">Tap to edit</span>}
            </div>
          </div>
        </section>

        <div className="pf-grid">
          <section className="panel pf-wish">
            <div className="sec-head">
              <span className="sec-ico">{ICONS.user}</span>
              <h2>Personal details</h2>
            </div>
            <p className="sec-sub">Only your Secret Santa sees your address, and only after names are drawn.</p>
            <form onSubmit={saveProfile} noValidate>
              <Field label="Full name" icon="user" placeholder="Your full name" autoComplete="name"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Field label="Delivery address" icon="home" multiline rows={3} placeholder="House, street, city, PIN" autoComplete="street-address"
                value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <div className="pf-actions">
                <button className="btn btn-red" disabled={!dirty || saving}>{saving ? 'Saving...' : 'Save changes'}</button>
                <Notice kind={pMsg.kind}>{pMsg.text}</Notice>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="sec-head">
              <span className="sec-ico">{ICONS.gift}</span>
              <h2>My wishlist</h2>
              <span className="chip count">{itemsLabel(wishes.length)}</span>
            </div>
            {locked
              ? <Notice kind="ok">Locked: a game you are in has started. Your wishlist was saved for your Secret Santa.</Notice>
              : <p className="sec-sub">Ideas for your Secret Santa. Press Save on a row after editing it.</p>}

            {wishes.length === 0
              ? <div className="wempty">Nothing here yet. Add your first idea below.</div>
              : <ul className="wlist">
                  {wishes.map((w, i) => <WishRow key={w.id} n={i + 1} item={w} locked={locked} onSave={save} onRemove={remove} />)}
                </ul>}

            <Notice>{wMsg}</Notice>
            {!locked && (
              <form className="witem add" onSubmit={add}>
                <span className="wnum">+</span>
                <input aria-label="New wishlist item" placeholder="Add a gift idea" maxLength={200} value={newItem} onChange={(e) => setNewItem(e.target.value)} />
                <button className="btn btn-red btn-sm" disabled={!newItem.trim()}>Add</button>
              </form>
            )}
          </section>
        </div>
      </div>
    </Shell>
  )
}