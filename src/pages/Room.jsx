import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import {
  STATUS, money, inviteUrl, savedToken, getRoom, getMembers,
  regenerateInvite, updateRoomSettings, startGame, endGame,
} from '../lib/rooms'
import { unreadCounts, onInbox } from '../lib/messages'
import { fireConfetti } from '../lib/confetti'
import Shell from '../components/Shell'
import { Field, Notice } from '../components/AuthShell'
import {
  STATUS, money, symbolOf, inviteUrl, savedToken, getRoom, getMembers,
  regenerateInvite, updateRoomSettings, startGame, endGame,
} from '../lib/rooms'
import { Field, CurrencySelect, Notice } from '../components/AuthShell'

function BudgetForm({ room }) {
  const [f, setF] = useState({
    currency: room.currency.trim(), min: String(room.minimum_budget),
    max: String(room.maximum_budget), date: room.exchange_date ?? '',
  })
  const [msg, setMsg] = useState({ kind: 'error', text: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const sym = symbolOf(f.currency)

  async function save(e) {
    e.preventDefault()
    const min = Number(f.min), max = Number(f.max)
    if (!(min >= 0) || !(max >= 0)) return setMsg({ kind: 'error', text: 'Enter a valid budget.' })
    if (min > max) return setMsg({ kind: 'error', text: 'Minimum budget cannot be more than the maximum.' })
    try {
      await updateRoomSettings(room.id, { min, max, date: f.date, currency: f.currency })
      setMsg({ kind: 'ok', text: 'Saved ✓' })
    } catch (err) { setMsg({ kind: 'error', text: err.message }) }
  }

  return (
    <form onSubmit={save} noValidate>
      <CurrencySelect value={f.currency} onChange={set('currency')} />
      <div className="row">
        <Field icon={sym} type="number" min="0" placeholder={`Minimum budget (${sym})`} value={f.min} onChange={set('min')} />
        <Field icon={sym} type="number" min="0" placeholder={`Maximum budget (${sym})`} value={f.max} onChange={set('max')} />
      </div>
      <Field icon="📅" type="date" placeholder="Gift exchange date" value={f.date} onChange={set('date')} />
      <Notice kind={msg.kind}>{msg.text}</Notice>
      <button className="btn btn-gold">Save settings</button>
    </form>
  )
}

export default function Room() {
  const { id } = useParams()
  const { user } = useAuth()
  const { state } = useLocation()
  const nav = useNavigate()
  const [room, setRoom] = useState(null)
  const [members, setMembers] = useState([])
  const [token, setToken] = useState(() => savedToken(id))
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [live, setLive] = useState(false)
  const [toast, setToast] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [starting, setStarting] = useState(false)
  const [unread, setUnread] = useState(0)
  const [endOpen, setEndOpen] = useState(false)
  const [ending, setEnding] = useState(false)
  const seen = useRef(null)
  const prevStatus = useRef(null)

  const load = useCallback(async () => {
    try {
      const [r, m] = await Promise.all([getRoom(id), getMembers(id)])
      if (!r) return setError('Room not found, or you are not a member.')

      if (prevStatus.current === 'waiting' && r.status === 'started') {
        fireConfetti()
        setToast('🎄 The game has started! Opening your gift…')
        setTimeout(() => nav('/assignment/' + id), 2500)
      }
      prevStatus.current = r.status

      if (seen.current) {
        const fresh = m.filter((x) => !seen.current.has(x.member_id))
        if (fresh.length) setToast(fresh[0].member_name + ' joined the room 🎄')
      }
      seen.current = new Set(m.map((x) => x.member_id))
      setRoom(r); setMembers(m); setError('')
    } catch (e) { setError(e.message) }
  }, [id, nav])

  // Live updates: any change to this room or its participants triggers a refresh (RLS still applies)
  useEffect(() => {
    load()
    const ch = supabase.channel('room:' + id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_participants', filter: 'room_id=eq.' + id }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: 'id=eq.' + id }, load)
      .subscribe((s) => { setLive(s === 'SUBSCRIBED'); if (s === 'SUBSCRIBED') load() })
    return () => { supabase.removeChannel(ch) }
  }, [id, load])

  // Unread anonymous-message count (only once the game has started)
  useEffect(() => {
    if (!room || !room.started_at) return
    const check = () => unreadCounts(id).then((u) => setUnread(u.giving + u.receiving)).catch(() => {})
    check()
    return onInbox(user.id, check)
  }, [id, user.id, room?.started_at])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const isAdmin = room?.admin_id === user.id
  const waiting = room?.status === 'waiting'
  const admin = members.find((m) => m.is_admin)

  async function copy() {
    await navigator.clipboard.writeText(inviteUrl(token))
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }
  async function regenerate() {
    if (!window.confirm('Create a new link? The old link stops working immediately.')) return
    try { setToken(await regenerateInvite(id)); setError('') } catch (e) { setError(e.message) }
  }
  async function start() {
    setStarting(true); setError('')
    try { await startGame(id); await load() }
    catch (e) { setError(e.message) }
    finally { setStarting(false); setConfirming(false) }
  }
  async function finish() {
    setEnding(true); setError('')
    try { await endGame(id); await load() }
    catch (e) { setError(e.message) }
    finally { setEnding(false); setEndOpen(false) }
  }

  return (
    <Shell>
      {state?.joined && <Notice kind="ok">🎉 You've joined the room!</Notice>}
      {toast && <p className="toast" role="status">{toast}</p>}
      <Notice>{error}</Notice>

      {room && (
        <>
          <section className="panel">
            <p className="script">{STATUS[room.status]}</p>
            <h1>{room.room_name}</h1>
            <p className="meta">
              Room ID {room.id.slice(0, 8)} · Admin: {admin?.member_name ?? '…'} ·{' '}
              <span className={'live' + (live ? ' on' : '')}>{live ? 'Live' : 'Connecting…'}</span>
            </p>
            <p className="meta">
              🎁 Gift budget: <b>{money(room.minimum_budget, room.currency)} – {money(room.maximum_budget, room.currency)}</b>
              {room.exchange_date && <> · 📅 {new Date(room.exchange_date + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'long' })}</>}
            </p>
            <Link className="btn btn-ghost" to="/profile">✏️ Edit my wishlist</Link>
          </section>

          {room.status === 'completed' && <Notice kind="ok">🏁 This game has ended.</Notice>}

          {isAdmin && waiting && (
            <>
              <section className="panel">
                <h2>Invitation link</h2>
                {token ? (
                  <div className="invite">
                    <input readOnly aria-label="Invitation link" value={inviteUrl(token)} onFocus={(e) => e.target.select()} />
                    <button className="btn btn-red" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button>
                  </div>
                ) : (
                  <p className="meta">For security, the link is only shown right after it's created. Regenerate to get a new one to share.</p>
                )}
                <button className="btn btn-ghost" style={{ marginTop: '.8rem' }} onClick={regenerate}>🔄 Regenerate link</button>
              </section>

              <section className="panel">
                <h2>Room settings</h2>
                <BudgetForm key={room.id} room={room} />
              </section>

              <section className="panel">
                <h2>Ready to draw names?</h2>
                <p className="meta">
                  {members.length} participant{members.length === 1 ? '' : 's'} joined. Starting locks the room and everyone's
                  wishlists, and it cannot be undone.
                </p>
                <button className="btn btn-red btn-block" disabled={members.length < 2} onClick={() => setConfirming(true)}>
                  🎅 Start the game
                </button>
                {members.length < 2 && <p className="meta">You need at least 2 participants to start.</p>}
              </section>
            </>
          )}

          {room.started_at && (
            <section className="panel">
              <h2>Your Secret Santa gift</h2>
              <Link className="btn btn-red btn-block" to={'/assignment/' + id}>🎁 See who you got</Link>
              <Link className="btn btn-ghost btn-block" style={{ marginTop: '.6rem' }} to={'/messages/' + id}>
                💬 Anonymous messages{unread > 0 && <span className="dot">{unread}</span>}
              </Link>
            </section>
          )}

          {isAdmin && room.status !== 'completed' && (
            <section className="panel">
              <h2>End this game</h2>
              <p className="meta">
                {waiting ? 'Close this room without playing.' : 'Mark the exchange as finished once the gifts have been given.'}{' '}
                Ending it lets you create a new room.
              </p>
              <button className="btn btn-ghost" onClick={() => setEndOpen(true)}>🏁 End game</button>
            </section>
          )}

          <section className="panel">
            <h2>Participants ({members.length})</h2>
            <ul className="member-list">
              {members.map((m) => (
                <li key={m.member_id}>
                  <span>{m.member_name}{m.member_id === user.id && ' (you)'}</span>
                  {m.is_admin && <span className="badge">Admin</span>}
                </li>
              ))}
            </ul>
          </section>

          {confirming && (
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="start-title">
              <div className="modal-card">
                <h2 id="start-title">Start the game?</h2>
                <p>
                  This will randomly assign all <b>{members.length}</b> participants, lock the room so nobody else can join,
                  and lock every wishlist. You can't undo it.
                </p>
                <div className="modal-actions">
                  <button className="btn btn-red" onClick={start} disabled={starting}>{starting ? 'Drawing names…' : 'Yes, start'}</button>
                  <button className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={starting}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {endOpen && (
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="end-title">
              <div className="modal-card">
                <h2 id="end-title">End this game?</h2>
                <p>The room will close and nobody else can join. This can't be undone.</p>
                <div className="modal-actions">
                  <button className="btn btn-red" onClick={finish} disabled={ending}>{ending ? 'Ending…' : 'Yes, end it'}</button>
                  <button className="btn btn-ghost" onClick={() => setEndOpen(false)} disabled={ending}>Cancel</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Shell>
  )
}