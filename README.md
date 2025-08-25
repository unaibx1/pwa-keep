# PWA Keep Clone (minimal)

This is a minimal Vite + React + TypeScript + Tailwind project with a `NoteCard` component and a small toast.

Install dependencies and run locally:

```bash
npm install
npm run dev
```

Supabase + Vercel integration

1. Create a Supabase project and a `notes` table with columns `id` (uuid or int), `title` (text), `body` (text).
2. Create environment variables in Vercel (Project Settings > Environment Variables):
	- `VITE_SUPABASE_URL` — your Supabase URL (for client)
	- `VITE_SUPABASE_ANON_KEY` — your Supabase anon/public key (for client)
	- `SUPABASE_URL` — your Supabase URL (for serverless functions)
	- `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service role key (for serverless functions)

3. Deploy to Vercel: import the repository in Vercel and set those environment variables. Vercel will build and serve the static app and the `/api` serverless endpoints.

Notes:
- `api/notes.ts` is a serverless endpoint that uses the Supabase service role key to read/write the `notes` table. Keep the service role key secret and only use it in server-side code.
- The browser client uses `VITE_SUPABASE_*` env vars which are prefixed for Vite and exposed to the browser at build time.

