import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Snow from '../components/Snow'
import * as Art from '../components/Art3D'

const steps = [
  [Art.OpenGift, 'Create a Room', 'Start your Secret Santa celebration'],
  [Art.Envelope, 'Invite Friends', 'Share the magic with loved ones'],
  [Art.Surprise, 'Get Your Assignment', "Discover who's your Secret Santa"],
  [Art.WrappedGift, 'Spread the Joy', 'Give a thoughtful gift!'],
]
const features = [
  [Art.LockedGift, 'Private Secret Santa', "Your assignment stays secret. Only you can see who you're gifting."],
  [Art.Bubbles, 'Anonymous Conversations', 'Chat with your recipient without revealing your identity.'],
  [Art.Pouch, 'Flexible Gift Budget', 'Set a spending range that works for everyone.'],
  [Art.Notebook, 'Personal Wishlists', "Share gift ideas so your Secret Santa knows what you'd love."],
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

const Motes = () => (
  <div className="motes" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => (
      <i key={i} style={{ left: (i * 83) % 100 + '%', animationDelay: -(i * 1.7) + 's', animationDuration: 9 + (i % 5) * 2 + 's' }} />
    ))}
  </div>
)

export default function Landing() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const howRef = useReveal()
  const featRef = useReveal()
  return (
    <div className="landing" id="top">
      <Snow />
      <Art.Defs />
      <header className="nav">
        <Link to="/" className="logo"><span className="logo-gift">🎁</span>Secret Santa</Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        <nav className={open ? 'open' : ''}>
          <a className="pill-active" href="#top" onClick={close}>Home</a>
          <a href="#how" onClick={close}>How It Works</a>
          <a href="#features" onClick={close}>Features</a>
          <a href="#about" onClick={close}>About</a>
          <Link className="btn btn-outline" to="/login">Login</Link>
          <Link className="btn btn-red" to="/register">👤 Register</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="script">Make Christmas a Little More</p>
          <h1 className="script-xl">Magical</h1>
          <p className="lead">Create your own Secret Santa room, invite your loved ones, and discover the joy of giving surprises.</p>
          <div className="cta">
            <Link className="btn btn-red btn-lg" to="/register">🎁 Create Your Secret Santa →</Link>
            <a className="btn btn-outline btn-lg" href="#how">▶ How It Works</a>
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

      <section className="feat" id="features" ref={featRef}>
        <Motes />
        <h2>Everything a Gift Exchange Needs</h2>
        <div className="bento">
          {features.map(([Icon, title, text], i) => (
            <article key={title} className={'feat-card c' + (i + 1)} style={{ '--i': i }}>
              <div className="art"><Icon /></div>
              <div><h3>{title}</h3><p>{text}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="info about" id="about">
        <h2>About</h2>
        <p>A free, private way to run a Christmas gift exchange with friends, family or colleagues. Every room is its own separate game.</p>
      </section>
    </div>
  )
}