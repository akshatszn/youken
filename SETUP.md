# YOUKEN — Setup Guide
### Clinical Intelligence Platform · FAR AWAY 2026

---

## What You're Running

Two servers, one database, one AI provider.

```
youken-project/
├── youken-backend/     → Node.js 20 · Express · Port 5000
└── youken-frontend/    → Next.js 14 · Port 3000
```

Database: Supabase (PostgreSQL)
AI: Groq (Llama 3.3 70B)
OCR: Tesseract.js (runs locally, no API key needed)

---

## Prerequisites

- Node.js 20+ → https://nodejs.org
- A Supabase account → https://supabase.com (free tier works)
- A Groq API key → https://console.groq.com (free tier works)

---

## Step 1 — Supabase Setup

1. Go to https://supabase.com → create a new project
2. Wait for the project to provision (~1 minute)
3. Go to **SQL Editor** → **New Query**
4. Run the following migrations **in order**, one at a time:

**Migration 1** — paste contents of `youken-backend/migrations/001_initial_schema.sql`

**Migration 2** — paste contents of `youken-backend/migrations/002_patients.sql`

**Migration 3** — paste contents of `youken-backend/migrations/003_access_requests.sql`

**Migration 4** — paste contents of `youken-backend/migrations/004_offline_queue_metadata.sql`

Each should return: `Success. No rows returned.`

5. Go to **Settings → API** and copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **service_role** secret key (under Project API Keys — use service_role, not anon)

---

## Step 2 — Groq API Key

1. Go to https://console.groq.com → sign in
2. Left sidebar → **API Keys** → **Create API Key**
3. Copy it — starts with `gsk_...`

---

## Step 3 — Backend

Open a terminal inside `youken-backend/`:

```bash
npm install
```

Create a `.env` file in `youken-backend/` with the following:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_KEY=eyJ...your-service-role-key

GROQ_API_KEY=gsk_...your-groq-api-key
```

Then start the backend:

```bash
npm run dev
```

You should see:
```
✅ YOUKEN Backend running on port 5000
```

**Leave this terminal open.**

---

## Step 4 — Frontend

Open a second terminal inside `youken-frontend/`:

```bash
npm install --force
```

Create a `.env.local` file in `youken-frontend/` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Then start the frontend:

```bash
npm run dev
```

You should see:
```
▲ Next.js 14
- Local: http://localhost:3000
```

---

## Step 5 — Open the App

Go to **http://localhost:3000**

You should see the YOUKEN landing page. Click **Dashboard** to start uploading documents.

---

## Testing the Platform

We've included 10 clinical test case images in `youken-test-cases/`. Recommended order:

| File | Description | What to expect |
|------|-------------|----------------|
| `Case01.png` | Warfarin + Amiodarone | **Contraindicated** interaction flagged |
| `Case02.png` | 8-drug diabetic polypharmacy | Multiple medium/high interactions |
| `Case04.png` | SSRI + Tramadol | Serotonin syndrome risk flagged |
| `Case08.png` | Clean prescription | No interactions — control case |
| `Case09.png` | Lithium triple toxicity | High severity across 3 drugs |

**For medication reconciliation:**
1. Upload Case01 → copy the session ID from the URL
2. Upload Case07 → copy that session ID
3. Go to **Reconcile** → paste both IDs → click Reconcile
4. You'll see the full cardiac risk picture across both prescriptions

---

## Key Features by Page

| Page | What it does |
|------|-------------|
| `/dashboard` | Upload prescription images → full 7-step pipeline |
| `/sessions` | All processed sessions with medication + alert counts |
| `/sessions/[id]` | Full session detail — meds, insights, FHIR R4, raw text |
| `/patients` | Patient registry — create and manage patient records |
| `/patients/[id]` | Patient detail — full medication timeline across sessions |
| `/reconcile` | Multi-session reconciliation — merge prescriptions from different doctors |
| `/analytics` | System-wide stats — top medications, interaction distribution |
| `/chat` | Clinical AI assistant — powered by Groq Llama 3.3 70B |

---

## API Endpoints

The backend exposes these endpoints if you want to test directly:

```
POST   /api/ingest                          Upload and process a document
GET    /api/sessions                        List all sessions
GET    /api/sessions/:id                    Get session detail
DELETE /api/sessions/:id                    Delete session
POST   /api/medications/reconcile           Reconcile multiple sessions
POST   /api/medications/check-interactions  Check drug interactions directly
GET    /api/patients                        List patients
POST   /api/patients                        Create patient
GET    /api/patients/:id                    Get patient with session history
PUT    /api/patients/:id                    Update patient
GET    /api/analytics                       System analytics
POST   /api/chat                            AI clinical chat
GET    /api/export/session/:id?format=fhir  Export as FHIR R4 JSON
GET    /api/export/session/:id?format=text  Export as text summary
GET    /health                              Health check
```

---

## Offline Queue

YOUKEN supports offline prescription uploads for low-connectivity environments (tier 2/3 hospitals).

To test:
1. Go to Dashboard
2. Open Chrome DevTools → Network tab → set to **Offline**
3. Upload an image → click **Queue for Later**
4. Switch Network back to **Online**
5. Watch it automatically sync through the full pipeline

Files are stored in browser IndexedDB — they survive page refreshes and browser restarts.

---

## Troubleshooting

**Backend won't start**
→ Check `.env` file exists in `youken-backend/` and has no extra spaces or quotes around values

**"Patient not found" or API errors on load**
→ Check the backend terminal is still running on port 5000

**CORS error in browser**
→ Verify `FRONTEND_URL=http://localhost:3000` in backend `.env` (no trailing slash)

**AI Chat not responding**
→ Verify `GROQ_API_KEY` in backend `.env` is valid — test at console.groq.com

**OCR returns empty text**
→ Ensure the uploaded image is clear, well-lit, and under 10MB. JPG/PNG/WEBP supported.

**npm install fails on frontend**
→ Run `npm install --force` — this bypasses a Windows-specific platform package conflict

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js 20, TypeScript, Express |
| Database | Supabase (PostgreSQL) |
| AI / LLM | Groq — Llama 3.3 70B |
| OCR | Tesseract.js v5 |
| Standards | FHIR R4, ABDM-compatible |
| Offline Storage | IndexedDB (browser-native) |

---

## Project Structure

```
youken-backend/
├── src/
│   ├── modules/
│   │   ├── ingestion/       OCR + full pipeline orchestration
│   │   ├── ocr/             Tesseract image processing
│   │   ├── parser/          AI clinical parsing + normalization
│   │   ├── medications/     Interaction engine + reconciliation
│   │   ├── fhir/            FHIR R4 bundle generation
│   │   ├── insights/        Clinical insight generation
│   │   ├── patients/        Patient CRUD
│   │   ├── sessions/        Session CRUD
│   │   ├── chat/            Groq AI chat
│   │   ├── analytics/       System analytics
│   │   └── export/          FHIR + text export
│   ├── middleware/          Error handling, rate limiting, logging
│   └── core/               Supabase client, medical dictionary
├── migrations/              SQL migrations 001–004
└── .env.example             Environment variable template

youken-frontend/
├── app/                     Next.js pages (App Router)
│   ├── page.tsx             Landing page
│   ├── dashboard/           Upload + pipeline
│   ├── sessions/            Session list + detail
│   ├── patients/            Patient registry + detail
│   ├── reconcile/           Multi-session reconciliation
│   ├── analytics/           System analytics
│   └── chat/                AI clinical assistant
├── components/              Shared UI components
├── lib/
│   ├── api.ts               All API calls
│   └── offlineQueue.ts      IndexedDB offline queue engine
└── hooks/
    └── useOfflineQueue.ts   React hook for queue state
```

---

*Built for FAR AWAY 2026 — Agentic & Autonomous Systems*
