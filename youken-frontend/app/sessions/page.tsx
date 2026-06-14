"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSessions, formatDate } from "@/lib/api";
import type { Session } from "@/lib/api";
import clsx from "clsx";

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError("");
      try { const d = await getSessions(); setSessions(d.sessions || []); } catch (e: any) { setError(e.message); }
      setLoading(false);
    };
    load();
  }, []);

  const filtered = sessions.filter(s =>
    (s.file_name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 md:px-12 pt-28 pb-20">
        <div className="mb-8">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-4">History</span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface">Sessions</h1>
        </div>
        <div className="relative mb-6">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by filename…" className="input-field pl-11" />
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
              <span className="material-symbols-outlined text-on-surface-variant text-4xl">description</span>
            </div>
            <p className="font-display font-semibold text-lg text-on-surface mb-2">{search ? "No sessions match" : "No sessions yet"}</p>
            {!search && <Link href="/dashboard" className="mt-4 btn-secondary inline-flex gap-2"><span className="material-symbols-outlined text-[18px]">upload_file</span>Upload First Document</Link>}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(session => {
              const medCount = session.normalized_data?.medications?.length || 0;
              const critCount = (session.insights || []).filter((i: any) => ["critical","high"].includes(i.severity)).length;
              return (
                <Link key={session.id} href={`/sessions/${session.id}`}
                  className="card flex items-center justify-between p-5 hover:border-secondary/30 hover:shadow-glass-lg transition-all group">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-on-surface-variant text-[18px]">description</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-on-surface truncate">{session.file_name || `Session ${session.id.slice(0,8)}`}</p>
                      <p className="font-mono-code text-[11px] text-on-surface-variant mt-0.5">{formatDate(session.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    {medCount > 0 && <span className="chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code">{medCount} med{medCount !== 1 ? "s" : ""}</span>}
                    {critCount > 0 && <span className="chip-error px-2 py-0.5 rounded-full text-[10px] font-mono-code">{critCount} alert{critCount !== 1 ? "s" : ""}</span>}
                    <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary group-hover:translate-x-0.5 transition-all text-sm">chevron_right</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
