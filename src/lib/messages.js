import { supabase } from './supabase'

const unwrap = ({ data, error }) => { if (error) throw new Error(error.message); return data }

export const getMessages = async (roomId, thread) =>
  unwrap(await supabase.rpc('get_messages', { p_room_id: roomId, p_thread: thread }))
export const sendMessage = async (roomId, thread, body) =>
  unwrap(await supabase.rpc('send_message', { p_room_id: roomId, p_thread: thread, p_body: body }))
export const markRead = async (roomId, thread) =>
  unwrap(await supabase.rpc('mark_read', { p_room_id: roomId, p_thread: thread }))

export async function unreadCounts(roomId) {
  const rows = unwrap(await supabase.rpc('unread_counts', { p_room_id: roomId }))
  const out = { giving: 0, receiving: 0 }
  rows.forEach((r) => { out[r.thread] = Number(r.unread) })
  return out
}

// Live "new message" ping on my private inbox channel. Returns an unsubscribe function.
export function onInbox(userId, callback) {
  let channel, stopped = false
  Promise.resolve(supabase.realtime.setAuth()).then(() => {
    if (stopped) return
    channel = supabase.channel('inbox:' + userId, { config: { private: true } })
      .on('broadcast', { event: 'new_message' }, callback)
      .subscribe()
  })
  return () => { stopped = true; if (channel) supabase.removeChannel(channel) }
}