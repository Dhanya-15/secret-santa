import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ICONS } from './AuthShell'

// Round profile icon that opens: My profile, My rooms, Log out
export default function UserMenu() {
  const nav = useNavigate()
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

  const logout = async () => { setOpen(false); await supabase.auth.signOut(); nav('/') }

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
          <button role="menuitem" className="danger" onClick={logout}>{ICONS.logout}Log out</button>
        </div>
      )}
    </div>
  )
}