import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import * as api from '../lib/messages'
import { getRoom } from '../lib/rooms'
import { useMedia } from '../lib/live'
import { getRoom } from '../lib/rooms'
import Shell from '../components/Shell'
import Real3D from '../components/Real3D'
import * as Art from '../components/Art3D'
import { ICONS, Notice } from '../components/AuthShell'

const TABS = {
  receiving: { label: 'My Secret Santa', other: 'Your Secret Santa', hint: 'Your Secret Santa never sees your name here, and you never see theirs.' },
  giving: { label: 'My recipient', other: 'Your recipient', hint: 'You are their Secret Santa. They only see "Your Secret Santa", never your name.' },
}
const QUICK = ['Hello!', 'What do you like?', 'Thank you!']
const NETWORK = /failed to fetch|network|load failed|timed out/i
const dayLabel = (d) => {
  const x = new Date(d)
  return x.toDateString() === new Date().toDateString() ? 'Today' : x.toLocaleDateString('en-IN', { dateStyle: 'medium' })
}
const hhmm = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

export default function Messages() {
  const { id } = useParams()
  const { user } = useAuth()
  const wide = useMedia('(min-width: 861px)')
  const [tab, setTab] = useState('receiving')
  const [msgs, setMsgs] = useState([])
  const [unread, setUnread] = useState({ giving: 0, receiving: 0 })
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [open, setOpen] = useState(true)
  const [status, setStatus] = useState(null)
  const [completed, setCompleted] = useState(false)
  const endRef = useRef(null)

  const refresh = useCallback(async () => {
    try {
      const [m, u] = await Promise.all([api.getMessages(id, tab), api.unreadCounts(id)])
      setMsgs(m)
      api.messagingOpen(id).then(setOpen).catch(() => {})
      getRoom(id).then((r) => r && setStatus(r.status)).catch(() => {})
      getRoom(id).then((r) => setCompleted(r?.status === 'completed')).catch(() => {})
      if (u[tab] > 0 && !document.hidden) { await api.markRead(id, tab); u[tab] = 0 }
      setUnread(u); setError('')
    } catch (e) { if (!NETWORK.test(e.message || '')) setError(e.message) }   // a dropped connection just retries
    finally { setLoaded(true) }
  }, [id, tab])

  useEffect(() => {
    setLoaded(false); refresh()
    const poll = setInterval(refresh, 6000)                 // safety net if a live ping is missed
    const onVisible = () => !document.hidden && refresh()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    const off = api.onInbox(user.id, refresh)               // instant updates
    return () => { clearInterval(poll); document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('focus', onVisible); off() }
  }, [refresh, user.id])

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length, tab])

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || !open) return
    setBusy(true); setError('')
    try { await api.sendMessage(id, tab, body); setText(''); await refresh() }
    catch (err) { setError(err.message); api.messagingOpen(id).then(setOpen).catch(() => {}) }
    finally { setBusy(false) }
  }

  const over = completed || !open   // game finished, or the exchange date has passed

  return (
    <Shell wide back={{ to: '/rooms/' + id, label: 'Back to room' }}>
      <Art.Defs />
      <section className="chead">
        <div>
          {status && <span className={'status-pill ' + (status === 'completed' ? 'off' : 'on')}>{status === 'completed' ? 'Game ended' : 'Active'}</span>}
          <p className="eyebrow">Whisper a little magic</p>
          <h1>Anonymous messages</h1>
          <span className={'gstate ' + (over ? 'over' : 'live')} role="status"><i aria-hidden="true" />{over ? 'Chat Closed' : 'Live'}</span>
          <p className="meta">Only you and your match can read this chat. Names are never shown.</p>
        </div>
        {wide && <div className="art" aria-hidden="true"><Real3D variant="envelope" /></div>}
      </section>

      <div className="seg" data-i={tab === 'receiving' ? 0 : 1} role="tablist">
        <span className="seg-thumb" aria-hidden="true" />
        {Object.entries(TABS).map(([key, t]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
            {t.label}{unread[key] > 0 && <span className="dot" aria-label={unread[key] + ' unread'}>{unread[key]}</span>}
          </button>
        ))}
      </div>

      <section className="chat">
        <div className="chat-top">
          <span className="cav" aria-hidden="true">{ICONS.user}</span>
          <div><b>{TABS[tab].other}</b><small>{ICONS.lock}Anonymous chat</small></div>
        </div>
        <p className="chat-hint">{TABS[tab].hint}</p>

        <div className="chat-thread" aria-live="polite">
          {loaded && !msgs.length && (
            <div className="chat-empty">
              <span className="chat-empty-ico">{ICONS.send}</span>
              <p>No messages yet. Say hello!</p>
            </div>
          )}
          {msgs.map((m, i) => (
            <Fragment key={m.msg_id}>
              {(i === 0 || dayLabel(m.created_at) !== dayLabel(msgs[i - 1].created_at)) && <span className="day">{dayLabel(m.created_at)}</span>}
              <div className={'bub ' + (m.mine ? 'mine' : 'theirs')}>
                <p>{m.body}</p>
                <time dateTime={m.created_at}>{hhmm(m.created_at)}{m.mine && m.seen && ' · Seen'}</time>
              </div>
            </Fragment>
          ))}
          <div ref={endRef} />
        </div>

        <Notice>{error}</Notice>
        {!open && (
          <p className="chat-closed" role="status">{ICONS.lock}<span>Messaging is closed because the exchange date has passed. You can still read your previous messages.</span></p>
        )}
        {open && !text && (
          <div className="quick">
            {QUICK.map((q) => <button type="button" key={q} onClick={() => setText(q)}>{q}</button>)}
          </div>
        )}
        <form className="composer2" onSubmit={send}>
          <textarea
            rows={1} maxLength={1000} aria-label="Your message" disabled={!open} placeholder={open ? 'Write a message' : 'Messaging is closed'}
            value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e) } }}
          />
          <button className="sendbtn" disabled={!open || busy || !text.trim()} aria-label="Send message">{ICONS.send}</button>
        </form>
      </section>
    </Shell>
  )
}