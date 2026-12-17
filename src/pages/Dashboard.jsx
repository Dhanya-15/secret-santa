import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import { usePoll } from '../lib/live'
import Snow from '../components/Snow'
import Tilt from '../components/Tilt'
import UserMenu from '../components/UserMenu'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { ICONS, Notice } from '../components/AuthShell'

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [link, setLink] = useState('')
  const [profile, setProfile] = useState(null)
  const [rooms, setRooms] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [p, r] = await Promise.all([
      supabase.from('profiles').select('full_name,address').eq('id', user.id).maybeSingle(),
      supabase.from('rooms').select('id,room_name,status,admin_id').order('created_at', { ascending: false }),
    ])
    const err = p.error || r.error
    if (!err) { setProfile(p.data); setRooms(r.data); setError('') }
    else if (!/fetch|network/i.test(err.message || '')) setError('Could not load your data. Please refresh.')   // a dropped connection just retries
    setLoaded(true)
  }, [user.id])

  useEffect(() => { load() }, [load])
  usePoll(load, 15000)

  const name = profile?.full_name || user.user_metadata?.full_name || 'Friend'
  const hosted = rooms.find((r) => r.admin_id === user.id && r.status !== 'completed')
  const active = rooms.filter((r) => r.status !== 'completed').length
  const needsAddress = profile && (profile.address.trim().length < 10 || profile.address === 'Address not provided')

  const join = (e) => {
    e.preventDefault()
    const token = link.trim().split('/').filter(Boolean).pop()
    if (token) nav('/room/' + token)
  }

  return (
    <div className="dash">
      <Art.Defs />
      <Snow count={22} />
      <header className="nav">
        <Link to="/dashboard" className="logo"><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
        <UserMenu />
      </header>

      <main className="dash-main">
        <section className="dhero">
          <div className="dhero-copy">
            <h1 className="dname"><span className="script">Welcome,</span>{name}</h1>
            <p className="lead">Start a new gift exchange, or join one a friend invited you to.</p>
            {loaded && (
              <div className="dchips">
                <span className="chip">{active} active {active === 1 ? 'room' : 'rooms'}</span>
                {hosted && <span className="chip">Hosting</span>}
              </div>
            )}
          </div>
          <div className="art" aria-hidden="true"><Art.OpenGift /></div>
        </section>

        <Notice>{error}</Notice>
        {needsAddress && (
          <Notice kind="ok">
            Add your delivery address to create or join a room. <Link to="/profile"><b>Open profile</b></Link>
          </Notice>
        )}

        <section className="dactions">
          {hosted ? (
            <Tilt as={Link} to={'/rooms/' + hosted.id} className="hcard red">
              <div className="hc-glow" aria-hidden="true" />
              <div className="hc-art" aria-hidden="true"><Real3D variant="wrapped" /></div>
              <div className="hc-body">
                <span className="chip">Hosting</span>
                <h2>You're hosting</h2>
                <p className="hc-name">{hosted.room_name}</p>
              </div>
              <span className="hc-cta">Open room {ICONS.arrow}</span>
            </Tilt>
          ) : (
            <Tilt as={Link} to="/create-room" className="hcard red">
              <div className="hc-glow" aria-hidden="true" />
              <div className="hc-art" aria-hidden="true"><Real3D variant="wrapped" /></div>
              <div className="hc-body">
                <span className="chip">New</span>
                <h2>Create a room</h2>
                <p>Become the host, set the budget and share an invitation link.</p>
              </div>
              <span className="hc-cta">Get started {ICONS.arrow}</span>
            </Tilt>
          )}

          <Tilt as="form" onSubmit={join} className="hcard green">
            <div className="hc-glow" aria-hidden="true" />
            <div className="hc-art" aria-hidden="true"><Real3D variant="envelope" /></div>
            <div className="hc-body">
              <span className="chip">Invitation</span>
              <h2>Join a room</h2>
              <p>Paste the link a friend shared with you.</p>
            </div>
            <div className="joinbar">
              <span className="ico" aria-hidden="true">{ICONS.link}</span>
              <input aria-label="Invitation link" placeholder="Paste invitation link" value={link} onChange={(e) => setLink(e.target.value)} />
              <button className="btn btn-gold">Join</button>
            </div>
          </Tilt>
        </section>
      </main>
    </div>
  )
}