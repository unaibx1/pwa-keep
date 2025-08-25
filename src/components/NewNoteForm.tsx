import React, { useState } from 'react'
import supabase from '../lib/supabaseClient'

export default function NewNoteForm({ onCreate }: { onCreate: (title: string, body: string) => Promise<void> }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return
    setLoading(true)
    try {
      await onCreate(title.trim(), body.trim())
      setTitle('')
      setBody('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full p-2 border rounded"
        placeholder="Title"
        aria-label="New note title"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="w-full p-2 border rounded"
        placeholder="Body"
        rows={3}
        aria-label="New note body"
      />
      <div className="flex gap-2 justify-end">
        <button type="submit" disabled={loading} className="px-3 py-1 bg-green-600 text-white rounded">
          {loading ? 'Creating...' : 'Create'}
        </button>
      </div>
    </form>
  )
}
