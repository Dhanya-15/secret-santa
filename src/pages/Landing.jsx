import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Snow from '../components/Snow'
import * as Art from '../components/Art3D'
import { ICONS } from '../components/AuthShell'
import Real3D from '../components/Real3D'

// Each step shows a real 3D scene (the flat illustration appears only if WebGL is unavailable)
const S = (variant) => function Step3D() { return <Real3D variant={variant} /> }
const Open = S('open'), Mail = S('envelope'), Surprise = S('surprise'), Wrapped = S('wrapped')

const steps = [
  [Open, 'Create a Room', 'Start your Secret Santa celebration'],
  [Mail, 'Invite Friends', 'Share the magic with loved ones'],
  [Surprise, 'Get Your Assignment', "Discover who's your Secret Santa"],
  [Wrapped, 'Spread the Joy', 'Give a thoughtful gift!'],
]

// Adds the "in" class once, when the section scrolls into view
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

const MenuIcon = ({ open }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
  </svg>
)

export default function Landing() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const headRef = useRef(null)
  const howRef = useReveal()

  // Close the menu on outside tap or Escape
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!headRef.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="landing" id="top">
      <Snow />
      <Art.Defs />
      <header className="nav" ref={headRef}>
        <Link to="/" className="logo" onClick={close}><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="main-menu">
          <MenuIcon open={open} />
        </button>
        <nav id="main-menu" className={'menu' + (open ? ' is-open' : '')}>
          <a className="pill-active" href="#top" onClick={close}>Home</a>
          <a href="#how" onClick={close}>How It Works</a>
          <div className="menu-actions">
            <Link className="btn btn-outline" to="/login" onClick={close}>Login</Link>
            <Link className="btn btn-red" to="/register" onClick={close}>Register</Link>
          </div>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="script">Make Christmas a Little More</p>
          <h1 className="script-xl">Magical</h1>
          <p className="lead">Create your own Secret Santa room, invite your loved ones, and discover the joy of giving surprises.</p>
          <div className="cta">
            <Link className="btn btn-red btn-lg" to="/register">Create Your Secret Santa →</Link>
            <a className="btn btn-outline btn-lg" href="#how">How It Works</a>
          </div>
        </div>
      </section>

      <section className="drift" id="how" ref={howRef}>
        <h2><span>How It Works</span></h2>
        <ol className="tl">
          <div className="tl-line" aria-hidden="true"><i /></div>
          {steps.map(([Icon, title, text], i) => (
            <li key={title} style={{ '--i': i }}>
              <div className="art"><Icon /></div>
              <div><span className="step-n">Step {i + 1}</span><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}