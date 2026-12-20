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

  const load = useCallback(() => supabase.from('rooms')
    .select('id,room_name,status,admin_id,currency,minimum_budget,maximum_budget')
    .order('created_at', { ascending: false })
    .then(({ data, error: err }) => (
      err
        ? (!/fetch|network/i.test(err.message || '') && setError('Could not load your rooms. Please refresh.'))
        : (setRooms(data), setError(''))
    )), [])

  async function confirmDelete() {
    setDeleting(true); setError('')
    try { await deleteRoom(target.id); setRooms((rs) => rs.filter((r) => r.id !== target.id)); setTarget(null) }
    catch (e) { setError(e.message); setTarget(null) }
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
                      <span className="chip">{r.admin_id === user?.id ? 'Admin' : 'Participant'}</span>
                      <span className={'chip' + (r.status === 'completed' ? '' : ' ok')}>{STATUS[r.status]}</span>
                    </div>
                  </div>
                  {ICONS.arrow}
                </Link>
                {r.admin_id === user?.id && (
                  <button type="button" className="mr-del" onClick={() => setTarget(r)} aria-label={'Delete ' + r.room_name} title="Delete room">{ICONS.trash}</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      {target && (
        <Modal title="Delete this room?" titleId="mr-del-title" busy={deleting} onClose={() => setTarget(null)}>
          <p><b>"{target.room_name}"</b> will be deleted permanently for everyone: its participants, the draw and all anonymous messages. This can't be undone.</p>
          <div className="modal-actions">
            <button type="button" className="btn btn-danger solid" onClick={confirmDelete} disabled={deleting}>{deleting ? 'Deleting...' : 'Yes, delete forever'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setTarget(null)} disabled={deleting}>Cancel</button>
          </div>
        </Modal>
      )}
    </Shell>
  )
}