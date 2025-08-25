import React from 'react'

type Props = {
  title: string
  body: string
  onCopy?: () => void
}

/**
 * NoteCard displays a note with title and body and provides a Copy button.
 * - Uses Tailwind for styling
 * - Copies only the body text to clipboard
 */
export default function NoteCard({ title, body, onCopy }: Props) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(body)
      onCopy?.()
    } catch (err) {
      // fallback: select and copy via execCommand (rare)
      const ta = document.createElement('textarea')
      ta.value = body
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      onCopy?.()
    }
  }

  return (
    <article
      className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition-shadow duration-150"
      aria-label={`Note: ${title}`}
    >
      <h3 className="font-semibold mb-2 truncate">{title}</h3>
      <p className="text-sm text-gray-700 mb-4 line-clamp-3">{body}</p>
      <div className="flex justify-end">
        <button
          onClick={handleCopy}
          aria-label={`Copy body of ${title}`}
          className="text-sm bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          Copy
        </button>
      </div>
    </article>
  )
}
