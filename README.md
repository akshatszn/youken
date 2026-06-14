# YOUKEN
### Clinical Intelligence for Paper-First India

> *Every prescription has a story. YOUKEN makes it understandable.*

---

**125,000 people die every year in India from medication errors.** Not because doctors are incompetent. Because 68% of chronic patients see three or more doctors — and none of those doctors knows what the others prescribed. The data exists. It lives on paper. Invisible to every system.

YOUKEN is the intelligence layer that changes that.

---

## What YOUKEN Does

Upload a handwritten or printed prescription image. In under 8 seconds, YOUKEN autonomously:

1. **Extracts** clinical text via medical-domain OCR
2. **Normalizes** drug names across 60,000+ generic/brand/phonetic variants
3. **Parses** medications, dosages, frequencies, and observations via Groq Llama 3.3 70B
4. **Detects** dangerous drug interactions across 60+ clinically validated pairs
5. **Generates** a valid FHIR R4 bundle — interoperable with ABDM and global HIS systems
6. **Produces** clinical insights — severity-graded, with mechanism and management guidance
7. **Persists** to a patient's longitudinal medication record

No human in the loop. Fully autonomous. Every time.

---

## The Problem with Existing Solutions

**ABDM** is India's national health infrastructure — but 87% of private hospitals haven't adopted it. Not a technology problem. A trust problem. Hospitals will not let patient data leave their walls.

**Digitization tools** convert paper to PDFs. There's still no intelligence. No interaction detection. No normalization. Just a scan in a database.

**We asked a different question:** What if we never asked hospitals to share anything?

---

## The Architecture Decision That Changes Everything

**Patient-controlled, not hospital-controlled.**

Patients own their records. They authorize sharing. Hospitals never "share" anything — they process a document, and patients carry the intelligence. This model:

- Eliminates every institutional objection about data leaving hospital walls
- Aligns with ABDM as a complementary layer, not a competitor
- Complies with DPDP Act 2023 consent requirements by design
- Removes liability ambiguity — doctors see source provenance before acting

---

## Key Features

### 🧠 Autonomous Clinical Pipeline
7-step pipeline from image to structured record. OCR → Dictionary → AI Parse → Normalize → FHIR → Insights → Persist. Under 8 seconds. Zero manual steps.

### ⚠️ Drug Interaction Detection
60+ clinically validated drug pairs across 4 severity levels — `low`, `medium`, `high`, `contraindicated`. Each interaction surfaces mechanism, clinical effect, and management recommendation.

**Covered interactions include:**
- Warfarin + Amiodarone → CYP2C9 inhibition, fatal hemorrhage risk
- SSRI + Tramadol → Serotonin syndrome
- Lithium + NSAIDs + ACE inhibitors → Triple toxicity
- Methotrexate + NSAIDs → Oncology toxicity
- 56 additional pairs across cardiology, psychiatry, nephrology, and more

### 🔄 Multi-Session Reconciliation
Merge prescriptions from multiple doctors, multiple visits, multiple hospitals into a unified medication profile. Cross-reference every drug combination across the full clinical picture — not just within a single prescription.

### 📋 FHIR R4 Output
Every session generates a valid HL7 FHIR R4 bundle with `MedicationRequest`, `Observation`, and `DiagnosticReport` resources. ABDM-compatible. Exportable as JSON.

### 👤 Patient Registry & Medication Timeline
Full patient records with demographic capture. Every session links to a patient, building an automatic longitudinal medication timeline across all visits and prescribers.

### 📡 Offline-First for Tier 2/3 Hospitals
Prescriptions uploaded in low or no-connectivity environments are stored in browser IndexedDB — surviving page refreshes, browser restarts, and power cuts. Auto-syncs through the full pipeline the moment connectivity returns. Exponential backoff retry (2s → 4s → 8s → 16s → 32s, max 5 retries).

### 🤖 Clinical AI Chat
Groq-powered conversational assistant for drug interaction queries, clinical guideline questions, and medication safety analysis — contextualized to the session.

### 📊 Analytics Dashboard
System-wide intelligence — top medications by frequency, insight severity distribution, processing trends, and high-risk session flagging.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js 20, TypeScript, Express |
| Database | Supabase (PostgreSQL) |
| AI / LLM | Groq — Llama 3.3 70B |
| OCR | Tesseract.js v5 |
| Interoperability | HL7 FHIR R4, ABDM-compatible |
| Offline Storage | IndexedDB (browser-native, zero dependencies) |

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                  YOUKEN FRONTEND                      │
│         Next.js 14 · TypeScript · Vercel             │
│                                                       │
│  Dashboard · Sessions · Patients · Reconcile          │
│  Analytics · AI Chat · FHIR Viewer · Offline Queue   │
│                                                       │
│  IndexedDB Offline Queue → Auto-sync on reconnect    │
└──────────────────────┬───────────────────────────────┘
                       │  REST API
┌──────────────────────▼───────────────────────────────┐
│                  YOUKEN BACKEND                       │
│         Node.js 20 · Express · TypeScript            │
│                                                       │
│  POST /api/ingest          ← Full 7-step pipeline    │
│  POST /api/medications/reconcile                      │
│  POST /api/medications/check-interactions             │
│  GET  /api/patients        ← Patient CRUD            │
│  GET  /api/sessions        ← Session CRUD            │
│  POST /api/chat            ← Groq AI                 │
│  GET  /api/export/session/:id                        │
│  GET  /health                                        │
└──────────┬───────────────────────────┬───────────────┘
           │                           │
  ┌────────▼────────┐        ┌────────▼────────┐
  │    Supabase      │        │   Groq API      │
  │  PostgreSQL      │        │  Llama 3.3 70B  │
  └─────────────────┘        └─────────────────┘
```

---

## Database Schema

```sql
sessions        id, patient_id, raw_text, structured_data,
                normalized_data, fhir_data, insights,
                file_name, mime_type, processing_time_ms,
                session_metadata, created_at

patients        id, name, dob, gender, mrn, phone,
                email, notes, created_at, updated_at

patient_sessions  patient_id, session_id  (join table)

access_requests   id, name, email, organization,
                  role, message, created_at
```

---

## Clinical Test Cases

10 real-world prescription scenarios included in `youken-test-cases/`:

| Case | Scenario | Key Interaction |
|------|----------|----------------|
| Case01 | Warfarin + Amiodarone | **Contraindicated** — CYP2C9 inhibition |
| Case02 | 8-drug diabetic polypharmacy | Multiple high-severity interactions |
| Case03 | CKD patient + NSAID | Nephrotoxicity risk |
| Case04 | SSRI + Tramadol | Serotonin syndrome |
| Case05 | Antibiotic + Statin + Warfarin | Triple interaction |
| Case06 | Paediatric dosing | Weight-based dose verification |
| Case07 | Heart failure + Digoxin | Cardiac drug interactions |
| Case08 | Clean prescription | Control — no alerts expected |
| Case09 | Lithium triple toxicity | High severity psychiatric |
| Case10 | Oncology — Methotrexate + NSAID | Critical oncology interaction |

**Recommended reconciliation combos:**
- Case01 + Case07 → Maximum cardiac risk (6+ interactions)
- Case04 + Case09 → Cross-specialty psychiatric risk
- Case01 + Case03 + Case05 → Three-session merge, 11 drugs

---

## Getting Started

See **[SETUP.md](./SETUP.md)** for full step-by-step setup instructions including Supabase migrations, environment variables, and test case walkthrough.

**Quick start:**

```bash
# Backend
cd youken-backend
npm install
cp .env.example .env   # fill in Supabase + Groq keys
npm run dev            # runs on port 5000

# Frontend (new terminal)
cd youken-frontend
npm install --force
# create .env.local with NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev            # runs on port 3000
```

Open **http://localhost:3000**

---

## FAR AWAY 2026

**Theme: Agentic & Autonomous Systems**

YOUKEN's pipeline is fully autonomous — it takes a raw image and independently decides how to extract text, which drug names to normalize, what interactions are clinically significant, and what insights to surface to the clinician. The offline sync engine adds another layer of autonomy — monitoring connectivity, managing retry state, and processing a backlog without any user action.

This isn't a tool that assists a human making clinical decisions. It's an agent that makes the clinical data landscape navigable in the first place.

---

## The Vision

We aren't building another health app.

We're building the connective tissue for a healthcare system where a patient's clinical history follows them — not because hospitals share data with each other, but because patients carry intelligence that any provider can read, with consent, instantly.

Starting with the 90% of Indian clinical data that's still on paper.

---

*Built for FAR AWAY 2026 · India's Biggest International Hackathon*
