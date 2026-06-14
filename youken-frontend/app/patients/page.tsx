"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getPatients, createPatient, formatDate } from "@/lib/api";
import type { Patient } from "@/lib/api";
import clsx from "clsx";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", dob: "", gender: "", mrn: "", phone: "", email: "", notes: "" });

  const load = async () => {
    setLoading(true); setError("");
    try { const d = await getPatients(); setPatients(d.patients || []); } catch (e: any) { setError(e.message); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setCreating(true);
    try { await createPatient(form); setForm({ name:"",dob:"",gender:"",mrn:"",phone:"",email:"",notes:"" }); setShowCreate(false); await load(); }
    catch (e: any) { alert(e.message); }
    setCreating(false);
  };

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.mrn && p.mrn.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">Patient Registry</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface">Patients</h1>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-secondary gap-2">
            <span className="material-symbols-outlined text-[18px]">person_add</span> New Patient
          </button>
        </div>

        <div className="relative mb-6">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or MRN…"
            className="input-field pl-11" />
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-error-container/30 border border-error/15 mb-6">
            <span className="material-symbols-outlined text-error text-sm">error</span>
            <p className="text-error text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="material-symbols-outlined text-secondary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-3xl bg-surface-container-high flex items-center justify-center mx-auto mb-5">
              <span className="material-symbols-outlined text-on-surface-variant text-4xl">group</span>
            </div>
            <p className="font-display font-semibold text-lg text-on-surface mb-2">{search ? "No patients match" : "No patients yet"}</p>
            {!search && <button onClick={() => setShowCreate(true)} className="mt-4 btn-secondary">Create First Patient</button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(patient => (
              <Link key={patient.id} href={`/patients/${patient.id}`}
                className="card p-5 hover:border-secondary/30 hover:shadow-glass-lg transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-surface-container-high flex items-center justify-center font-display font-bold text-sm flex-shrink-0">
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-display font-semibold text-sm text-on-surface">{patient.name}</p>
                      {patient.mrn && <p className="font-mono-code text-[10px] text-on-surface-variant">MRN: {patient.mrn}</p>}
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary group-hover:translate-x-0.5 transition-all text-sm">chevron_right</span>
                </div>
                <div className="space-y-1.5">
                  {patient.gender && <p className="font-mono-code text-[11px] text-on-surface-variant">{patient.gender}{patient.dob ? ` · ${patient.dob}` : ""}</p>}
                  {patient.phone && <p className="font-mono-code text-[11px] text-on-surface-variant">{patient.phone}</p>}
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-variant">
                  <span className="font-mono-code text-[10px] text-on-surface-variant">{formatDate(patient.created_at)}</span>
                  {(patient as any).sessionCount > 0 && (
                    <span className="chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code">
                      {(patient as any).sessionCount} session{(patient as any).sessionCount !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl shadow-glass-lg p-8 w-full max-w-md max-h-[90vh] overflow-y-auto border border-outline-variant/30">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-xl">New Patient</h3>
              <button onClick={() => setShowCreate(false)}>
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Full Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className="input-field" placeholder="e.g. Rahul Sharma" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Date of Birth</label>
                  <input type="date" value={form.dob} onChange={e => setForm(f => ({...f, dob: e.target.value}))} className="input-field" />
                </div>
                <div>
                  <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Gender</label>
                  <select value={form.gender} onChange={e => setForm(f => ({...f, gender: e.target.value}))} className="input-field">
                    <option value="">—</option><option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">MRN</label>
                <input value={form.mrn} onChange={e => setForm(f => ({...f, mrn: e.target.value}))} className="input-field" placeholder="Medical Record Number" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} className="input-field" placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Email</label>
                  <input type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} className="input-field" />
                </div>
              </div>
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">Notes</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} rows={2} className="input-field resize-none" placeholder="Allergies, chronic conditions…" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="flex-1 btn-ghost py-3 justify-center">Cancel</button>
              <button onClick={handleCreate} disabled={!form.name.trim() || creating}
                className={clsx("flex-1 py-3 rounded-2xl font-display font-semibold text-sm transition-all flex items-center justify-center gap-2",
                  !form.name.trim() || creating ? "bg-surface-container text-on-surface-variant cursor-not-allowed" : "btn-secondary")}>
                {creating ? "Creating..." : "Create Patient"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
