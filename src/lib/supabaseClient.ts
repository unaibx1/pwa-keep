import { createClient } from '@supabase/supabase-js'

// Client for browser use. Expects env vars to be injected at build/runtime.
const SUPABASE_URL = (import.meta.env as any).VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = (import.meta.env as any).VITE_SUPABASE_ANON_KEY as string | undefined

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
	console.warn('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set. Supabase client may not work in the browser.')
}

export const supabase = createClient(SUPABASE_URL ?? '', SUPABASE_ANON_KEY ?? '')

export default supabase
