import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

// Keeps a room page fresh: instant pushes when possible, polling as a safety net.
export function useLive(roomId, onChange) {
  const cb = useRef(onChange)
  useEffect(() => { cb.current = onChange })
  const [live, setLive] = useState(false)

  useEffect(() => {
    let alive = true, timer = 0, pending = 0, bcOk = false, pgOk = false, bc = null
    const fire = () => {
      if (!alive || document.hidden) return
      clearTimeout(pending)
      pending = setTimeout(() => { if (alive) cb.current() }, 120)   // merge bursts of events
    }
    const connected = () => bcOk || pgOk
    const loop = () => { clearTimeout(timer); timer = setTimeout(() => { fire(); loop() }, connected() ? 20000 : 4000) }
    const update = () => { setLive(connected()); loop() }

    const pg = supabase.channel('pg:' + roomId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_participants', filter: 'room_id=eq.' + roomId }, fire)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: 'id=eq.' + roomId }, fire)
      .subscribe((s) => { pgOk = s === 'SUBSCRIBED'; if (pgOk) fire(); update() })

    Promise.resolve(supabase.realtime.setAuth()).then(() => {
      if (!alive) return
      bc = supabase.channel('room:' + roomId, { config: { private: true } })
        .on('broadcast', { event: 'changed' }, fire)
        .subscribe((s) => { bcOk = s === 'SUBSCRIBED'; if (bcOk) fire(); update() })
    })

    const wake = () => { if (!document.hidden) fire() }
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('focus', wake)
    window.addEventListener('online', wake)
    loop()
    return () => {
      alive = false; clearTimeout(timer); clearTimeout(pending)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('focus', wake); window.removeEventListener('online', wake)
      supabase.removeChannel(pg); if (bc) supabase.removeChannel(bc)
    }
  }, [roomId])
  return live
}

// Runs fn every `ms` and whenever the tab becomes visible again
export function usePoll(fn, ms = 15000) {
  const cb = useRef(fn)
  useEffect(() => { cb.current = fn })
  useEffect(() => {
    const run = () => { if (!document.hidden) cb.current() }
    const id = setInterval(run, ms)
    document.addEventListener('visibilitychange', run)
    window.addEventListener('focus', run)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', run); window.removeEventListener('focus', run) }
  }, [ms])
}

export function useMedia(query) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query), h = () => setOn(m.matches)
    m.addEventListener('change', h); h()
    return () => m.removeEventListener('change', h)
  }, [query])
  return on
}