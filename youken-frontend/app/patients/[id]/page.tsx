"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InsightCard from "@/components/InsightCard";
import { getPatient, updatePatient, formatDate, getExportUrl } from "@/lib/api";
import type { Patient } from "@/lib/api";
import clsx from "clsx";

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Patient>>({});

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const d = await getPatient(id);
        setPatient(d.patient);
        setForm(d.patient);
      } catch (e: any) { setError(e.message); }
      setLoading(false);
    };
    load();
  }, [id]);

  const save = async () => {
    if (!patient) return;
    setSaving(true);
    try {
      const d = await updatePatient(patient.id, form);
      setPatient(d.patient);
      setEditing(false);
    } catch (e: any) { alert(e.message); }
    setSaving(false);
  };

  const sessions = (patient as any)?.sessions || [];
  const allMeds = sessions.flatMap((s: any) => s.normalized_data?.medications || []);
  const allInsights = sessions.flatMap((s: any) => s.insights || []);
  const critCount = allInsights.filter((i: any) => ["critical","high"].includes(i.severity)).length;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        <Link href="/patients" className="inline-flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-secondary transition-colors mb-8 font-display font-medium">
          <span className="material-symbols-outlined text-sm">arrow_back</span> All Patients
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
        ) : patient && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-3xl bg-surface-container-high flex items-center justify-center font-display font-bold text-2xl flex-shrink-0">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  {editing ? (
                    <input value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="input-field font-display font-bold text-2xl mb-1" />
                  ) : (
                    <h1 className="font-display text-3xl md:text-4xl font-bold text-on-surface">{patient.name}</h1>
                  )}
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {patient.mrn && <span className="font-mono-code text-[11px] text-on-surface-variant">MRN: {patient.mrn}</span>}
                    {patient.gender && <span className="font-mono-code text-[11px] text-on-surface-variant">{patient.gender}</span>}
                    {patient.dob && <span className="font-mono-code text-[11px] text-on-surface-variant">{patient.dob}</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {editing ? (
                  <>
                    <button onClick={() => setEditing(false)} className="btn-ghost text-sm py-2.5 px-4">Cancel</button>
                    <button onClick={save} disabled={saving} className="btn-secondary text-sm py-2.5 px-4 gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      {saving ? "Saving..." : "Save"}
                    </button>
                  </>
                ) : (
                  <button onClick={() => setEditing(true)} className="btn-ghost text-sm py-2.5 px-4 gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">edit</span> Edit
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: "description", label: "Sessions", value: sessions.length, color: "text-secondary" },
                { icon: "medication", label: "Medications", value: allMeds.length, color: "text-[#7073ff]" },
                { icon: "lightbulb", label: "Total Insights", value: allInsights.length, color: "text-amber-500" },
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

            <div className="grid xl:grid-cols-3 gap-8">
              {/* Patient info */}
              <div className="space-y-4">
                <div className="card p-6">
                  <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-4">Patient Information</p>
                  {editing ? (
                    <div className="space-y-3">
                      {[
                        { label: "Phone", key: "phone", type: "tel" },
                        { label: "Email", key: "email", type: "email" },
                        { label: "MRN", key: "mrn", type: "text" },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">{f.label}</label>
                          <input type={f.type} value={(form as any)[f.key] || ""}
                            onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                            className="input-field text-sm" />
                        </div>
                      ))}
                      <div>
                        <label className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">Notes</label>
                        <textarea rows={3} value={form.notes || ""}
                          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                          className="input-field text-sm resize-none" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[
                        { icon: "phone", label: "Phone", value: patient.phone },
                        { icon: "email", label: "Email", value: patient.email },
                        { icon: "calendar_today", label: "Date of Birth", value: patient.dob },
                        { icon: "badge", label: "MRN", value: patient.mrn },
                      ].filter(f => f.value).map(f => (
                        <div key={f.label} className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-on-surface-variant text-[16px]">{f.icon}</span>
                          <div>
                            <p className="font-mono-code text-[10px] text-on-surface-variant">{f.label}</p>
                            <p className="font-display font-medium text-sm text-on-surface">{f.value}</p>
                          </div>
                        </div>
                      ))}
                      {patient.notes && (
                        <div className="mt-3 pt-3 border-t border-surface-variant">
                          <p className="font-mono-code text-[10px] text-on-surface-variant mb-1">Notes</p>
                          <p className="text-sm text-on-surface-variant">{patient.notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Critical insights */}
                {critCount > 0 && (
                  <div className="card p-5 border-error/20">
                    <p className="font-mono-code text-[11px] text-error uppercase tracking-widest mb-3">Active Alerts</p>
                    <div className="space-y-2">
                      {allInsights.filter((i: any) => ["critical","high"].includes(i.severity)).slice(0, 3).map((ins: any, i: number) => (
                        <InsightCard key={i} insight={ins} compact />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sessions timeline */}
              <div className="xl:col-span-2">
                <h3 className="font-display font-semibold text-lg mb-4">Session Timeline</h3>
                {sessions.length === 0 ? (
                  <div className="text-center py-12 rounded-3xl border-2 border-dashed border-outline-variant/20">
                    <p className="text-on-surface-variant text-sm">No sessions yet</p>
                    <Link href="/dashboard" className="mt-3 btn-secondary inline-flex gap-1.5 text-sm py-2.5 px-4">
                      <span className="material-symbols-outlined text-[16px]">upload_file</span> Upload Document
                    </Link>
                  </div>
                ) : (
                  <div className="relative pl-8 space-y-6 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-variant">
                    {sessions.map((s: any) => {
                      const meds = s.normalized_data?.medications?.length || 0;
                      const high = (s.insights || []).filter((i: any) => ["critical","high"].includes(i.severity)).length;
                      return (
                        <div key={s.id} className="relative">
                          <div className="absolute left-[-21px] top-2 w-3 h-3 rounded-full bg-secondary ring-4 ring-white" />
                          <Link href={`/sessions/${s.id}`}
                            className="card p-5 hover:border-secondary/30 hover:shadow-glass-lg transition-all group block">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-display font-semibold text-sm truncate">{s.file_name || `Session ${s.id.slice(0,8)}`}</p>
                                <p className="font-mono-code text-[11px] text-on-surface-variant mt-0.5">{formatDate(s.created_at)}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {meds > 0 && <span className="chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code">{meds} med{meds !== 1 ? "s" : ""}</span>}
                                {high > 0 && <span className="chip-error px-2 py-0.5 rounded-full text-[10px] font-mono-code">{high} alert{high !== 1 ? "s" : ""}</span>}
                                <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary text-sm transition-colors">chevron_right</span>
                              </div>
                            </div>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
