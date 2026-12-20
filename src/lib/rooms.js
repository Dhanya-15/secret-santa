import { supabase } from './supabase'

export const STATUS = { waiting: 'Waiting for participants', started: 'Game started', completed: 'Game completed' }

export const CURRENCIES = [
  ['INR', '₹ INR – Indian Rupee'], ['USD', '$ USD – US Dollar'], ['CAD', 'CA$ CAD – Canadian Dollar'],
  ['GBP', '£ GBP – British Pound'], ['EUR', '€ EUR – Euro'], ['AUD', 'A$ AUD – Australian Dollar'],
  ['AED', 'AED – UAE Dirham'], ['SGD', 'S$ SGD – Singapore Dollar'],
]
export const symbolOf = (cur) =>
  new Intl.NumberFormat('en', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol' })
    .formatToParts(0).find((p) => p.type === 'currency')?.value ?? cur
const unwrap = ({ data, error }) => { if (error) throw new Error(error.message); return data }

export const inviteUrl = (token) => `${window.location.origin}/room/${token}`
export const money = (n, cur = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n)

// The raw token exists only in the admin's browser tab, right after create/regenerate
const keep = (id, t) => { try { sessionStorage.setItem('invite:' + id, t) } catch { /* ignore */ } }
export const savedToken = (id) => { try { return sessionStorage.getItem('invite:' + id) } catch { return null } }

export async function createRoom({ name, min, max, date, currency }) {
  const row = unwrap(await supabase.rpc('create_room', {
    p_name: name, p_min: min, p_max: max, p_date: date || null, p_currency: currency,
  }))[0]
  keep(row.new_room_id, row.invite_token)
  return row.new_room_id
}

export async function regenerateInvite(roomId) {
  const t = unwrap(await supabase.rpc('regenerate_invite', { p_room_id: roomId }))
  keep(roomId, t)
  return t
}
export const previewInvite = async (token) => unwrap(await supabase.rpc('preview_invite', { p_token: token }))[0] ?? null
export const joinRoom = async (token) => unwrap(await supabase.rpc('join_room', { p_token: token }))
export const getMembers = async (roomId) => unwrap(await supabase.rpc('room_members', { p_room_id: roomId }))
export const getRoom = async (roomId) =>
  unwrap(await supabase.from('rooms')
    .select('id,room_name,admin_id,status,minimum_budget,maximum_budget,currency,exchange_date,started_at')
    .eq('id', roomId).maybeSingle())
export const updateRoomSettings = async (roomId, { min, max, date, currency }) =>
  unwrap(await supabase.rpc('update_room_settings', {
    p_room_id: roomId, p_min: min, p_max: max, p_date: date || null, p_currency: currency,
  }))
export const startGame = async (roomId) => unwrap(await supabase.rpc('start_game', { p_room_id: roomId }))
export const getAssignment = async (roomId) =>
  unwrap(await supabase.rpc('get_my_assignment', { p_room_id: roomId }))[0] ?? null
export const endGame = async (roomId) => unwrap(await supabase.rpc('end_game', { p_room_id: roomId }))
export const MIN_BUDGET = 100
// Returns an error message, or '' when the budget is valid.
export function budgetError(minV, maxV) {
  const min = Number(minV), max = Number(maxV)
  if (String(minV).trim() === '' || String(maxV).trim() === '' || !Number.isFinite(min) || !Number.isFinite(max)) return 'Enter a valid budget.'
  if (!Number.isInteger(min) || !Number.isInteger(max)) return 'Budget must be a whole number.'
  if (min < MIN_BUDGET) return `Minimum budget cannot be less than ${MIN_BUDGET}.`
  if (max < MIN_BUDGET) return `Maximum budget cannot be less than ${MIN_BUDGET}.`
  if (min > max) return 'Minimum budget cannot be more than the maximum.'
  return ''
}
export const removeMember = async (roomId, memberId) =>
  unwrap(await supabase.rpc('remove_member', { p_room_id: roomId, p_member_id: memberId }))
export const deleteRoom = async (roomId) => unwrap(await supabase.rpc('delete_room', { p_room_id: roomId }))