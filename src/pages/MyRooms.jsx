import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import { usePoll } from '../lib/live'
import { STATUS, money, deleteRoom } from '../lib/rooms'
import { useCapHeight } from '../lib/useCap'
import Shell from '../components/Shell'
import { ICONS, Notice } from '../components/AuthShell'
import Modal from '../components/Modal'

export default function MyRooms() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState(null)
  const [error, setError] = useState('')
  const listRef = useRef(null)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  useCapHeight(listRef, 3, true, [rooms?.length])

  const load = useCallback(async () => {
    try {
      const [r, h] = await Promise.all([
        supabase.from('rooms')
          .select('id,room_name,status,admin_id,currency,minimum_budget,maximum_budget')
          .order('created_at', { ascending: false }),
        supabase.from('hidden_rooms').select('room_id'),        // rooms this person removed from their own list
      ])
      if (r.error) { if (!/fetch|network/i.test(r.error.message || '')) setError('Could not load your rooms. Please refresh.'); return }
      const hidden = new Set(h.error ? [] : (h.data || []).map((x) => x.room_id))
      setRooms((r.data || []).filter((x) => !hidden.has(x.id)))
      setError('')
    } catch { /* dropped connection: keep what is on screen, the poll retries */ }
  }, [])

  const isHost = (r) => r.admin_id === user?.id
  const canRemove = (r) => isHost(r) || r.status === 'completed'    // players can tidy up finished games only

  async function confirmRemove() {
    const r = target
    setDeleting(true); setError('')
    try {
      if (isHost(r)) await deleteRoom(r.id)                          // host: permanent, for everyone
      else {                                                         // player: only hides it from their own list
        const { error: err } = await supabase.from('hidden_rooms').insert({ user_id: user.id, room_id: r.id })
        if (err) throw new Error('Could not remove this room. Please try again.')
      }
      setRooms((rs) => rs.filter((x) => x.id !== r.id)); setTarget(null)
    } catch (e) { setError(e.message); setTarget(null) }
    finally { setDeleting(false) }
  }

  useEffect(() => { load() }, [load])
  usePoll(load, 15000)          // refreshes every 15 seconds and when you return to the tab

  return (
    <Shell>
      <section className="panel">
        <div className="sec-head">
          <span className="sec-ico">{ICONS.rooms}</span>
          <h1 style={{ margin: 0, fontSize: '1.6rem' }}>My rooms</h1>
        </div>
        <Notice>{error}</Notice>
        {rooms === null && !error && <div className="spin" role="status" aria-label="Loading" />}
        {rooms && rooms.length === 0 && (
          <div className="wempty">
            No rooms yet. Create one or join with an invitation link from your dashboard.
            <div style={{ marginTop: '.9rem' }}><Link className="btn btn-red" to="/dashboard">Go to dashboard</Link></div>
          </div>
        )}
        {rooms && rooms.length > 0 && (
          <ul className={'mr-list' + (rooms.length > 3 ? ' scroll' : '')} ref={listRef}>
            {rooms.map((r, i) => (
              <li key={r.id} className="mr-row" style={{ '--i': i }}>
                <Link to={'/rooms/' + r.id} className="mr-item">
                  <div className="mr-main">
                    <b>{r.room_name}</b>
                    <span>{money(r.minimum_budget, (r.currency || 'INR').trim())} to {money(r.maximum_budget, (r.currency || 'INR').trim())}</span>
                    <div className="mr-tags">
                      <span className="chip">{isHost(r) ? 'Admin' : 'Participant'}</span>
                      <span className={'chip' + (r.status === 'completed' ? '' : ' ok')}>{STATUS[r.status]}</span>
                    </div>
                  </div>
                  {ICONS.arrow}
                </Link>
                <button
                  type="button" className="mr-del" disabled={!canRemove(r)} onClick={() => setTarget(r)}
                  aria-label={(isHost(r) ? 'Delete ' : 'Remove ') + r.room_name}
                  title={isHost(r) ? 'Delete room' : canRemove(r) ? 'Remove from my list' : 'You can remove this once the game has ended'}
                >{ICONS.trash}</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      {target && (
        <Modal title={isHost(target) ? 'Delete this room?' : 'Remove this room from your list?'} titleId="mr-del-title" busy={deleting} onClose={() => setTarget(null)}>
          {isHost(target)
            ? <p><b>"{target.room_name}"</b> will be deleted permanently for everyone: its participants, the draw and all anonymous messages. This can't be undone.</p>
            : <p><b>"{target.room_name}"</b> will disappear from your list only. Other participants and the host are not affected.</p>}
          <div className="modal-actions">
            <button type="button" className="btn btn-danger solid" onClick={confirmRemove} disabled={deleting}>
              {deleting ? 'Working...' : isHost(target) ? 'Yes, delete forever' : 'Yes, remove'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setTarget(null)} disabled={deleting}>Cancel</button>
          </div>
        </Modal>
      )}
    </Shell>
  )
}