import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import {
  STATUS, money, symbolOf, inviteUrl, savedToken, getRoom, getMembers,
  regenerateInvite, updateRoomSettings, startGame, endGame,
} from '../lib/rooms'
import { unreadCounts, onInbox, messagingOpen, dateHasPassed } from '../lib/messages'
import { useLive } from '../lib/live'
import { flySanta } from '../lib/santa'
import { fireConfetti } from '../lib/confetti'
import Shell from '../components/Shell'
import Tilt from '../components/Tilt'
import Modal from '../components/Modal'
import ExchangeDateInfo from '../components/ExchangeDateInfo'
import { Field, CurrencySelect, Notice, ICONS } from '../components/AuthShell'
import { useCapHeight } from '../lib/useCap'
import { budgetError, removeMember, deleteRoom } from '../lib/rooms'

const SHORT = { waiting: 'Waiting for players', started: 'Game in progress', completed: 'Game Has Ended' }
const NETWORK = /failed to fetch|network|load failed|timed out/i
const initials = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '?'
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
const fmtDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'long' })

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
    const bad = budgetError(f.min, f.max)
    if (bad) return setMsg({ kind: 'error', text: bad })
    const min = Number(f.min), max = Number(f.max)
    if (!f.date) return setMsg({ kind: 'error', text: 'Choose the gift exchange date. It is required.' })
    if (f.date < todayStr()) return setMsg({ kind: 'error', text: 'The exchange date cannot be in the past.' })
    try {
      await updateRoomSettings(room.id, { min, max, date: f.date, currency: f.currency })
      setMsg({ kind: 'ok', text: 'Saved' })
    } catch (err) { setMsg({ kind: 'error', text: err.message }) }
  }

  return (
    <form className="form3d" onSubmit={save} noValidate>
      <CurrencySelect label="Currency" noIcon value={f.currency} onChange={set('currency')} />
      <div className="row">
        <Field label="Minimum budget" icon={sym} type="number" min="100" step="1" inputMode="numeric" placeholder="100" value={f.min} onChange={set('min')} />
        <Field label="Maximum budget" icon={sym} type="number" min="100" step="1" inputMode="numeric" placeholder="100" value={f.max} onChange={set('max')} />
      </div>
      <Field label="Gift exchange date" req labelExtra={<ExchangeDateInfo />} icon="calendar" placeholder="Select exchange date" type="date" min={todayStr()} value={f.date} onChange={set('date')} />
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
  const [chatOpen, setChatOpen] = useState(true)
  const [endOpen, setEndOpen] = useState(false)
  const [ending, setEnding] = useState(false)
  const [endedOk, setEndedOk] = useState(null)
  const [delOpen, setDelOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [removeTarget, setRemoveTarget] = useState(null)
  const [removing, setRemoving] = useState(false)
  const listRef = useRef(null)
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
      if (r.status === 'completed') {            // centred pop-up, shown once per person per room
        let seenIt = false
        try { seenIt = localStorage.getItem('ended-seen:' + id) === '1'; if (!seenIt) localStorage.setItem('ended-seen:' + id, '1') } catch { /* ignore */ }
        if (!seenIt) setEndedOk(r.admin_id === user.id ? 'host' : 'player')
      }
      prevStatus.current = r.status

      if (seen.current) {
        const fresh = m.filter((x) => !seen.current.has(x.member_id))
        if (fresh.length) setToast(fresh[0].member_name + ' joined the room')
      }
      seen.current = new Set(m.map((x) => x.member_id))
      if (r.started_at && r.exchange_date) {
        messagingOpen(id).then(setChatOpen).catch(() => setChatOpen(!dateHasPassed(r.exchange_date)))
      } else setChatOpen(true)
      setRoom(r); setMembers(m); setError(''); setOffline(false); tries.current = 0
    } catch (e) {
      if (NETWORK.test(e.message || '')) {            // dropped connection: keep what is on screen and retry quietly
        setOffline(true)
        retryTimer.current = setTimeout(() => load(), Math.min(2000 * 2 ** tries.current++, 10000))
      } else setError(e.message)
    }
  }, [id, nav, user.id])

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
  useCapHeight(listRef, 3, members.length > 3, [members.length, Boolean(room)])
  const ended = room?.status === 'completed'
  const hasDate = Boolean(room?.exchange_date)
  const shortDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'medium' })

  async function doDelete() {
    setDeleting(true); setError('')
    try { await deleteRoom(id); nav('/my-rooms', { replace: true }) }
    catch (e) { setError(e.message); setDelOpen(false); setDeleting(false) }
  }
  async function doRemove() {
    const who = removeTarget
    setRemoving(true); setError('')
    try { await removeMember(id, who.member_id); setToast(who.member_name + ' was removed from the room'); await load() }
    catch (e) { setError(e.message) }
    finally { setRemoving(false); setRemoveTarget(null) }
  }

  return (
    <Shell wide back={{ to: '/dashboard', label: 'Exit to dashboard' }}>
      {state?.joined && <Notice kind="ok">You've joined the room!</Notice>}
      {toast && <p className="toast" role="status">{toast}</p>}
      <Notice>{error}</Notice>

      {room && (
        <div className="rm">
          {ended && (
            <div className="rm-ended" role="status">
              <span className="rm-ended-ico">{ICONS.flag}</span>
              <div><b>Game Has Ended</b><small>This Secret Santa exchange is finished. Thanks for spreading the joy!</small></div>
            </div>
          )}

          <section className="rm-hero">
            <div className="rm-hero-top">
              <span className={'chip live' + (offline ? ' off' : live ? ' on' : '')}>{offline ? 'Reconnecting' : live ? 'Live' : 'Connecting'}</span>
            </div>
            <h1>{room.room_name}</h1>
            <p className="rm-host">Hosted by <b>{admin?.member_name ?? '...'}</b></p>
            <Link className="btn btn-outline btn-sm" to="/profile">Edit my wishlist</Link>
          </section>

          <section className="rm-facts" aria-label="Room details">
            <div className="rm-fact" title="Budget">
              <span className="rstat-ico">{ICONS.coin}</span>
              <div><small>Budget</small><b>{money(room.minimum_budget, room.currency)} - {money(room.maximum_budget, room.currency)}</b></div>
            </div>
            <div className="rm-fact" title="Exchange date">
              <span className="rstat-ico">{ICONS.calendar}</span>
              <div><small>Exchange date</small><b>{hasDate ? shortDate(room.exchange_date) : 'Not set'}</b></div>
            </div>
          </section>

          {room.started_at && (
            <section className="rm-ctas">
              <Tilt as={Link} to={'/assignment/' + id} className="rcta red">
                <span className="rcta-ico">{ICONS.gift}</span>
                <div><b>See who you got</b><small>Open your Secret Santa gift</small></div>
                {ICONS.arrow}
              </Tilt>
              <Tilt as={Link} to={'/messages/' + id} className="rcta green">
                <span className="rcta-ico">{ICONS.send}</span>
                <div><b>Anonymous messages</b><small>{chatOpen ? 'Chat without revealing yourself' : 'Read-only: messaging is closed'}</small></div>
                {unread > 0 && <span className="dot">{unread}</span>}
                {ICONS.arrow}
              </Tilt>
            </section>
          )}

          {room.started_at && hasDate && (
            <p className={'rm-note' + (chatOpen ? '' : ' closed')} role="note">
              <span className="rm-note-ico">{ICONS.info}</span>
              <span className="rm-note-txt">{chatOpen
                ? <>Messaging stays open until the end of <b>{fmtDate(room.exchange_date)}</b>. After that it is switched off for everyone, including the host, but you can still read past conversations.</>
                : <>The exchange date (<b>{fmtDate(room.exchange_date)}</b>) has passed, so messaging is closed for everyone, including the host. You can still read your previous conversations.</>}</span>
            </p>
          )}

          {isAdmin && waiting && (
            <section className="rm-start">
              <div className="rm-start-txt">
                <b>Ready to draw names?</b>
                <small>{members.length} participant{members.length === 1 ? '' : 's'} joined. Starting locks the room and everyone's wishlists, and it cannot be undone.</small>
              </div>
              <button className="btn btn-red btn-3d" disabled={members.length < 2} onClick={() => setConfirming(true)}>Start the game</button>
              {members.length < 2 && <p className="meta rm-start-hint">You need at least 2 participants to start.</p>}
            </section>
          )}

          <section className="panel o-people">
            <div className="sec-head">
              <span className="sec-ico">{ICONS.users}</span>
              <h2>Participants</h2>
              <span className="chip">{members.length}</span>
            </div>
            <ul className={'members' + (members.length > 3 ? ' scroll' : '')} ref={listRef}>
              {members.map((m) => (
                <li key={m.member_id} className="member">
                  <span className="mav">{initials(m.member_name)}</span>
                  <div className="member-txt">
                    <b title={m.member_name}>{m.member_name}</b>
                    <small>{m.member_id === user.id ? 'You' : m.is_admin ? 'Host' : 'Player'}{m.is_admin && <span className="badge">Admin</span>}</small>
                  </div>
                  {isAdmin && waiting && !m.is_admin && m.member_id !== user.id && (
                    <button type="button" className="m-remove" onClick={() => setRemoveTarget(m)} aria-label={'Remove ' + m.member_name} title="Remove from room">{ICONS.trash}</button>
                  )}
                </li>
              ))}
            </ul>
            {waiting && members.length < 2 && <p className="meta" style={{ marginTop: '.8rem' }}>Waiting for friends to join. Share the invitation link.</p>}
          </section>

          {!isAdmin && waiting && (
            <section className="panel">
              <div className="sec-head"><span className="sec-ico">{ICONS.gift}</span><h2>Hang tight</h2></div>
              <p className="sec-sub">The host will draw names once everyone has joined. This page updates by itself, no refresh needed.</p>
            </section>
          )}

          {isAdmin && waiting && (
            <>
              <section className="panel o-invite">
                <div className="sec-head"><span className="sec-ico">{ICONS.mail}</span><h2>Invitation link</h2></div>
                <div className="invite">
                  {token && <input readOnly aria-label="Invitation link" value={inviteUrl(token)} onFocus={(e) => e.target.select()} />}
                  {token && <button type="button" className="ibtn red" onClick={copy} aria-label="Copy invitation link" title={copied ? 'Copied' : 'Copy link'}>{copied ? ICONS.check : ICONS.copy}</button>}
                  <button type="button" className="ibtn" onClick={regenerate} aria-label="Generate a new invitation link" title="Regenerate link">{ICONS.refresh}</button>
                </div>
                {!token && <p className="sec-sub" style={{ marginTop: '.7rem' }}>For security, the link is only shown right after it is created. Use the refresh icon to generate a new one to share.</p>}
              </section>

              <section className="panel o-settings">
                <div className="sec-head"><span className="sec-ico">{ICONS.coin}</span><h2>Room settings</h2></div>
                <BudgetForm key={room.id} room={room} />
              </section>
            </>
          )}

          {isAdmin && (
            <section className="rm-danger" aria-label="Game controls">
              {!ended && <button type="button" className="btn btn-ghost" onClick={() => setEndOpen(true)}>{ICONS.flag}End game</button>}
              <button type="button" className="btn btn-danger" onClick={() => setDelOpen(true)}>{ICONS.trash}Delete game</button>
            </section>
          )}

          {confirming && (
            <Modal title="Start the game?" titleId="start-title" busy={starting} onClose={() => setConfirming(false)}>
              <p>
                This will randomly assign all <b>{members.length}</b> participants, lock the room so nobody else can join,
                and lock every wishlist. You can't undo it.
              </p>
              <div className="modal-actions">
                <button className="btn btn-red" onClick={start} disabled={starting}>{starting ? 'Drawing names...' : 'Yes, start'}</button>
                <button className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={starting}>Cancel</button>
              </div>
            </Modal>
          )}

          {endOpen && (
            <Modal title="End this game?" titleId="end-title" busy={ending} onClose={() => setEndOpen(false)}>
              <p>
                The game will be marked as <b>finished for everyone</b>. Nobody else can join, and you can create a new room afterwards.
                The room, its participants and past conversations stay available to read. This can't be undone.
              </p>
              <div className="modal-actions">
                <button className="btn btn-red" onClick={finish} disabled={ending}>{ending ? 'Ending...' : 'Yes, end game'}</button>
                <button className="btn btn-ghost" onClick={() => setEndOpen(false)} disabled={ending}>Cancel</button>
              </div>
            </Modal>
          )}

          {delOpen && (
            <Modal title="Delete this game?" titleId="del-title" busy={deleting} onClose={() => setDelOpen(false)}>
              <p>
                <b>"{room.room_name}"</b> will be deleted permanently for <b>everyone</b>: the room, all participants,
                the draw and every anonymous message. This can't be undone. If you only want to finish the game, use End game instead.
              </p>
              <div className="modal-actions">
                <button className="btn btn-danger solid" onClick={doDelete} disabled={deleting}>{deleting ? 'Deleting...' : 'Yes, delete forever'}</button>
                <button className="btn btn-ghost" onClick={() => setDelOpen(false)} disabled={deleting}>Cancel</button>
              </div>
            </Modal>
          )}

          {removeTarget && (
            <Modal title={'Remove ' + removeTarget.member_name + '?'} titleId="rm-title" busy={removing} onClose={() => setRemoveTarget(null)}>
              <p>
                They will be taken out of this room and left out of the draw. Their profile and wishlist are not deleted.
                They can only come back if they use the invitation link again, so generate a new link if you want to keep them out.
              </p>
              <div className="modal-actions">
                <button className="btn btn-red" onClick={doRemove} disabled={removing}>{removing ? 'Removing...' : 'Yes, remove'}</button>
                <button className="btn btn-ghost" onClick={() => setRemoveTarget(null)} disabled={removing}>Cancel</button>
              </div>
            </Modal>
          )}

          {endedOk && (
            <Modal title="Game ended" titleId="ended-title" onClose={() => setEndedOk(null)}>
              <p>
                {endedOk === 'host'
                  ? 'The game has ended successfully. Thanks for spreading the joy! You can now create a new room whenever you like.'
                  : 'The host has ended this game. Thanks for taking part and spreading the joy! You can still read your past conversations.'}
              </p>
              <div className="modal-actions">
                <button type="button" className="btn btn-red" onClick={() => setEndedOk(null)}>OK</button>
              </div>
            </Modal>
          )}
        </div>
      )}
    </Shell>
  )
}