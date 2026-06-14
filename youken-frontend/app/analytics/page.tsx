"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAnalytics } from "@/lib/api";
import clsx from "clsx";

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try { const d = await getAnalytics(); setData(d); } catch (e: any) { setError(e.message); }
      setLoading(false);
    };
    load();
  }, []);

  const stats = data ? [
    { label: "Total Sessions", value: data.totalSessions ?? 0, icon: "description", color: "text-secondary" },
    { label: "Total Medications", value: data.totalMedications ?? 0, icon: "medication", color: "text-[#7073ff]" },
    { label: "Interactions Detected", value: data.totalInteractions ?? 0, icon: "warning", color: "text-error" },
    { label: "Avg Processing Time", value: data.avgProcessingTime ? `${(data.avgProcessingTime/1000).toFixed(1)}s` : "—", icon: "timer", color: "text-amber-500" },
  ] : [];

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        <div className="mb-10">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">System Overview</span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface">Analytics</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><span className="material-symbols-outlined text-secondary text-4xl animate-spin">progress_activity</span></div>
        ) : error ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-error-container/30 border border-error/15">
            <span className="material-symbols-outlined text-error text-sm">error</span>
            <p className="text-error text-sm">{error}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map(s => (
                <div key={s.label} className="card p-6">
                  <span className={clsx("material-symbols-outlined text-2xl mb-3 block", s.color)}>{s.icon}</span>
                  <p className={clsx("font-display text-3xl font-bold mb-1", s.color)}>{s.value}</p>
                  <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Top medications */}
            {data?.topMedications?.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display font-semibold text-lg mb-5">Top Medications</h3>
                <div className="space-y-3">
                  {data.topMedications.slice(0, 10).map((med: any, i: number) => (
                    <div key={med.name} className="flex items-center gap-4">
                      <span className="font-mono-code text-[11px] text-on-surface-variant w-5 text-right">{i + 1}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-display font-medium text-sm">{med.name}</span>
                          <span className="font-mono-code text-[11px] text-secondary">{med.count}x</span>
                        </div>
                        <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                          <div className="h-full bg-secondary rounded-full transition-all" style={{ width: `${(med.count / data.topMedications[0].count) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Insight severity */}
            {data?.insightSeverity && (
              <div className="card p-6">
                <h3 className="font-display font-semibold text-lg mb-5">Insight Severity Distribution</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { key: "critical", label: "Critical", color: "text-error bg-error/8 border-error/15" },
                    { key: "high", label: "High", color: "text-error bg-error/5 border-error/10" },
                    { key: "medium", label: "Medium", color: "text-amber-600 bg-amber-50 border-amber-200/60" },
                    { key: "low", label: "Low", color: "text-secondary bg-secondary/8 border-secondary/15" },
                  ].map(s => (
                    <div key={s.key} className={clsx("p-4 rounded-2xl border text-center", s.color)}>
                      <p className="font-display text-2xl font-bold">{data.insightSeverity[s.key] ?? 0}</p>
                      <p className="font-mono-code text-[10px] uppercase tracking-widest mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
