"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicationCard from "@/components/MedicationCard";
import InsightCard from "@/components/InsightCard";
import FHIRViewer from "@/components/FHIRViewer";
import { getSession, getExportUrl, formatDate } from "@/lib/api";
import type { Session } from "@/lib/api";
import clsx from "clsx";

type Tab = "meds" | "insights" | "fhir" | "raw";

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("meds");

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try { const d = await getSession(id); setSession(d.session); }
      catch (e: any) { setError(e.message); }
      setLoading(false);
    };
    load();
  }, [id]);

  const medCount = session?.normalized_data?.medications?.length ?? 0;
  const obsCount = session?.normalized_data?.observations?.length ?? 0;
  const insightCount = session?.insights?.length ?? 0;
  const critCount = session?.insights?.filter((i: any) => ["critical","high"].includes(i.severity)).length ?? 0;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        {/* Back */}
        <Link href="/sessions" className="inline-flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-secondary transition-colors mb-8 font-display font-medium">
          <span className="material-symbols-outlined text-sm">arrow_back</span> All Sessions
        </Link>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="material-symbols-outlined text-secondary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-error-container/30 border border-error/15">
            <span className="material-symbols-outlined text-error text-sm">error</span>
            <p className="text-error text-sm">{error}</p>
          </div>
        ) : session && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
              <div>
                <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-3">
                  Session Record
                </span>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-on-surface">
                  {session.file_name || `Session ${id?.slice(0, 8)}`}
                </h1>
                <div className="flex items-center gap-4 mt-2">
                  <span className="font-mono-code text-[11px] text-on-surface-variant">{id}</span>
                  <span className="font-mono-code text-[11px] text-on-surface-variant">{formatDate(session.created_at)}</span>
                  {session.processing_time_ms && (
                    <span className="font-mono-code text-[11px] text-secondary">{(session.processing_time_ms / 1000).toFixed(1)}s</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <a href={getExportUrl(id!, "fhir")} download
                  className="btn-ghost text-sm py-2.5 px-4 gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">download</span> FHIR
                </a>
                <a href={getExportUrl(id!, "text")} download
                  className="btn-secondary text-sm py-2.5 px-4 gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">download</span> Export
                </a>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: "medication", label: "Medications", value: medCount, color: "text-secondary" },
                { icon: "visibility", label: "Observations", value: obsCount, color: "text-[#7073ff]" },
                { icon: "lightbulb", label: "Insights", value: insightCount, color: "text-amber-500" },
                { icon: "warning", label: "High Risk", value: critCount, color: critCount > 0 ? "text-error" : "text-secondary" },
              ].map(s => (
                <div key={s.label} className="card p-5 flex items-center gap-4">
                  <span className={clsx("material-symbols-outlined text-2xl", s.color)}>{s.icon}</span>
                  <div>
                    <p className={clsx("font-display text-2xl font-bold", s.color)}>{s.value}</p>
                    <p className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-surface-container rounded-2xl border border-outline-variant/20 mb-6">
              {(["meds","insights","fhir","raw"] as Tab[]).map(tab => (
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
              <div className="space-y-5">
                {medCount > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {session.normalized_data.medications.map((med: any, i: number) => <MedicationCard key={i} med={med} />)}
                  </div>
                ) : <p className="text-on-surface-variant text-sm text-center py-8">No medications extracted.</p>}
                {obsCount > 0 && (
                  <div>
                    <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-3">Conditions / Observations</p>
                    <div className="space-y-2">
                      {session.normalized_data.observations.map((obs: any, i: number) => (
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
                {insightCount > 0
                  ? session.insights.map((ins: any, i: number) => <InsightCard key={i} insight={ins} />)
                  : <p className="text-on-surface-variant text-sm text-center py-8">No insights generated.</p>}
              </div>
            )}

            {activeTab === "fhir" && <FHIRViewer data={session.fhir_data} />}

            {activeTab === "raw" && (
              <div className="card p-6">
                <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-4">OCR Extracted Text</p>
                <pre className="font-mono-code text-sm leading-relaxed whitespace-pre-wrap break-words max-h-96 overflow-y-auto text-on-surface">
                  {session.raw_text || "No text extracted."}
                </pre>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
