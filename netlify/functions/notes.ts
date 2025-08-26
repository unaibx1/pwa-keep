import { Handler } from '@netlify/functions'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in environment.')
}

const sb = createClient(supabaseUrl ?? '', supabaseKey ?? '')

type NoteRecord = { id?: string | number; title: string; body: string }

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

const handler: Handler = async (event) => {
  try {
    const authHeader = event.headers.authorization || event.headers.Authorization
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
    if (!token) return { statusCode: 401, body: JSON.stringify({ error: 'Missing access token' }) }

    const { data: userResult, error: userError } = await sb.auth.getUser(token)
    if (userError || !userResult?.user) return { statusCode: 401, body: JSON.stringify({ error: 'Invalid or expired token' }) }
    const user = userResult.user

    if (event.httpMethod === 'GET') {
      const { data, error } = await sb.from('notes').select('*').eq('user_id', user.id)
      if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
      return { statusCode: 200, body: JSON.stringify({ data }) }
    }

    if (event.httpMethod === 'POST') {
      const payload = JSON.parse(event.body || '{}') as Partial<NoteRecord>
      const { valid, errors } = validateNotePayload(payload)
      if (!valid) return { statusCode: 400, body: JSON.stringify({ errors }) }

      const toInsert = { title: payload.title!.trim(), body: payload.body!, user_id: user.id }
      const { data, error } = await sb.from('notes').insert(toInsert).select()
      if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
      return { statusCode: 201, body: JSON.stringify({ data }) }
    }

    return { statusCode: 405, body: 'Method Not Allowed' }
  } catch (err: any) {
    console.error('Unexpected error in /.netlify/functions/notes:', err)
    return { statusCode: 500, body: JSON.stringify({ error: err?.message ?? String(err) }) }
  }
}

export { handler }
