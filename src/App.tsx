import React, { useState, useEffect } from 'react'
import NoteCard from './components/NoteCard'
import { ToastProvider, useToast } from './components/Toast'
import supabase from './lib/supabaseClient'

import NewNoteForm from './components/NewNoteForm'
import AuthControls from './components/AuthControls'

type Note = {
  id: string
  title: string
  body: string
}

const sampleNotes: Note[] = Array.from({ length: 8 }).map((_, i) => ({
  id: String(i + 1),
  title: `Note ${i + 1}`,
  body: `This is the body of note ${i + 1}. You can copy this text using the Copy button.`,
}))

function NotesGrid() {
  const [notes, setNotes] = useState<Note[]>([])
  const toast = useToast()
  const [session, setSession] = useState<any>(null)

  React.useEffect(() => {
    let mounted = true

    // Get session from Supabase (to forward token) and subscribe to auth changes.
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sessionData) => {
      if (!mounted) return
      setSession(sessionData?.session ?? null)
    })

    // Fetch notes from server API only once we have a session (token). If no session, show sample notes.
    const fetchNotes = async () => {
      if (!mounted) return
      const token = (await supabase.auth.getSession()).data.session?.access_token
      if (!token) {
        setNotes(sampleNotes)
        return
      }

      try {
        const res = await fetch('/api/notes', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const payload = await res.json()
        if (payload && payload.data && Array.isArray(payload.data)) {
          setNotes(
            payload.data.map((n: any, i: number) => ({
              id: String(n.id ?? i),
              title: n.title ?? `Note ${i + 1}`,
              body: n.body ?? '',
            }))
          )
        } else {
          setNotes(sampleNotes)
        }
      } catch (err) {
        setNotes(sampleNotes)
      }
    }

    fetchNotes()

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe?.()
    }
  }, [])

  return (
    <div className="p-4">
      <div className="mb-4">
        <NewNoteForm
          onCreate={async (title, body) => {
            const token = (await supabase.auth.getSession()).data.session?.access_token
            if (!token) return toast?.show('Sign in to create notes')
            try {
              const res = await fetch('/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ title, body }),
              })
              const payload = await res.json()
              if (res.ok) {
                toast?.show('Note created')
                // Refresh notes
                const newNotes = payload.data || []
                setNotes((prev) => [...newNotes, ...prev])
              } else {
                toast?.show(payload.error ?? payload.errors?.join?.(', ') ?? 'Failed to create note')
              }
            } catch (err) {
              toast?.show('Failed to create note')
            }
          }}
        />
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {(notes.length ? notes : sampleNotes).map((note) => (
          <NoteCard key={note.id} title={note.title} body={note.body} onCopy={() => toast?.show('Copied note body')} />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <header className="p-4 bg-white shadow-sm flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Keep Clone</h1>
          <div>
            <AuthControls />
          </div>
        </header>
        <main className="max-w-7xl mx-auto">
          <NotesGrid />
        </main>
      </div>
    </ToastProvider>
  )
}
