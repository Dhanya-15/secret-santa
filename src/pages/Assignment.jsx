import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAssignment, money } from '../lib/rooms'
import { fireConfetti } from '../lib/confetti'
import { flySanta } from '../lib/santa'
import Shell from '../components/Shell'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { Notice } from '../components/AuthShell'

export default function Assignment() {
  const { id } = useParams()
  const [data, setData] = useState(undefined)      // undefined = loading, null = none
  const [error, setError] = useState('')
  const [stage, setStage] = useState('wrapped')    // wrapped, opening, open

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
    <Shell>
      <Art.Defs />
      <section className="panel reveal">
        {data === undefined && <div className="spin" role="status" aria-label="Loading" />}

        {data === null && (
          <>
            <h1>No assignment yet</h1>
            <Notice>{error || "Names haven't been drawn for this room yet, or you're not part of it."}</Notice>
            <Link className="btn btn-red" to={'/rooms/' + id}>Back to the room</Link>
          </>
        )}

        {data && stage !== 'open' && (
          <>
            <p className="script">Your Secret Santa gift is ready</p>
            <button className="gl3d-btn" onClick={open} disabled={stage === 'opening'} aria-label="Open your gift">
              <Real3D variant="reveal" opened={stage === 'opening'} />
            </button>
            <p className="meta">{stage === 'opening' ? 'Opening...' : 'Tap the gift to find out who you got'}</p>
          </>
        )}

        {data && stage === 'open' && (
          <div className="reveal-card">
            <p className="script">You've got someone!</p>
            <h1>{data.recipient_name}</h1>
            <dl>
              <dt>Delivery address</dt>
              <dd style={{ whiteSpace: 'pre-line' }}>{data.recipient_address}</dd>
              <dt>Wishlist</dt>
              <dd>
                {data.wishlist.length
                  ? <ul>{data.wishlist.map((w, i) => <li key={i}>{w}</li>)}</ul>
                  : 'They did not add any items. Surprise them!'}
              </dd>
              <dt>Gift budget</dt>
              <dd>{money(data.min_budget, data.currency)} - {money(data.max_budget, data.currency)}</dd>
              {data.exchange_date && (
                <>
                  <dt>Exchange date</dt>
                  <dd>{new Date(data.exchange_date + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'long' })}</dd>
                </>
              )}
            </dl>
            <p className="meta">Keep it secret. This page is visible only to you.</p>
            <div className="reveal-actions">
              <Link className="btn btn-red" to={'/messages/' + id}>Send an anonymous message</Link>
              <Link className="btn btn-ghost" to={'/rooms/' + id}>Back to the room</Link>
            </div>
          </div>
        )}
      </section>
    </Shell>
  )
}