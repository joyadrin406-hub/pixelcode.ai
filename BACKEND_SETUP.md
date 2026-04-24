# PixelCode Backend Setup

## 1) Install dependencies

```bash
npm install
```

## 2) Configure environment variables

Copy `.env.example` to `.env.local` and fill in real values.

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY_1`
- `GEMINI_API_KEY_2`
- `GROQ_API_KEY_1`
- `GROQ_API_KEY_2`
- `STORAGE_BUCKET`

Optional internal worker trigger:

- `INTERNAL_WEBHOOK_SECRET`

## 3) Apply database schema

In Supabase SQL editor, run:

- `supabase/schema.sql`

## 4) Create storage bucket

Create a bucket matching `STORAGE_BUCKET` (for example `projects`).

Recommended for MVP:

- Public bucket enabled for direct ZIP URL downloads.

If private bucket is preferred, switch download flow to signed URLs.

## 5) API routes shipped

- `POST /api/generate`
- `GET /api/generate/:id`
- `GET /api/history`
- `DELETE /api/history/:id`
- `POST /api/regenerate/:id`
- `POST /api/webhook/realtime` (optional internal trigger)

## 6) Local testing checklist

1. Sign in with Supabase Auth in your frontend.
2. Call `POST /api/generate` with:
   - `projectName`
   - `prompt`
   - `language`
   - `framework`
   - `complexity` (`simple|moderate|advanced`)
3. Poll `GET /api/generate/:id` until status is `completed`.
4. Download `zipUrl`.
5. Verify `GET /api/history` includes the item.
6. Verify free-tier limit blocks the 4th request in the same UTC day.

## 7) Deploy on Vercel

1. Import repo into Vercel.
2. Add all env vars from `.env.example` in Project Settings.
3. Deploy.
4. Ensure Supabase project allows requests from deployed domain.
5. If using webhook route, configure secret and caller to send `x-internal-secret`.

## Runtime notes and provider failover

- Generation jobs run via Next.js `after()` background execution.
- Progress is persisted on each stage in `generations.status_message` and `generations.progress`.
- `generation_files` stores all generated text files for history/audit.
- AI provider order is:
  1. Gemini key 1
  2. Gemini key 2
  3. Groq key 1
  4. Groq key 2
- The backend rotates keys with round-robin balancing, auto failover, 5-minute cooldown on failure, timeout handling, and latency/fallback logging.

## Production test checklist

1. `npm run build` succeeds locally.
2. `npx tsc --noEmit` succeeds locally.
3. Generate 1 project and verify status path:
   - `queued`
   - `planning architecture`
   - `generating files XX%`
   - `writing readme`
   - `packaging zip`
   - `uploading files`
   - `completed`
4. Confirm `generations.provider_used` and `generations.model_used` are populated.
5. Confirm `generation_files` contains generated files.
6. Confirm storage ZIP is downloadable.
7. Confirm 4th generation in a UTC day is blocked.
8. Temporarily revoke one key and verify failover to next key.
