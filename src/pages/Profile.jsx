import { useEffect, useState } from 'react'
import { useAuth } from '../AuthContext'
import * as db from '../lib/profile'
import Shell from '../components/Shell'
import { Field, Notice } from '../components/AuthShell'

function WishRow({ item, locked, onSave, onRemove }) {
  const [text, setText] = useState(item.item_name)
  return (
    <li className="wish">
      <input aria-label="Wishlist item" value={text} maxLength={200} disabled={locked} onChange={(e) => setText(e.target.value)} />
      {text.trim() !== item.item_name && <button className="btn btn-gold" onClick={() => onSave(item.id, text)}>Save</button>}
      <button className="btn btn-ghost" disabled={locked} onClick={() => onRemove(item.id)} aria-label="Remove item">✕</button>
    </li>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', address: '' })
  const [wishes, setWishes] = useState([])
  const [locked, setLocked] = useState(false)
  const [newItem, setNewItem] = useState('')
  const [profileMsg, setProfileMsg] = useState({ kind: 'error', text: '' })
  const [wishMsg, setWishMsg] = useState('')

  useEffect(() => {
    Promise.all([db.getProfile(user.id), db.getWishlist(user.id), db.isWishlistLocked()])
      .then(([p, w, l]) => { setForm({ name: p.full_name, address: p.address }); setWishes(w); setLocked(l) })
      .catch((e) => setProfileMsg({ kind: 'error', text: e.message }))
  }, [user.id])

  async function saveProfile(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setProfileMsg({ kind: 'error', text: 'Enter your full name.' })
    if (form.address.trim().length < 10) return setProfileMsg({ kind: 'error', text: 'Enter your complete delivery address.' })
    try { await db.saveProfile(user.id, form); setProfileMsg({ kind: 'ok', text: 'Profile saved ✓' }) }
    catch (err) { setProfileMsg({ kind: 'error', text: err.message }) }
  }

  const run = async (fn) => { setWishMsg(''); try { await fn() } catch (err) { setWishMsg(err.message) } }
  const add = (e) => { e.preventDefault(); if (newItem.trim()) run(async () => { setWishes([...wishes, await db.addWish(user.id, newItem)]); setNewItem('') }) }
  const save = (id, text) => text.trim()
    ? run(async () => { const r = await db.editWish(id, text); setWishes(wishes.map((w) => (w.id === id ? r : w))) })
    : setWishMsg('A wishlist item cannot be empty.')
  const remove = (id) => run(async () => { await db.removeWish(id); setWishes(wishes.filter((w) => w.id !== id)) })

  return (
    <Shell>
      <section className="panel">
        <h1>My profile</h1>
        <p className="meta">{user.email}</p>
        <form onSubmit={saveProfile} noValidate>
          <Field icon="👤" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field icon="🏠" multiline placeholder="Delivery Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Notice kind={profileMsg.kind}>{profileMsg.text}</Notice>
          <button className="btn btn-red">Save profile</button>
        </form>
      </section>

      <section className="panel">
        <h2>My wishlist</h2>
        {locked && <Notice kind="ok">🔒 Locked: a game you're in has started. Your wishlist was saved for your Secret Santa.</Notice>}
        {!wishes.length && <p className="meta">Nothing here yet. Add your first wish below.</p>}
        <ul className="wish-list">
          {wishes.map((w) => <WishRow key={w.id} item={w} locked={locked} onSave={save} onRemove={remove} />)}
        </ul>
        <Notice>{wishMsg}</Notice>
        {!locked && (
          <form onSubmit={add} className="wish add">
            <input aria-label="New wishlist item" placeholder="Add an item…" maxLength={200} value={newItem} onChange={(e) => setNewItem(e.target.value)} />
            <button className="btn btn-red">Add</button>
          </form>
        )}
      </section>
    </Shell>
  )
}