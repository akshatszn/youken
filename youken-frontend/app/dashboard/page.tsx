"use client";
import { useState, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicationCard from "@/components/MedicationCard";
import InsightCard from "@/components/InsightCard";
import FHIRViewer from "@/components/FHIRViewer";
import { ingestDocument, getPatients, getExportUrl, formatDate } from "@/lib/api";
import type { IngestResult, Patient } from "@/lib/api";
import Link from "next/link";
import clsx from "clsx";

type Status = "idle" | "uploading" | "processing" | "done" | "error";

const pipelineSteps = [
  { label: "OCR Extraction", icon: "scan" },
  { label: "Medical Dictionary", icon: "menu_book" },
  { label: "AI Parsing", icon: "psychology" },
  { label: "Normalization", icon: "tune" },
  { label: "FHIR R4", icon: "conversion_path" },
  { label: "Clinical Insights", icon: "lightbulb" },
  { label: "Persisting", icon: "save" },
];

export default function DashboardPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<IngestResult | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"meds" | "insights" | "fhir" | "raw">("meds");
  const [patientId, setPatientId] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadPatients = async () => {
    setLoadingPatients(true);
    try { const d = await getPatients(); setPatients(d.patients || []); } catch {}
    setLoadingPatients(false);
  };

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) { setError("Only image files supported (JPG, PNG, WEBP)"); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setError(""); setResult(null); setStatus("idle");
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0]; if (f) handleFile(f);
  }, []);

  const submit = async () => {
    if (!file) return;
    setError(""); setStatus("uploading"); setStepIdx(0);
    const interval = setInterval(() => setStepIdx((s) => Math.min(s + 1, pipelineSteps.length - 1)), 900);
    setStatus("processing");
    try {
      const data = await ingestDocument(file, patientId || undefined);
      clearInterval(interval); setResult(data); setStatus("done");
    } catch (err: any) {
      clearInterval(interval); setError(err.message || "Processing failed"); setStatus("error");
    }
  };

  const reset = () => { setStatus("idle"); setFile(null); setPreview(null); setResult(null); setError(""); setStepIdx(0); };
  const isProcessing = status === "uploading" || status === "processing";
  const selectedPatient = patients.find((p) => p.id === patientId);
  const criticalCount = result?.insights?.filter((i) => ["critical","high"].includes(i.severity)).length ?? 0;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        {/* Header */}
        <div className="mb-10">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">
            Clinical Ingestion Engine
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface leading-tight">
            Upload a document.<br />
            <span className="gradient-text">Get clinical intelligence.</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          {/* Left panel */}
          <div className="xl:col-span-2 space-y-4">

            {/* Patient selector */}
            <div className="card p-5">
              <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-3">Link to Patient (optional)</p>
              {selectedPatient ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display font-semibold text-sm">{selectedPatient.name}</p>
                    {selectedPatient.mrn && <p className="font-mono-code text-[11px] text-on-surface-variant">MRN: {selectedPatient.mrn}</p>}
                  </div>
                  <button onClick={() => setPatientId("")} className="text-on-surface-variant hover:text-error transition-colors">
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              ) : (
                <button onClick={() => { setShowPicker(true); loadPatients(); }}
                  className="w-full text-left text-sm text-on-surface-variant hover:text-secondary transition-colors flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">person_add</span>
                  Select a patient...
                </button>
              )}
            </div>

            {/* Patient picker modal */}
            {showPicker && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                <div className="bg-white rounded-3xl shadow-glass-lg p-7 w-full max-w-md max-h-[80vh] overflow-y-auto border border-outline-variant/30">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display font-semibold text-lg">Select Patient</h3>
                    <button onClick={() => setShowPicker(false)}>
                      <span className="material-symbols-outlined text-on-surface-variant">close</span>
                    </button>
                  </div>
                  {loadingPatients ? (
                    <div className="flex justify-center py-8">
                      <span className="material-symbols-outlined text-secondary text-3xl animate-spin">progress_activity</span>
                    </div>
                  ) : patients.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-on-surface-variant text-sm mb-3">No patients yet</p>
                      <Link href="/patients" onClick={() => setShowPicker(false)} className="text-secondary text-sm underline">Create a patient</Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {patients.map((p) => (
                        <button key={p.id} onClick={() => { setPatientId(p.id); setShowPicker(false); }}
                          className="w-full text-left p-4 rounded-2xl border border-outline-variant/30 hover:border-secondary/30 hover:bg-secondary/5 transition-all">
                          <p className="font-display font-semibold text-sm">{p.name}</p>
                          <p className="text-on-surface-variant text-xs mt-0.5">
                            {p.gender || "—"}{p.dob ? ` · ${p.dob}` : ""}{p.mrn ? ` · MRN: ${p.mrn}` : ""}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Drop zone */}
            <div
              onDrop={onDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onClick={() => !file && fileRef.current?.click()}
              className={clsx(
                "rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
                dragging ? "border-secondary bg-secondary/5" : file ? "border-outline-variant/40 cursor-default" : "border-outline-variant/40 hover:border-secondary/40 hover:bg-secondary/3"
              )}
            >
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Preview" className="w-full max-h-64 object-contain bg-surface-container-low p-4" />
                  <span className="absolute top-3 right-3 chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code uppercase tracking-widest">Ready</span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-14 px-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-5">
                    <span className="material-symbols-outlined text-on-surface-variant text-3xl">upload_file</span>
                  </div>
                  <p className="font-display font-semibold text-base text-on-surface mb-2">Drop your medical document</p>
                  <p className="text-on-surface-variant text-sm">Prescriptions · Reports · Discharge summaries</p>
                  <p className="font-mono-code text-[11px] text-on-surface-variant/60 mt-2 uppercase tracking-widest">JPG, PNG, WEBP · Max 10MB</p>
                </div>
              )}
            </div>

            {/* File info */}
            {file && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary">image</span>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-medium text-sm truncate">{file.name}</p>
                  <p className="font-mono-code text-[11px] text-on-surface-variant">{(file.size / 1024).toFixed(0)} KB · {file.type}</p>
                </div>
                <button onClick={reset} className="font-mono-code text-[11px] text-on-surface-variant hover:text-error transition-colors">Remove</button>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-error-container/30 border border-error/15">
                <span className="material-symbols-outlined text-error text-sm mt-0.5">error</span>
                <p className="text-error text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            {status !== "done" && (
              <button onClick={submit} disabled={!file || isProcessing}
                className={clsx(
                  "w-full py-4 rounded-2xl font-display font-semibold text-base transition-all flex items-center justify-center gap-2",
                  !file || isProcessing
                    ? "bg-surface-container text-on-surface-variant cursor-not-allowed"
                    : "btn-secondary shadow-teal-glow"
                )}>
                {isProcessing ? (
                  <><span className="material-symbols-outlined animate-spin text-xl">progress_activity</span> Processing...</>
                ) : (
                  <><span className="material-symbols-outlined text-xl">biotech</span> Process Document</>
                )}
              </button>
            )}

            {status === "done" && (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/8 border border-secondary/20">
                  <span className="material-symbols-outlined text-secondary">check_circle</span>
                  <span className="font-display font-medium text-sm text-on-surface">Processing complete</span>
                  {result?.processingTime && (
                    <span className="ml-auto font-mono-code text-[11px] text-on-surface-variant">
                      {(result.processingTime / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {result?.sessionId && (
                    <Link href={`/sessions/${result.sessionId}`}
                      className="flex-1 py-3 rounded-2xl border border-outline-variant/40 text-sm font-display font-medium text-on-surface hover:bg-surface-container-low transition-colors text-center flex items-center justify-center gap-1">
                      View Session <span className="material-symbols-outlined text-sm">chevron_right</span>
                    </Link>
                  )}
                  {result?.sessionId && (
                    <a href={getExportUrl(result.sessionId, "text")} download
                      className="px-4 py-3 rounded-2xl border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center">
                      <span className="material-symbols-outlined text-sm">download</span>
                    </a>
                  )}
                </div>
                <button onClick={reset}
                  className="w-full py-3 rounded-2xl border border-outline-variant/30 text-sm font-display font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors">
                  Upload Another Document
                </button>
              </div>
            )}

            {/* Pipeline progress */}
            {isProcessing && (
              <div className="card p-5">
                <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-4">Pipeline Status</p>
                <div className="space-y-2.5">
                  {pipelineSteps.map((step, i) => (
                    <div key={step.label} className={clsx(
                      "flex items-center gap-3 text-sm transition-all duration-300",
                      i < stepIdx ? "text-secondary" : i === stepIdx ? "text-on-surface" : "text-on-surface-variant/40"
                    )}>
                      <span className={clsx("material-symbols-outlined text-[16px] flex-shrink-0",
                        i < stepIdx ? "text-secondary" : i === stepIdx ? "animate-pulse text-secondary" : "text-outline-variant"
                      )}>
                        {i < stepIdx ? "check_circle" : i === stepIdx ? "progress_activity" : "radio_button_unchecked"}
                      </span>
                      {step.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="xl:col-span-3">
            {!result && !isProcessing && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 rounded-3xl border-2 border-dashed border-outline-variant/20 bg-surface-container-lowest">
                <div className="w-20 h-20 rounded-3xl bg-surface-container-high flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-on-surface-variant text-4xl">description</span>
                </div>
                <p className="font-display font-semibold text-lg text-on-surface mb-2">No document processed yet</p>
                <p className="text-on-surface-variant text-sm max-w-xs">
                  Upload a medical image to extract medications, observations, FHIR data, and clinical insights.
                </p>
                {/* Mini pipeline preview */}
                <div className="flex items-center gap-2 mt-10 flex-wrap justify-center">
                  {pipelineSteps.map((s, i) => (
                    <div key={s.label} className="contents">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center">
                          <span className="material-symbols-outlined text-sm text-on-surface-variant">{s.icon}</span>
                        </div>
                        <p className="font-mono-code text-[9px] text-on-surface-variant uppercase tracking-widest">{s.label}</p>
                      </div>
                      {i < pipelineSteps.length - 1 && (
                        <span className="material-symbols-outlined text-outline-variant text-sm">chevron_right</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isProcessing && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest">
                <div className="relative mb-8">
                  <div className="w-20 h-20 rounded-full border-2 border-outline-variant/20 border-t-secondary animate-spin" style={{ animationDuration: "1.5s" }} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="material-symbols-outlined text-secondary text-2xl">psychology</span>
                  </div>
                </div>
                <p className="font-display font-bold text-xl text-on-surface mb-2">Analysing document...</p>
                <p className="text-on-surface-variant text-sm">{pipelineSteps[stepIdx]?.label}</p>
              </div>
            )}

            {result && (
              <div className="space-y-5">
                {/* Summary bar */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { icon: "medication", label: "Medications", value: result.normalizedData?.medications?.length ?? 0, color: "text-secondary" },
                    { icon: "visibility", label: "Observations", value: result.normalizedData?.observations?.length ?? 0, color: "text-[#7073ff]" },
                    { icon: "lightbulb", label: "Insights", value: result.insights?.length ?? 0, color: "text-amber-500" },
                    { icon: "warning", label: "High Risk", value: criticalCount, color: criticalCount > 0 ? "text-error" : "text-secondary" },
                  ].map((s) => (
                    <div key={s.label} className="card flex flex-col items-center p-4">
                      <span className={clsx("material-symbols-outlined text-2xl mb-2", s.color)}>{s.icon}</span>
                      <p className={clsx("font-display text-2xl font-bold", s.color)}>{s.value}</p>
                      <p className="font-mono-code text-[10px] text-on-surface-variant mt-0.5 uppercase tracking-widest">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-surface-container rounded-2xl border border-outline-variant/20">
                  {(["meds", "insights", "fhir", "raw"] as const).map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={clsx(
                        "flex-1 py-2 px-3 rounded-xl text-sm font-display font-medium transition-all",
                        activeTab === tab ? "bg-white text-on-surface shadow-glass" : "text-on-surface-variant hover:text-on-surface"
                      )}>
                      {tab === "meds" ? "Medications" : tab === "fhir" ? "FHIR R4" : tab === "raw" ? "Raw Text" : "Insights"}
                    </button>
                  ))}
                </div>

                {activeTab === "meds" && (
                  <div className="space-y-4">
                    {result.normalizedData?.medications?.length ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.normalizedData.medications.map((med: any, i: number) => <MedicationCard key={i} med={med} />)}
                      </div>
                    ) : <p className="text-on-surface-variant text-sm text-center py-8">No medications extracted.</p>}

                    {(result.normalizedData?.observations?.length ?? 0) > 0 && (
                      <div>
                        <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-3">Conditions / Observations</p>
                        <div className="space-y-2">
                          {result.normalizedData.observations.map((obs: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                              <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-[#7073ff]" />
                                <p className="font-display font-medium text-sm">{obs.type}</p>
                              </div>
                              <span className="font-mono-code text-[11px] text-secondary">{Math.round(obs.confidence * 100)}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "insights" && (
                  <div className="space-y-3">
                    {result.insights?.length
                      ? result.insights.map((ins: any, i: number) => <InsightCard key={i} insight={ins} />)
                      : <p className="text-on-surface-variant text-sm text-center py-8">No insights generated.</p>}
                  </div>
                )}

                {activeTab === "fhir" && <FHIRViewer data={result.fhirData} />}

                {activeTab === "raw" && (
                  <div className="card p-6">
                    <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-4">OCR Extracted Text</p>
                    <pre className="font-mono-code text-sm leading-relaxed whitespace-pre-wrap break-words max-h-96 overflow-y-auto text-on-surface">
                      {result.rawText || "No text extracted."}
                    </pre>
                  </div>
                )}

                {result.sessionId && (
                  <Link href={`/sessions/${result.sessionId}`}
                    className="flex items-center justify-between p-5 rounded-2xl border border-outline-variant/30 bg-white hover:border-secondary/30 hover:bg-secondary/3 transition-all group">
                    <div>
                      <p className="font-display font-semibold text-sm">View full session record</p>
                      <p className="font-mono-code text-[11px] text-on-surface-variant mt-0.5">{result.sessionId}</p>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-secondary group-hover:translate-x-1 transition-all">chevron_right</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
