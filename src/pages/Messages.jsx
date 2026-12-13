import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import * as api from '../lib/messages'
import Shell from '../components/Shell'
import { Notice } from '../components/AuthShell'

const TABS = {
  giving: {
    label: '💌 My recipient', other: 'Your recipient',
    hint: "You're their Secret Santa. They only ever see “Your Secret Santa”, never your name.",
  },
  receiving: {
    label: '🎅 My Secret Santa', other: 'Your Secret Santa',
    hint: 'Reply freely. Your Secret Santa never sees your name here, and you never see theirs.',
  },
}
const fmt = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export default function Messages() {
  const { id } = useParams()
  const { user } = useAuth()
  const [tab, setTab] = useState('receiving')
  const [msgs, setMsgs] = useState([])
  const [unread, setUnread] = useState({ giving: 0, receiving: 0 })
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const endRef = useRef(null)

  const refresh = useCallback(async () => {
    try {
      const [m, u] = await Promise.all([api.getMessages(id, tab), api.unreadCounts(id)])
      setMsgs(m)
      if (u[tab] > 0 && !document.hidden) { await api.markRead(id, tab); u[tab] = 0 }
      setUnread(u); setError('')
    } catch (e) { setError(e.message) }
    finally { setLoaded(true) }
  }, [id, tab])

  useEffect(() => {
    setLoaded(false); refresh()
    const poll = setInterval(refresh, 15000)               // safety net if a live ping is missed
    const onVisible = () => !document.hidden && refresh()
    document.addEventListener('visibilitychange', onVisible)
    const off = api.onInbox(user.id, refresh)              // instant updates
    return () => { clearInterval(poll); document.removeEventListener('visibilitychange', onVisible); off() }
  }, [refresh, user.id])

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length, tab])

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setBusy(true); setError('')
    try { await api.sendMessage(id, tab, body); setText(''); await refresh() }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <Shell>
      <section className="panel">
        <h1>Anonymous messages</h1>
        <div className="tabs" role="tablist">
          {Object.entries(TABS).map(([key, t]) => (
            <button key={key} role="tab" aria-selected={tab === key} className={'tab' + (tab === key ? ' on' : '')} onClick={() => setTab(key)}>
              {t.label}{unread[key] > 0 && <span className="dot" aria-label={unread[key] + ' unread'}>{unread[key]}</span>}
            </button>
          ))}
        </div>
        <p className="meta">{TABS[tab].hint}</p>

        <div className="thread" aria-live="polite">
          {loaded && !msgs.length && <p className="meta center">No messages yet. Say hello! 🎄</p>}
          {msgs.map((m) => (
            <div key={m.msg_id} className={'bubble ' + (m.mine ? 'mine' : 'theirs')}>
              <small>{m.mine ? 'You' : TABS[tab].other}</small>
              <p>{m.body}</p>
              <time dateTime={m.created_at}>{fmt(m.created_at)}{m.mine && m.seen && ' · Seen'}</time>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <Notice>{error}</Notice>
        <form className="composer" onSubmit={send}>
          <textarea
            rows={2} maxLength={1000} aria-label="Your message" placeholder="Write a message…"
            value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e) } }}
          />
          <button className="btn btn-red" disabled={busy || !text.trim()}>Send</button>
        </form>
        <p className="meta"><Link to={'/rooms/' + id}>← Back to the room</Link></p>
      </section>
    </Shell>
  )
}