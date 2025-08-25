import React, { useState, useEffect } from 'react'
import supabase from '../lib/supabaseClient'
import { useToast } from './Toast'

export default function AuthControls() {
  const [email, setEmail] = useState('')
  const [user, setUser] = useState<any>(null)
  const toast = useToast()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.session?.user ?? null)
    })
    return () => sub.subscription?.unsubscribe?.()
  }, [])

  const signIn = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!email) return toast?.show('Enter an email')
    const { data, error } = await supabase.auth.signInWithOtp({ email })
    if (error) return toast?.show(error.message)
    toast?.show('Check your email for the sign-in link')
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    toast?.show('Signed out')
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm">{user.email}</span>
        <button onClick={signOut} className="px-3 py-1 bg-red-600 text-white rounded">
          Sign out
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={signIn} className="flex items-center gap-2">
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        className="p-1 border rounded"
        aria-label="Email to sign in"
      />
      <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded">
        Sign in
      </button>
    </form>
  )
}
