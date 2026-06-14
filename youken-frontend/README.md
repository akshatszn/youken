# YOUKEN

**AI-powered clinical data normalization and medication intelligence platform for India.**

YOUKEN transforms handwritten and printed prescriptions into structured, FHIR-compliant patient records — detecting dangerous drug interactions, generating clinical insights, and giving patients portable, provider-authorized medication histories in a country where 68% of patients see 3+ doctors with no shared records.

---

## The Problem

**125,000 medication error deaths per year in India.**

Indian healthcare runs on paper. Prescriptions are handwritten, records are siloed, and when a patient walks into their third specialist this month, that doctor has no idea what the first two prescribed. The result is duplicate medications, missed contraindications, and preventable adverse drug events at population scale.

ABDM (Ayushman Bharat Digital Mission) is India's national health data infrastructure — but with only ~13% adoption in private hospitals, the gap between policy and practice is vast. The barrier isn't technical. It's cost, liability, and institutional distrust of data leaving hospital walls.

YOUKEN bridges that gap as an **ABDM-compliant intelligence layer** — not a competitor to the national system, but the OCR + normalization + AI engine that makes it actually work.

---

## Solution

A 7-step autonomous pipeline that processes any medical document — prescription, discharge summary, lab report — into a normalized, interoperable patient record in 4–8 seconds:

```
OCR → Medical Dictionary → AI Parse → Normalize → FHIR R4 → Clinical Insights → Persist
```

**Patient-controlled, not hospital-controlled.** Patients own their records. They authorize sharing. Hospitals never "share" data — they process it, and patients carry it. This architectural choice bypasses the single biggest institutional objection and aligns with the DPDP Act 2023 consent requirements.

---

## Key Features

### 🔬 Clinical Intelligence Pipeline
- Tesseract OCR with medical-domain preprocessing
- 60,000+ term medical dictionary with generic/brand name normalization
- Groq (Llama 3.3 70B) for AI-assisted clinical parsing
- 60+ drug interaction pairs with mechanism, severity (low/medium/high/contraindicated), and management guidance
- FHIR R4 bundle generation for full interoperability
- Rule engine + AI hybrid for clinical insight generation

### 📱 Offline Queue — Tier 2/3 Hospital Support
YOUKEN works without a stable internet connection. Prescriptions uploaded in low/no-connectivity environments are:
- Stored locally in IndexedDB (survives page refresh, browser restart)
- Automatically synced through the full 7-step pipeline when connectivity returns
- Retried up to 5 times with exponential backoff on failure
- Tracked per-item with full status visibility (pending → syncing → done | failed)

This directly addresses the infrastructure reality of India's tier 2 and tier 3 hospitals.

### 🛡️ Drug Interaction Detection
Real-time detection across 60+ clinically significant pairs covering:
- Warfarin + amiodarone (contraindicated — life-threatening)
- SSRI + tramadol (serotonin syndrome risk)
- Lithium + NSAIDs + ACE inhibitors (triple toxicity)
- Methotrexate + NSAIDs (oncology)
- 56 additional pairs across all severity levels

### 📋 Patient Records & Reconciliation
- Full patient registry with demographic capture
- Multi-session medication reconciliation (merge prescriptions across visits)
- Conflict detection and confidence scoring
- Session timeline per patient

### 🤖 Clinical AI Chat
Groq-powered conversational interface for medication Q&A, contraindication queries, and clinical decision support, contextualized to the current session.

### 📊 Analytics Dashboard
- 30-day ingestion trend
- Top medications by frequency
- Insight severity distribution
- High-risk session flagging

### 📤 Export
- FHIR R4 JSON (interoperable with ABDM, HL7 systems)
- Human-readable text summary
- Structured JSON

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    YOUKEN FRONTEND                       │
│  Next.js 14 · TypeScript · Tailwind CSS · Vercel        │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Dashboard   │  │  Patients    │  │  Sessions     │  │
│  │  (Upload +   │  │  Registry    │  │  Detail +     │  │
│  │  Offline Q)  │  │              │  │  Export       │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Reconcile   │  │  Analytics   │  │  AI Chat      │  │
│  │  (Multi-     │  │  Dashboard   │  │               │  │
│  │  session)    │  │              │  │               │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
│                                                          │
│  OfflineQueue: IndexedDB → Auto-sync → Retry backoff    │
└─────────────────────────────────────────────────────────┘
                           │
                    REST API (HTTPS)
                           │
┌─────────────────────────────────────────────────────────┐
│                    YOUKEN BACKEND                        │
│  Node.js 20 · TypeScript · Express · Railway/Render     │
│                                                          │
│  POST /api/ingest      ← OCR + full pipeline            │
│  GET  /api/sessions    ← session CRUD                   │
│  POST /api/medications/reconcile                         │
│  POST /api/medications/check-interactions                │
│  GET  /api/patients    ← patient CRUD                   │
│  GET  /api/analytics                                     │
│  POST /api/chat        ← Groq AI                        │
│  GET  /api/export/session/:id                           │
│  GET  /health          ← connectivity ping              │
└─────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
     ┌────────▼────────┐      ┌────────▼────────┐
     │    Supabase      │      │   Groq API      │
     │  (PostgreSQL)    │      │  Llama 3.3 70B  │
     └─────────────────┘      └─────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js 20, TypeScript, Express |
| Database | Supabase (PostgreSQL) |
| LLM | Groq — Llama 3.3 70B |
| OCR | Tesseract.js v5 |
| Standards | FHIR R4, ABDM-compatible |
| Offline Storage | IndexedDB (browser-native, no dependencies) |
| Deployment | Vercel (frontend), Railway/Render (backend) |

---

## Getting Started

### Prerequisites
- Node.js 20+
- A Supabase project
- A Groq API key

### Backend

```bash
cd youken-backend
npm install
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, GROQ_API_KEY, FRONTEND_URL
npm run dev
```

Run migrations in Supabase SQL editor:
```sql
-- Run in order:
-- migrations/001_*.sql
-- migrations/002_*.sql
-- migrations/003_*.sql
-- migrations/004_offline_queue_metadata.sql
```

### Frontend

```bash
cd youken-frontend
npm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_role_key
GROQ_API_KEY=your_groq_api_key
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## Database Schema

```sql
sessions (
  id UUID PRIMARY KEY,
  patient_id UUID REFERENCES patients(id),
  raw_text TEXT,
  structured_data JSONB,
  normalized_data JSONB,
  fhir_data JSONB,
  insights JSONB,
  file_name TEXT,
  mime_type TEXT,
  processing_time_ms INTEGER,
  session_metadata JSONB,     -- source, queuedAt, syncedAt
  created_at TIMESTAMPTZ
)

patients (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  dob DATE,
  gender TEXT,
  mrn TEXT,
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

patient_sessions (
  patient_id UUID REFERENCES patients(id),
  session_id UUID REFERENCES sessions(id),
  PRIMARY KEY (patient_id, session_id)
)

access_requests (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  organization TEXT,
  role TEXT,
  message TEXT,
  created_at TIMESTAMPTZ
)
```

---

## Offline Queue — How It Works

YOUKEN's offline queue is built for India's connectivity reality. When a user uploads a prescription in a low/no-connectivity environment:

1. **Enqueue** — The file (as ArrayBuffer) + metadata is stored in IndexedDB. Zero network dependency.
2. **Persist** — Survives page refresh, browser crash, device sleep.
3. **Detect** — A polling loop (8s interval offline, 30s online) + browser `online`/`offline` events monitor connectivity.
4. **Verify** — Before syncing, a lightweight `GET /health` ping confirms actual server reachability (not just `navigator.onLine`).
5. **Sync** — Items are processed sequentially through the full 7-step pipeline: OCR → AI parse → FHIR → insights → Supabase.
6. **Retry** — Failed items retry up to 5 times with exponential backoff (2s, 4s, 8s, 16s, 32s).
7. **Surface** — Per-item status (pending/syncing/done/failed) is visible in the dashboard queue panel. Completed sessions link directly to their full record.

---

## Hackathon — FAR AWAY 2026

**Theme: Agentic & Autonomous Systems**

YOUKEN's pipeline is fully autonomous — it takes a raw image and independently decides how to OCR it, which drug names to normalize, what interactions are clinically significant, and what insights to surface. The offline sync engine adds another layer: an agent that monitors connectivity, manages retry state, and autonomously processes a backlog the moment the network returns.

This isn't an AI wrapper. It's an agentic clinical intelligence system built for the infrastructure reality of paper-first India.

---

## Team

Built for FAR AWAY 2026 — India's Biggest International Hackathon.

---

## License

MIT
