import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { previewInvite, joinRoom } from '../lib/rooms'
import { hasWishlist } from '../lib/profile'
import { useAuth } from '../AuthContext'
import Shell from '../components/Shell'
import { Notice } from '../components/AuthShell'

export default function JoinRoom() {
  const { token } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [wish, setWish] = useState(undefined)         // undefined = checking, true / false
  const [info, setInfo] = useState(undefined)   // undefined = loading, null = invalid
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    previewInvite(token)
      .then((r) => (r?.is_member ? nav('/rooms/' + r.r_id, { replace: true }) : setInfo(r)))
      .catch((e) => { setError(e.message); setInfo(null) })
  }, [token, nav])

  useEffect(() => { hasWishlist(user.id).then(setWish).catch(() => setWish(true)) }, [user.id])   // if the check fails, the database decides

  async function join() {
    setBusy(true); setError('')
    try {
      const id = await joinRoom(token)
      nav('/rooms/' + id, { state: { joined: true } })
    } catch (e) { setError(e.message); setBusy(false) }
  }

  return (
    <Shell>
      <section className="panel">
        {info === undefined && !error && <div className="spin" role="status" aria-label="Loading" />}
        {info === null && (
          <>
            <h1>Invitation not valid</h1>
            <Notice>{error || 'This invitation link is invalid or has been replaced. Ask the room admin for a new one.'}</Notice>
            <Link className="btn btn-red" to="/dashboard">Go to dashboard</Link>
          </>
        )}
        {info && (
          <>
            <p className="script">You're invited to</p>
            <h1>{info.r_name}</h1>
            <p className="meta">Hosted by {info.admin_name} · {info.member_count} {Number(info.member_count) === 1 ? 'person' : 'people'} so far</p>
            {info.r_status !== 'waiting'
              ? <Notice>This game has already started, so new players cannot join.</Notice>
              : <>
                  <Notice>{error}</Notice>
                  {wish === false && (
                    <div className="wish-gate" role="note">
                      <b>Add your wishlist first</b>
                      <p>You need at least one wishlist item to enter a game, so your Secret Santa knows what to get you.</p>
                      <Link className="btn btn-red" to="/profile" state={{ returnTo: '/room/' + token }}>Add my wishlist</Link>
                    </div>
                  )}
                  <button className="btn btn-red btn-block" onClick={join} disabled={busy || wish !== true}>{busy ? 'Joining…' : 'Join this room'}</button>
                </>}
          </>
        )}
      </section>
    </Shell>
  )
}