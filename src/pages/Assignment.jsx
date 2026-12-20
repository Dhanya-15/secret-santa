import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAssignment, money } from '../lib/rooms'
import { fireConfetti } from '../lib/confetti'
import { flySanta } from '../lib/santa'
import Shell from '../components/Shell'
import XmasScenery from '../components/Scenery'
import Tilt from '../components/Tilt'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { ICONS, Notice } from '../components/AuthShell'

const initials = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '?'

export default function Assignment() {
  const { id } = useParams()
  const [data, setData] = useState(undefined)      // undefined = loading, null = none
  const [error, setError] = useState('')
  const [stage, setStage] = useState('wrapped')    // wrapped, opening, open
  const locked = Boolean(data) && stage !== 'open'
  useEffect(() => {                                   // no page scrolling until the gift has been opened
    if (!locked) return
    document.documentElement.classList.add('xs-lock')
    return () => document.documentElement.classList.remove('xs-lock')
  }, [locked])
  useEffect(() => {
    getAssignment(id).then(setData).catch((e) => { setError(e.message); setData(null) })
  }, [id])

  function open() {
    if (stage !== 'wrapped') return
    setStage('opening')                                  // the 3D lid lifts off and sparkles burst out
    setTimeout(() => { fireConfetti(2600); flySanta() }, 700)
    setTimeout(() => setStage('open'), 2400)
  }

  return (
    <Shell back={{ to: '/rooms/' + id, label: 'Back to the room' }}>
      <Art.Defs />

      {data === undefined && <section className="panel reveal"><div className="spin" role="status" aria-label="Loading" /></section>}

      {data === null && (
        <section className="panel reveal">
          <h1>No assignment yet</h1>
          <Notice>{error || "Names haven't been drawn for this room yet, or you're not part of it."}</Notice>
          <Link className="btn btn-red" to={'/rooms/' + id}>Back to the room</Link>
        </section>
      )}

      {locked && <XmasScenery />}
      {data && stage !== 'open' && (
        <section className="panel reveal">
          <p className="eyebrow dark">Your Secret Santa gift is ready</p>
          <button className="gl3d-btn" onClick={open} disabled={stage === 'opening'} aria-label="Open your gift">
            <Real3D variant="reveal" opened={stage === 'opening'} />
          </button>
          <p className="meta">{stage === 'opening' ? 'Opening...' : 'Tap the gift to find out who you got'}</p>
        </section>
      )}

      {data && stage === 'open' && (
        <Tilt className="rv">
          <div className="rv-top">
            <p className="rv-eyebrow">{ICONS.gift}You've got someone!</p>
            <div className="rv-avatar" aria-hidden="true">{initials(data.recipient_name)}</div>
            <h1>{data.recipient_name}</h1>
            <span className="rv-tag">Your Secret Santa match</span>
          </div>

          <div className="rv-body">
            <section className="rv-block">
              <span className="rv-ico">{ICONS.home}</span>
              <div>
                <small>Delivery address</small>
                {data.recipient_address?.trim()
                  ? <p style={{ whiteSpace: 'pre-line' }}>{data.recipient_address}</p>
                  : <p className="rv-muted">Not shared. You can ask them in the anonymous chat.</p>}
              </div>
            </section>

            {data.recipient_phone && (
              <section className="rv-block">
                <span className="rv-ico">{ICONS.phone}</span>
                <div>
                  <small>Contact number (shared by them for delivery)</small>
                  <p><a href={'tel:' + data.recipient_phone}>{data.recipient_phone}</a></p>
                </div>
              </section>
            )}

            <section className="rv-block">
              <span className="rv-ico">{ICONS.gift}</span>
              <div>
                <small>Wishlist</small>
                {data.wishlist.length
                  ? <ul className="rv-chips">{data.wishlist.map((w, i) => <li key={i}>{w}</li>)}</ul>
                  : <p>They did not add any items. Surprise them!</p>}
              </div>
            </section>

            <div className="rv-facts">
              <div className="rv-fact" title="Gift budget">
                <span className="rv-ico">{ICONS.coin}</span>
                <b>{money(data.min_budget, data.currency)} - {money(data.max_budget, data.currency)}</b>
              </div>
              {data.exchange_date && (
                <div className="rv-fact" title="Exchange date">
                  <span className="rv-ico">{ICONS.calendar}</span>
                  <b>{new Date(data.exchange_date + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'medium' })}</b>
                </div>
              )}
            </div>

            <p className="rv-note">{ICONS.lock}Keep it secret. This page is visible only to you.</p>
          </div>

          <div className="rv-actions">
            <Link className="rvbtn primary" to={'/messages/' + id}>{ICONS.send}Anonymous Chat</Link>
            <Link className="rvbtn ghost" to={'/rooms/' + id}>{ICONS.exit}Back to the room</Link>
          </div>
        </Tilt>
      )}
    </Shell>
  )
}