"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicationCard from "@/components/MedicationCard";
import InsightCard from "@/components/InsightCard";
import { reconcileSessions } from "@/lib/api";
import clsx from "clsx";

export default function ReconcilePage() {
  const [sessionIds, setSessionIds] = useState(["", ""]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addSession = () => setSessionIds((s) => [...s, ""]);
  const removeSession = (i: number) => setSessionIds((s) => s.filter((_, idx) => idx !== i));
  const updateSession = (i: number, v: string) => setSessionIds((s) => s.map((x, idx) => (idx === i ? v : x)));

  const submit = async () => {
    const ids = sessionIds.filter(Boolean);
    if (ids.length < 2) { setError("Enter at least 2 session IDs"); return; }
    setLoading(true); setError(""); setResult(null);
    try { const d = await reconcileSessions(ids); setResult(d); }
    catch (e: any) { setError(e.message); }
    setLoading(false);
  };

  const criticalCount = result?.interactions?.filter((i: any) => ["critical","high","contraindicated"].includes(i.severity)).length ?? 0;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        <div className="mb-10">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">
            Multi-Session Analysis
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface">
            Medication Reconciliation
          </h1>
          <p className="text-on-surface-variant text-lg mt-3 max-w-2xl">
            Merge medications from multiple sessions to detect cross-prescription interactions and build a unified medication profile.
          </p>
        </div>

        <div className="grid xl:grid-cols-5 gap-8">
          {/* Input panel */}
          <div className="xl:col-span-2 space-y-4">
            <div className="card p-6">
              <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-4">Session IDs</p>
              <div className="space-y-3">
                {sessionIds.map((id, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={id}
                      onChange={(e) => updateSession(i, e.target.value)}
                      placeholder={`Session ${i + 1} UUID`}
                      className="input-field font-mono-code text-sm flex-1"
                    />
                    {sessionIds.length > 2 && (
                      <button onClick={() => removeSession(i)}
                        className="px-3 rounded-xl border border-outline-variant/30 text-on-surface-variant hover:text-error hover:border-error/20 transition-colors">
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={addSession}
                className="mt-3 w-full py-2.5 rounded-xl border border-dashed border-outline-variant/40 text-on-surface-variant hover:border-secondary/30 hover:text-secondary transition-all text-sm font-display font-medium flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">add</span> Add Session
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-error-container/30 border border-error/15">
                <span className="material-symbols-outlined text-error text-sm mt-0.5">error</span>
                <p className="text-error text-sm">{error}</p>
              </div>
            )}

            <button onClick={submit} disabled={loading || sessionIds.filter(Boolean).length < 2}
              className={clsx(
                "w-full py-4 rounded-2xl font-display font-semibold text-base transition-all flex items-center justify-center gap-2",
                loading || sessionIds.filter(Boolean).length < 2
                  ? "bg-surface-container text-on-surface-variant cursor-not-allowed"
                  : "btn-secondary shadow-teal-glow"
              )}>
              {loading
                ? <><span className="material-symbols-outlined animate-spin text-xl">progress_activity</span> Reconciling...</>
                : <><span className="material-symbols-outlined text-xl">merge</span> Reconcile Medications</>
              }
            </button>

            {result && (
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Medications", value: result.mergedMedications?.length ?? 0, color: "text-secondary" },
                  { label: "Interactions", value: result.interactions?.length ?? 0, color: "text-[#7073ff]" },
                  { label: "High Risk", value: criticalCount, color: criticalCount > 0 ? "text-error" : "text-secondary" },
                ].map(s => (
                  <div key={s.label} className="card p-4 text-center">
                    <p className={clsx("font-display text-2xl font-bold", s.color)}>{s.value}</p>
                    <p className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Results */}
          <div className="xl:col-span-3">
            {!result && !loading && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 rounded-3xl border-2 border-dashed border-outline-variant/20 bg-surface-container-lowest">
                <div className="w-20 h-20 rounded-3xl bg-surface-container-high flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-on-surface-variant text-4xl">merge</span>
                </div>
                <p className="font-display font-semibold text-lg text-on-surface mb-2">No reconciliation yet</p>
                <p className="text-on-surface-variant text-sm max-w-xs">Enter 2 or more session IDs to merge their medications and detect cross-prescription interactions.</p>
              </div>
            )}
            {loading && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest">
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-full border-2 border-outline-variant/20 border-t-secondary animate-spin" style={{ animationDuration: "1.5s" }} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="material-symbols-outlined text-secondary text-2xl">merge</span>
                  </div>
                </div>
                <p className="font-display font-bold text-xl text-on-surface mb-2">Reconciling sessions...</p>
              </div>
            )}
            {result && (
              <div className="space-y-6">
                {/* Interactions */}
                {result.interactions?.length > 0 && (
                  <div className="card p-6">
                    <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                      <span className="material-symbols-outlined text-error text-xl">warning</span>
                      Drug Interactions ({result.interactions.length})
                    </h3>
                    <div className="space-y-3">
                      {result.interactions.map((int: any, i: number) => (
                        <div key={i} className={clsx(
                          "p-4 rounded-2xl border",
                          ["contraindicated","high"].includes(int.severity)
                            ? "bg-error/5 border-error/20"
                            : int.severity === "medium"
                            ? "bg-amber-50 border-amber-200/60"
                            : "bg-secondary/5 border-secondary/15"
                        )}>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <p className="font-display font-semibold text-sm">{int.drug1} + {int.drug2}</p>
                            <span className={clsx(
                              "px-2 py-0.5 rounded-full text-[10px] font-mono-code uppercase tracking-widest flex-shrink-0",
                              ["contraindicated","high"].includes(int.severity) ? "chip-error" : "chip-active"
                            )}>{int.severity}</span>
                          </div>
                          <p className="text-sm text-on-surface-variant">{int.effect}</p>
                          {int.management && <p className="text-xs text-secondary mt-2 font-medium">→ {int.management}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Merged medications */}
                {result.mergedMedications?.length > 0 && (
                  <div>
                    <h3 className="font-display font-semibold text-lg mb-4">Merged Medication Profile</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {result.mergedMedications.map((med: any, i: number) => <MedicationCard key={i} med={med} />)}
                    </div>
                  </div>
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
