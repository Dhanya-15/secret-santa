import { supabase } from './supabase'

const LOCKED = 'Your wishlist is locked because a game you are in has started.'
const NO_PROFILE = "Your profile isn't set up yet. Please refresh the page and try again."

// Turn database errors into messages a person can understand
const friendly = (msg = '') => {
  if (/duplicate key|unique constraint/i.test(msg)) return 'That item is already on your wishlist.'
  if (/row-level security/i.test(msg)) return LOCKED
  if (/foreign key|coerce the result|single JSON object/i.test(msg)) return NO_PROFILE
  if (/check constraint/i.test(msg)) return 'Some details are too short or too long. Please check them and try again.'
  if (/failed to fetch|network/i.test(msg)) return 'Network problem. Check your connection and try again.'
  return msg
}
const ok = ({ data, error }) => { if (error) throw new Error(friendly(error.message)); return data }
const ensure = () => supabase.rpc('ensure_profile')

export async function getProfile(id) {
  const read = () => supabase.from('profiles').select('full_name,address').eq('id', id).maybeSingle()
  let r = await read()
  if (!r.error && !r.data) { await ensure(); r = await read() }
  const d = ok(r)
  if (!d) throw new Error(NO_PROFILE)
  return d
}

export async function saveProfile(id, { name, address }) {
  const run = () => supabase.from('profiles')
    .update({ full_name: name.trim(), address: address.trim() }).eq('id', id).select('id')
  let r = await run()
  if (!r.error && !r.data.length) { await ensure(); r = await run() }
  const rows = ok(r)
  if (!rows.length) throw new Error(NO_PROFILE)
}

export const getWishlist = async (id) =>
  ok(await supabase.from('wishlists').select('id,item_name').eq('user_id', id).order('created_at'))

export const isWishlistLocked = async () => ok(await supabase.rpc('wishlist_locked'))

export async function addWish(userId, text) {
  const insert = () => supabase.from('wishlists')
    .insert({ user_id: userId, item_name: text.trim() }).select('id,item_name').single()
  let r = await insert()
  if (r.error && /foreign key/i.test(r.error.message)) { await ensure(); r = await insert() }
  return ok(r)                                   // a duplicate becomes "That item is already on your wishlist."
}

// Row-level security hides locked rows silently, so an empty result means "locked"
export async function editWish(id, text) {
  const data = ok(await supabase.from('wishlists')
    .update({ item_name: text.trim() }).eq('id', id).select('id,item_name'))
  if (!data.length) throw new Error(LOCKED)
  return data[0]
}

export async function removeWish(id) {
  const data = ok(await supabase.from('wishlists').delete().eq('id', id).select('id'))
  if (!data.length) throw new Error(LOCKED)
}

// ---- Private contact details (mobile number + sharing choices), in a table only the owner can read or write.
// Another person only ever receives them through get_my_assignment, and only if the owner chose to share.
export const cleanPhone = (s = '') => s.replace(/[\s\-()]/g, '')
export const phoneOk = (s) => s === '' || /^\+?[0-9]{7,15}$/.test(s)

export async function getContact(id) {
  const { data, error } = await supabase.from('profile_contacts').select('phone,share_with_santa,share_address').eq('user_id', id).maybeSingle()
  return error ? { phone: '', sharePhone: false, shareAddress: false }   // fails soft so the profile still loads before the SQL is run
    : { phone: data?.phone ?? '', sharePhone: Boolean(data?.share_with_santa), shareAddress: Boolean(data?.share_address) }
}
export async function saveContact(id, { phone, sharePhone, shareAddress }) {
  const { error } = await supabase.from('profile_contacts').upsert({
    user_id: id, phone: phone || null, share_with_santa: Boolean(phone && sharePhone), share_address: Boolean(shareAddress),
    updated_at: new Date().toISOString(),
  })
  if (error) throw new Error(/check constraint/i.test(error.message) ? 'Enter a valid mobile number (7 to 15 digits).' : friendly(error.message))
}

// A wishlist (at least one item) is needed to join or create a game. The database enforces it too.
export async function hasWishlist(id) {
  const { count, error } = await supabase.from('wishlists').select('id', { count: 'exact', head: true }).eq('user_id', id)
  if (error) throw new Error(friendly(error.message))
  return (count ?? 0) > 0
}