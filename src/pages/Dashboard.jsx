import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import Snow from '../components/Snow'

const STATUS = { waiting: 'Waiting for participants', started: 'Game started', completed: 'Game completed' }

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [link, setLink] = useState('')
  const [profile, setProfile] = useState(null)
  const [wishlist, setWishlist] = useState([])
  const [rooms, setRooms] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    ;(async () => {
      const [p, w, r] = await Promise.all([
        supabase.from('profiles').select('full_name,address').eq('id', user.id).maybeSingle(),
        supabase.from('wishlists').select('id,item_name').eq('user_id', user.id).order('created_at'),
        supabase.from('rooms').select('id,room_name,status,admin_id').order('created_at', { ascending: false }),
      ])
      if (!live) return
      if (p.error || w.error || r.error) return setError('Could not load your data. Please refresh.')
      setProfile(p.data); setWishlist(w.data); setRooms(r.data)
    })()
    return () => { live = false }
  }, [user.id])

  const name = profile?.full_name || user.user_metadata?.full_name || 'friend'
  const needsAddress = profile && (profile.address.trim().length < 10 || profile.address === 'Address not provided')
  const hosted = rooms.find((r) => r.admin_id === user.id && r.status !== 'completed')

  const join = (e) => {
    e.preventDefault()
    const token = link.trim().split('/').filter(Boolean).pop()
    if (token) nav('/room/' + token)
  }
  const logout = async () => { await supabase.auth.signOut(); nav('/') }

  return (
    <div className="dash">
      <Snow count={24} />
      <header className="nav">
        <Link to="/dashboard" className="logo"><span className="logo-gift">🎁</span>Secret Santa</Link>
        <div className="nav-user">
          <span className="who">{name}</span>
          <button className="btn btn-outline" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="dash-main">
        <section className="welcome">
          <p className="script">Ho ho ho,</p>
          <h1>Welcome, {name.split(' ')[0]}!</h1>
          <p className="lead">Start a new gift exchange or join one a friend invited you to.</p>
        </section>

        {error && <p className="notice error" role="alert">{error}</p>}
        {needsAddress && (
          <p className="notice ok" role="status">
            Add your delivery address to create or join a room. <Link to="/profile"><b>Open profile</b></Link>
          </p>
        )}
        <section className="actions">
          {hosted ? (
            <Link to={'/rooms/' + hosted.id} className="action red">
              <span className="big">🎄</span>
              <h2>You're hosting “{hosted.room_name}”</h2>
              <p>End it from the room page to create a new one.</p>
            </Link>
          ) : (
            <Link to="/create-room" className="action red">
              <span className="big">🎄</span><h2>Create a room</h2><p>You become the admin and get an invitation link to share.</p>
            </Link>
          )}
          <form onSubmit={join} className="action green">
            <span className="big">🎟️</span><h2>Join a room</h2>
            <input aria-label="Invitation link" placeholder="Paste invitation link" value={link} onChange={(e) => setLink(e.target.value)} />
            <button className="btn btn-gold">Join room</button>
          </form>
        </section>

        <div className="dash-cols">
          <section className="panel">
            <h2>My rooms</h2>
            {rooms.length === 0 ? (
              <div className="empty"><span>🎁</span><p>No rooms yet. Create one or join with an invitation link.</p></div>
            ) : (
              <ul className="room-list">
                {rooms.map((r) => (
                  <li key={r.id}>
                    <Link to={'/rooms/' + r.id}>
                      <b>{r.room_name}</b>
                      <small>{r.admin_id === user.id ? 'Admin' : 'Participant'} · {STATUS[r.status]}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <h2>My profile</h2>
            <dl>
              <dt>Email</dt><dd>{user.email}</dd>
              <dt>Delivery address</dt><dd>{profile?.address || '—'}</dd>
              <dt>Wishlist</dt>
              <dd>{wishlist.length ? <ul>{wishlist.map((w) => <li key={w.id}>{w.item_name}</li>)}</ul> : '—'}</dd>
            </dl>
            <Link className="btn btn-ghost" style={{ marginTop: '1rem' }} to="/profile">✏️ Edit profile & wishlist</Link>
          </section>
        </div>
      </main>
    </div>
  )
}