import { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

// Lightweight runtime guards and validation for the serverless endpoint.
const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  // During deployment the vars should be set; fail fast with a helpful message.
  console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in environment.')
}

const sb = createClient(supabaseUrl ?? '', supabaseKey ?? '')

type NoteRecord = {
  id?: string | number
  title: string
  body: string
}

function validateNotePayload(payload: any): { valid: boolean; errors?: string[] } {
  const errors: string[] = []
  if (!payload || typeof payload !== 'object') {
    errors.push('Request body must be a JSON object')
    return { valid: false, errors }
  }

  const { title, body } = payload
  if (typeof title !== 'string' || title.trim().length === 0) {
    errors.push('`title` is required and must be a non-empty string')
  } else if (title.length > 255) {
    errors.push('`title` must be at most 255 characters')
  }

  if (typeof body !== 'string') {
    errors.push('`body` is required and must be a string')
  } else if (body.length > 5000) {
    errors.push('`body` must be at most 5000 characters')
  }

  return { valid: errors.length === 0, errors }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    // Require Authorization: Bearer <access_token>
    const authHeader = (req.headers.authorization || req.headers.Authorization) as string | undefined
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
    if (!token) return res.status(401).json({ error: 'Missing access token' })

    const { data: userResult, error: userError } = await sb.auth.getUser(token)
    if (userError || !userResult?.user) return res.status(401).json({ error: 'Invalid or expired token' })
    const user = userResult.user

    if (req.method === 'GET') {
      // Return notes belonging to this user. Ensure your `notes` table has a `user_id` column.
      const { data, error } = await sb.from('notes').select('*').eq('user_id', user.id)
      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json({ data })
    }

    if (req.method === 'POST') {
      const payload = req.body as Partial<NoteRecord>
      const { valid, errors } = validateNotePayload(payload)
      if (!valid) return res.status(400).json({ errors })

      const toInsert = { title: payload.title!.trim(), body: payload.body!, user_id: user.id }
      const { data, error } = await sb.from('notes').insert(toInsert).select()
      if (error) return res.status(500).json({ error: error.message })
      return res.status(201).json({ data })
    }

    res.setHeader('Allow', 'GET,POST')
    res.status(405).end('Method Not Allowed')
  } catch (err: any) {
    console.error('Unexpected error in /api/notes:', err)
    res.status(500).json({ error: err?.message ?? String(err) })
  }
}
