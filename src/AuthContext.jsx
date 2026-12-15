import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hold, setHold] = useState(false)

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) { try { await supabase.rpc('ensure_profile') } catch { /* ignore */ } }
      if (!alive) return
      setSession(data.session)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      // Not awaited here on purpose: awaiting Supabase calls inside this callback can deadlock
      if (s && event === 'SIGNED_IN') setTimeout(() => { supabase.rpc('ensure_profile').then(() => {}) }, 0)
    })
    return () => { alive = false; data.subscription.unsubscribe() }
  }, [])

  return <AuthCtx.Provider value={{ session, user: session?.user ?? null, loading, hold, holdRedirect: setHold }}>{children}</AuthCtx.Provider>
}