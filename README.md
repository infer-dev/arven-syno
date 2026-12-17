# A.R.V.E.N · SYNO AI

## Run locally

```sh
npm install
npm start
```

The Node server serves files from `public/` and supports direct refreshes on `/`, `/synoai`, `/analytics`, and `/shop`.

## Supabase alert preferences

Alert preferences are saved in the browser first. The current app authentication is device-local, so Supabase rows are keyed by an opaque browser-generated UUID; this preserves sync for that browser profile but is not cross-device account sync.

To sync through Supabase:

1. Apply [`supabase/migrations/20261217_notification_preferences.sql`](./supabase/migrations/20261217_notification_preferences.sql) to the Supabase project.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the server environment. Keep the service-role key server-side; it must not use a `VITE_` or other public prefix.
3. If either variable is missing, the preferences API reports local storage mode and the browser continues using its local copy.

Existing AI services use `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, and the `ELEVENLABS_VOICE_PRO`, `ELEVENLABS_VOICE_TARA`, `ELEVENLABS_VOICE_KABIR`, and `ELEVENLABS_VOICE_ANANYA` voice IDs. Email delivery requires `ALERT_GMAIL_USER` and `ALERT_GMAIL_APP_PASSWORD`. WhatsApp Cloud API delivery uses `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`; without those credentials, `/api/notify` still returns a ready-to-open `wa.me` preview link.

## Deploy to Vercel

The `api/[...path].js` function exports the native Node request handler used by the local server. `vercel.json` publishes `public/` as static assets and rewrites the SPA routes to `index.html`. Configure the server-side API and Supabase environment variables in the Vercel project settings before deploying.
