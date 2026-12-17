import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import {
  STATUS, money, symbolOf, inviteUrl, savedToken, getRoom, getMembers,
  regenerateInvite, updateRoomSettings, startGame, endGame,
} from '../lib/rooms'
import { unreadCounts, onInbox } from '../lib/messages'
import { useLive, useMedia } from '../lib/live'
import { flySanta } from '../lib/santa'
import { fireConfetti } from '../lib/confetti'
import Shell from '../components/Shell'
import Tilt from '../components/Tilt'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { Field, CurrencySelect, Notice, ICONS } from '../components/AuthShell'

const SHORT = { waiting: 'Waiting', started: 'In play', completed: 'Ended' }
const NETWORK = /failed to fetch|network|load failed|timed out/i
const initials = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '?'
const fmtDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'medium' })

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
      setMsg({ kind: 'ok', text: 'Saved' })
    } catch (err) { setMsg({ kind: 'error', text: err.message }) }
  }

  return (
    <form className="form3d" onSubmit={save} noValidate>
      <CurrencySelect label="Currency" value={f.currency} onChange={set('currency')} />
      <div className="row">
        <Field label="Minimum budget" icon={sym} type="number" min="0" inputMode="numeric" placeholder="0" value={f.min} onChange={set('min')} />
        <Field label="Maximum budget" icon={sym} type="number" min="0" inputMode="numeric" placeholder="0" value={f.max} onChange={set('max')} />
      </div>
      <Field label="Gift exchange date" icon="calendar" type="date" value={f.date} onChange={set('date')} />
      <Notice kind={msg.kind}>{msg.text}</Notice>
      <button className="btn btn-gold btn-3d btn-block">Save settings</button>
    </form>
  )
}

export default function Room() {
  const { id } = useParams()
  const { user } = useAuth()
  const { state } = useLocation()
  const nav = useNavigate()
  const wide = useMedia('(min-width: 861px)')
  const [room, setRoom] = useState(null)
  const [members, setMembers] = useState([])
  const [token, setToken] = useState(() => savedToken(id))
  const [error, setError] = useState('')
  const [offline, setOffline] = useState(false)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [starting, setStarting] = useState(false)
  const [unread, setUnread] = useState(0)
  const [endOpen, setEndOpen] = useState(false)
  const [ending, setEnding] = useState(false)
  const seen = useRef(null)
  const prevStatus = useRef(null)
  const retryTimer = useRef(0)
  const tries = useRef(0)

  const load = useCallback(async () => {
    clearTimeout(retryTimer.current)
    try {
      const [r, m] = await Promise.all([getRoom(id), getMembers(id)])
      if (!r) return setError('Room not found, or you are not a member.')

      const prev = prevStatus.current
      if (prev === 'waiting' && r.status === 'started') {
        fireConfetti(); flySanta()
        setToast('The game has started! Opening your gift...')
        setTimeout(() => nav('/assignment/' + id), 2500)
      }
      if (prev && prev !== 'completed' && r.status === 'completed') setToast('The game has ended.')
      prevStatus.current = r.status

      if (seen.current) {
        const fresh = m.filter((x) => !seen.current.has(x.member_id))
        if (fresh.length) setToast(fresh[0].member_name + ' joined the room')
      }
      seen.current = new Set(m.map((x) => x.member_id))
      setRoom(r); setMembers(m); setError(''); setOffline(false); tries.current = 0
    } catch (e) {
      if (NETWORK.test(e.message || '')) {            // dropped connection: keep what is on screen and retry quietly
        setOffline(true)
        retryTimer.current = setTimeout(() => load(), Math.min(2000 * 2 ** tries.current++, 10000))
      } else setError(e.message)
    }
  }, [id, nav])

  useEffect(() => { load(); return () => clearTimeout(retryTimer.current) }, [load])
  const live = useLive(id, load)          // instant pushes, with polling as a safety net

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
    <Shell wide>
      <Art.Defs />
      {state?.joined && <Notice kind="ok">You've joined the room!</Notice>}
      {toast && <p className="toast" role="status">{toast}</p>}
      <Notice>{error}</Notice>

      {room && (
        <>
          <section className="rhero">
            <div className="rhero-copy">
              <div className="rbadges">
                <span className="chip">{SHORT[room.status]}</span>
                <span className={'chip live' + (offline ? ' off' : live ? ' on' : '')}>{offline ? 'Reconnecting' : live ? 'Live' : 'Connecting'}</span>
              </div>
              <h1>{room.room_name}</h1>
              <dl className="rmeta">
                <div><dt>Hosted by</dt><dd>{admin?.member_name ?? '...'}</dd></div>
                <div><dt>Room</dt><dd>{room.id.slice(0, 8)}</dd></div>
              </dl>
              <Link className="btn btn-outline btn-sm" to="/profile">Edit my wishlist</Link>
            </div>
            {wide && <div className="art" aria-hidden="true"><Real3D variant="wrapped" /></div>}
          </section>

          <section className="rstats">
            {[
              [ICONS.users, 'People', String(members.length), false],
              [ICONS.coin, 'Budget', `${money(room.minimum_budget, room.currency)} - ${money(room.maximum_budget, room.currency)}`, true],
              [ICONS.calendar, 'Date', room.exchange_date ? fmtDate(room.exchange_date) : 'Not set', true],
              [ICONS.gift, 'Status', SHORT[room.status], false],
            ].map(([ic, label, val, small]) => (
              <Tilt key={label} className="rstat">
                <span className="rstat-ico">{ic}</span>
                <small>{label}</small>
                <b className={small ? 'sm' : ''}>{val}</b>
              </Tilt>
            ))}
          </section>

          {room.status === 'completed' && <Notice kind="ok">This game has ended.</Notice>}

          {room.started_at && (
            <section className="rctas">
              <Tilt as={Link} to={'/assignment/' + id} className="rcta red">
                <span className="rcta-ico">{ICONS.gift}</span>
                <div><b>See who you got</b><small>Open your Secret Santa gift</small></div>
                {ICONS.arrow}
              </Tilt>
              <Tilt as={Link} to={'/messages/' + id} className="rcta green">
                <span className="rcta-ico">{ICONS.send}</span>
                <div><b>Anonymous messages</b><small>Chat without revealing yourself</small></div>
                {unread > 0 && <span className="dot">{unread}</span>}
                {ICONS.arrow}
              </Tilt>
            </section>
          )}

          <div className="rgrid">
            <div className="rcol">
              <section className="panel">
                <div className="sec-head">
                  <span className="sec-ico">{ICONS.users}</span>
                  <h2>Participants</h2>
                  <span className="chip">{members.length}</span>
                </div>
                <ul className="members">
                  {members.map((m, i) => (
                    <li key={m.member_id} className="member" style={{ '--i': i }}>
                      <span className="mav">{initials(m.member_name)}</span>
                      <div><b>{m.member_name}</b><small>{m.member_id === user.id ? 'You' : m.is_admin ? 'Host' : 'Player'}</small></div>
                      {m.is_admin && <span className="badge">Admin</span>}
                    </li>
                  ))}
                </ul>
                {waiting && members.length < 2 && <p className="meta" style={{ marginTop: '.8rem' }}>Waiting for friends to join. Share the invitation link.</p>}
              </section>
            </div>

            <div className="rcol">
              {!isAdmin && waiting && (
                <section className="panel">
                  <div className="sec-head"><span className="sec-ico">{ICONS.gift}</span><h2>Hang tight</h2></div>
                  <p className="sec-sub">The host will draw names once everyone has joined. This page updates by itself, no refresh needed.</p>
                </section>
              )}

              {isAdmin && waiting && (
                <>
                  <section className="panel">
                    <div className="sec-head"><span className="sec-ico">{ICONS.mail}</span><h2>Invitation link</h2></div>
                    {token ? (
                      <div className="invite">
                        <input readOnly aria-label="Invitation link" value={inviteUrl(token)} onFocus={(e) => e.target.select()} />
                        <button className="btn btn-red" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
                      </div>
                    ) : (
                      <p className="sec-sub">For security, the link is only shown right after it is created. Regenerate to get a new one to share.</p>
                    )}
                    <button className="btn btn-ghost" style={{ marginTop: '.8rem' }} onClick={regenerate}>Regenerate link</button>
                  </section>

                  <section className="panel">
                    <div className="sec-head"><span className="sec-ico">{ICONS.coin}</span><h2>Room settings</h2></div>
                    <BudgetForm key={room.id} room={room} />
                  </section>

                  <section className="panel">
                    <div className="sec-head"><span className="sec-ico">{ICONS.gift}</span><h2>Ready to draw names?</h2></div>
                    <p className="sec-sub">
                      {members.length} participant{members.length === 1 ? '' : 's'} joined. Starting locks the room and everyone's wishlists, and it cannot be undone.
                    </p>
                    <button className="btn btn-red btn-3d btn-block" disabled={members.length < 2} onClick={() => setConfirming(true)}>Start the game</button>
                    {members.length < 2 && <p className="meta" style={{ marginTop: '.6rem' }}>You need at least 2 participants to start.</p>}
                  </section>
                </>
              )}

              {isAdmin && room.status !== 'completed' && (
                <section className="panel">
                  <div className="sec-head"><span className="sec-ico">{ICONS.exit}</span><h2>End this game</h2></div>
                  <p className="sec-sub">
                    {waiting ? 'Close this room without playing.' : 'Mark the exchange as finished once the gifts have been given.'} Ending it lets you create a new room.
                  </p>
                  <button className="btn btn-ghost" onClick={() => setEndOpen(true)}>End game</button>
                </section>
              )}
            </div>
          </div>

          {confirming && (
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="start-title">
              <div className="modal-card">
                <h2 id="start-title">Start the game?</h2>
                <p>
                  This will randomly assign all <b>{members.length}</b> participants, lock the room so nobody else can join,
                  and lock every wishlist. You can't undo it.
                </p>
                <div className="modal-actions">
                  <button className="btn btn-red" onClick={start} disabled={starting}>{starting ? 'Drawing names...' : 'Yes, start'}</button>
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
                  <button className="btn btn-red" onClick={finish} disabled={ending}>{ending ? 'Ending...' : 'Yes, end it'}</button>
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