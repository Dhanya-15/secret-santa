import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../AuthContext'
import Snow from '../components/Snow'
import * as Art from '../components/Art3D'
import { ICONS, Notice } from '../components/AuthShell'

// Card that tilts toward the pointer (mouse and pen only, never on touch or reduced motion)
function Tilt({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.setProperty('--ry', x * 10 + 'deg')
    ref.current.style.setProperty('--rx', -y * 10 + 'deg')
  }
  const leave = () => {
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
  }
  return (
    <Tag ref={ref} className={'tilt ' + className} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
    </Tag>
  )
}

function UserMenu({ onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="umenu" ref={ref}>
      <button className={'uavatar' + (open ? ' open' : '')} onClick={() => setOpen(!open)}
        aria-haspopup="menu" aria-expanded={open} aria-label="Account menu">
        {ICONS.user}
      </button>
      {open && (
        <div className="umenu-pop" role="menu">
          <Link role="menuitem" to="/profile" onClick={() => setOpen(false)}>{ICONS.user}My profile</Link>
          <Link role="menuitem" to="/my-rooms" onClick={() => setOpen(false)}>{ICONS.rooms}My rooms</Link>
          <button role="menuitem" className="danger" onClick={onLogout}>{ICONS.logout}Log out</button>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [link, setLink] = useState('')
  const [profile, setProfile] = useState(null)
  const [rooms, setRooms] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    ;(async () => {
      const [p, r] = await Promise.all([
        supabase.from('profiles').select('full_name,address').eq('id', user.id).maybeSingle(),
        supabase.from('rooms').select('id,room_name,status,admin_id').order('created_at', { ascending: false }),
      ])
      if (!live) return
      if (p.error || r.error) setError('Could not load your data. Please refresh.')
      else { setProfile(p.data); setRooms(r.data) }
      setLoaded(true)
    })()
    return () => { live = false }
  }, [user.id])

  const name = profile?.full_name || user.user_metadata?.full_name || 'Friend'
  const hosted = rooms.find((r) => r.admin_id === user.id && r.status !== 'completed')
  const active = rooms.filter((r) => r.status !== 'completed').length
  const needsAddress = profile && (profile.address.trim().length < 10 || profile.address === 'Address not provided')

  const join = (e) => {
    e.preventDefault()
    const token = link.trim().split('/').filter(Boolean).pop()
    if (token) nav('/room/' + token)
  }
  const logout = async () => { await supabase.auth.signOut(); nav('/') }

  return (
    <div className="dash">
      <Art.Defs />
      <Snow count={22} />
      <header className="nav">
        <Link to="/dashboard" className="logo"><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
        <UserMenu onLogout={logout} />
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
            <Tilt as={Link} to={'/rooms/' + hosted.id} className="dcard red">
              <div className="art" aria-hidden="true"><Art.WrappedGift /></div>
              <div className="dcard-body">
                <h2>You're hosting</h2>
                <p>{hosted.room_name}</p>
              </div>
              <span className="dcta">Open room {ICONS.arrow}</span>
            </Tilt>
          ) : (
            <Tilt as={Link} to="/create-room" className="dcard red">
              <div className="art" aria-hidden="true"><Art.WrappedGift /></div>
              <div className="dcard-body">
                <h2>Create a room</h2>
                <p>Become the admin, set the budget and share an invitation link.</p>
              </div>
              <span className="dcta">Get started {ICONS.arrow}</span>
            </Tilt>
          )}

          <Tilt as="form" onSubmit={join} className="dcard green">
            <div className="art" aria-hidden="true"><Art.Envelope /></div>
            <div className="dcard-body">
              <h2>Join a room</h2>
              <p>Paste the invitation link you received.</p>
            </div>
            <input aria-label="Invitation link" placeholder="Paste invitation link" value={link} onChange={(e) => setLink(e.target.value)} />
            <button className="btn btn-gold">Join room</button>
          </Tilt>
        </section>
      </main>
    </div>
  )
}