const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Medication {
  originalName: string;
  name: string;
  dosage: string;
  frequency: string;
  confidence: number;
  matchType: string;
}

export interface Observation {
  type: string;
  value: string | number;
  confidence: number;
}

export interface ClinicalInsight {
  type: "risk" | "medication" | "interaction" | "info" | "recommendation" | "contraindication";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  action?: string;
  source?: string;
}

export interface NormalizedData {
  medications: Medication[];
  observations: Observation[];
}

export interface StructuredData {
  medications: { name: string; dosage: string; frequency: string; confidence: number }[];
  observations: { type: string; value: string | number; confidence: number }[];
}

export interface Session {
  id: string;
  user_id: string | null;
  patient_id: string | null;
  raw_text: string;
  structured_data: StructuredData;
  normalized_data: NormalizedData;
  fhir_data: any;
  insights: ClinicalInsight[];
  file_name?: string;
  processing_time_ms?: number;
  created_at: string;
}

export interface IngestResult {
  success: boolean;
  sessionId: string | null;
  rawText: string;
  structuredData: StructuredData;
  normalizedData: NormalizedData;
  fhirData: any;
  insights: ClinicalInsight[];
  processingTime: number;
  patientId?: string;
}

export interface ReconcileResult {
  success: boolean;
  totalSessions: number;
  activeMedications: (Medication & { sources: string[] })[];
  interactions: { severity: string; message: string }[];
}

export interface Patient {
  id: string;
  name: string;
  dob?: string;
  gender?: string;
  mrn?: string;
  phone?: string;
  email?: string;
  notes?: string;
  created_at: string;
  sessions?: Session[];
  currentMedications?: Medication[];
  sessionCount?: number;
}

export interface AnalyticsData {
  overview: {
    totalSessions: number;
    sessionsLast30Days: number;
    avgMedicationsPerSession: number;
    highRiskSessions: number;
    highRiskPercentage: number;
  };
  trend: { date: string; count: number }[];
  topMedications: { name: string; count: number }[];
  insightSeverityDistribution: Record<string, number>;
  insightTypeDistribution: { type: string; count: number }[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "Unknown error");
    throw new Error(body || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Ingestion ────────────────────────────────────────────────────────────────

export async function ingestDocument(file: File, patientId?: string): Promise<IngestResult> {
  const form = new FormData();
  form.append("file", file);
  if (patientId) form.append("patientId", patientId);
  const res = await fetch(`${API}/api/ingest`, { method: "POST", body: form });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export async function getSessions(params?: { limit?: number; offset?: number; patientId?: string }) {
  const qs = new URLSearchParams();
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));
  if (params?.patientId) qs.set("patientId", params.patientId);
  return apiFetch<{ success: boolean; count: number; sessions: Session[] }>(
    `${API}/api/sessions?${qs}`
  );
}

export async function getSession(id: string) {
  return apiFetch<{ success: boolean; session: Session }>(`${API}/api/sessions/${id}`);
}

export async function deleteSession(id: string) {
  return apiFetch(`${API}/api/sessions/${id}`, { method: "DELETE" });
}

// ─── Medications ─────────────────────────────────────────────────────────────

export async function reconcileSessions(sessionIds: string[]): Promise<ReconcileResult> {
  return apiFetch(`${API}/api/medications/reconcile`, {
    method: "POST",
    body: JSON.stringify({ sessionIds }),
  });
}

export async function checkInteractions(medications: { name: string }[]) {
  return apiFetch<{ success: boolean; count: number; interactions: any[] }>(
    `${API}/api/medications/check-interactions`,
    { method: "POST", body: JSON.stringify({ medications }) }
  );
}

// ─── Patients ────────────────────────────────────────────────────────────────

export async function getPatients(search?: string) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch<{ success: boolean; patients: Patient[]; total: number }>(
    `${API}/api/patients${qs}`
  );
}

export async function getPatient(id: string) {
  return apiFetch<{ success: boolean; patient: Patient }>(`${API}/api/patients/${id}`);
}

export async function createPatient(data: Partial<Patient>) {
  return apiFetch<{ success: boolean; patient: Patient }>(`${API}/api/patients`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updatePatient(id: string, data: Partial<Patient>) {
  return apiFetch<{ success: boolean; patient: Patient }>(`${API}/api/patients/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deletePatient(id: string) {
  return apiFetch(`${API}/api/patients/${id}`, { method: "DELETE" });
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export async function getAnalytics(): Promise<AnalyticsData & { success: boolean }> {
  return apiFetch(`${API}/api/analytics`);
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export async function sendChatMessage(
  messages: ChatMessage[],
  sessionContext?: NormalizedData
): Promise<{ success: boolean; reply: string }> {
  return apiFetch(`${API}/api/chat`, {
    method: "POST",
    body: JSON.stringify({ messages, sessionContext }),
  });
}

export async function getQuickAnalysis(sessionData: NormalizedData) {
  return apiFetch<{ success: boolean; analysis: string }>(`${API}/api/chat/quick-analysis`, {
    method: "POST",
    body: JSON.stringify({ sessionData }),
  });
}

// ─── Export ──────────────────────────────────────────────────────────────────

export function getExportUrl(sessionId: string, format: "json" | "text" | "fhir" = "text") {
  return `${API}/api/export/session/${sessionId}?format=${format}`;
}

// ─── UI Helpers ──────────────────────────────────────────────────────────────

export function severityColor(severity: string) {
  if (severity === "critical") return "text-red-300 bg-red-950/50 border-red-700/50";
  if (severity === "high") return "text-orange-300 bg-orange-950/30 border-orange-800/40";
  if (severity === "medium") return "text-yellow-300 bg-yellow-950/20 border-yellow-800/30";
  return "text-green-300 bg-green-900/40 border-green-700/40";
}

export function severityDot(severity: string) {
  if (severity === "critical") return "bg-red-400";
  if (severity === "high") return "bg-orange-400";
  if (severity === "medium") return "bg-yellow-400";
  return "bg-green-400";
}

export function matchTypeBadge(matchType: string) {
  if (matchType === "EXACT") return "bg-green-800 text-green-200";
  if (matchType === "ALIAS") return "bg-blue-900 text-blue-200";
  if (matchType === "FUZZY") return "bg-yellow-900/50 text-yellow-300";
  return "bg-red-900/40 text-red-300";
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function confidenceLabel(c: number) {
  if (c >= 0.9) return { label: "High", color: "text-green-400" };
  if (c >= 0.7) return { label: "Medium", color: "text-yellow-400" };
  return { label: "Low", color: "text-red-400" };
}
