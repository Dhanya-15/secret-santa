import { supabase } from './supabase'

const LOCKED = 'Your wishlist is locked because a game you are in has started.'
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data }
const fail = (error) => { throw new Error(/row-level security/i.test(error.message) ? LOCKED : error.message) }

export const getProfile = async (id) =>
  ok(await supabase.from('profiles').select('full_name,address').eq('id', id).single())

export const saveProfile = async (id, { name, address }) =>
  ok(await supabase.from('profiles').update({ full_name: name.trim(), address: address.trim() }).eq('id', id).select().single())

export const getWishlist = async (id) =>
  ok(await supabase.from('wishlists').select('id,item_name').eq('user_id', id).order('created_at'))

export const isWishlistLocked = async () => ok(await supabase.rpc('wishlist_locked'))

export async function addWish(userId, text) {
  const { data, error } = await supabase.from('wishlists')
    .insert({ user_id: userId, item_name: text.trim() }).select('id,item_name').single()
  if (error) fail(error)
  return data
}

// RLS hides locked rows silently, so an empty result means "locked"
export async function editWish(id, text) {
  const { data, error } = await supabase.from('wishlists')
    .update({ item_name: text.trim() }).eq('id', id).select('id,item_name')
  if (error) fail(error)
  if (!data.length) throw new Error(LOCKED)
  return data[0]
}

export async function removeWish(id) {
  const { data, error } = await supabase.from('wishlists').delete().eq('id', id).select('id')
  if (error) fail(error)
  if (!data.length) throw new Error(LOCKED)
}