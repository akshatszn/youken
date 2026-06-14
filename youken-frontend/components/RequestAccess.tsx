"use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function RequestAccess() {
  const [form, setForm] = useState({ name: "", email: "", organization: "", role: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch(`${API}/api/access-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="py-20 bg-surface-container-low px-6 md:px-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <span className="font-mono-code text-[11px] text-secondary uppercase tracking-widest bg-secondary/8 px-3 py-1.5 rounded-full border border-secondary/15 inline-block mb-5">
            Early Access
          </span>
          <h2 className="font-display text-4xl font-semibold mb-4">Request Access</h2>
          <p className="text-on-surface-variant text-lg">
            We're onboarding select hospitals and pharmacy chains. Join the waitlist.
          </p>
        </div>

        {status === "done" ? (
          <div className="text-center p-10 rounded-3xl bg-secondary/8 border border-secondary/20">
            <span className="material-symbols-outlined text-secondary text-5xl mb-4 block">check_circle</span>
            <h3 className="font-display font-semibold text-xl mb-2">Request received</h3>
            <p className="text-on-surface-variant text-sm">We'll be in touch within 48 hours.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="card p-8 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">
                  Full Name *
                </label>
                <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="input-field" placeholder="Dr. Priya Sharma" />
              </div>
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">
                  Email *
                </label>
                <input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="input-field" placeholder="priya@hospital.in" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">
                  Organization
                </label>
                <input value={form.organization} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                  className="input-field" placeholder="Apollo Hospitals" />
              </div>
              <div>
                <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">
                  Role
                </label>
                <input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="input-field" placeholder="Pharmacy Head" />
              </div>
            </div>
            <div>
              <label className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest block mb-2">
                Message
              </label>
              <textarea rows={3} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                className="input-field resize-none" placeholder="Tell us about your use case..." />
            </div>
            {status === "error" && (
              <p className="text-error text-sm">Something went wrong. Please try again.</p>
            )}
            <button type="submit" disabled={status === "loading"}
              className="btn-primary w-full justify-center py-4 text-base">
              {status === "loading" ? "Submitting..." : "Request Access"}
              {status !== "loading" && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
