"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RequestAccess from "@/components/RequestAccess";
import clsx from "clsx";

const stats = [
  { value: "125k+", label: "ANNUAL DEATHS", desc: "Medication errors from lack of reconciled clinical history in India." },
  { value: "68%", label: "MULTIPLE DOCTORS", desc: "Of chronic patients visit 3+ doctors with zero data continuity." },
  { value: "90%+", label: "PAPER RECORDS", desc: "Clinical data locked in handwritten prescriptions, invisible to AI." },
];

const pipelineSteps = [
  { icon: "scan", label: "OCR", sub: "Visual Extraction", active: false },
  { icon: "menu_book", label: "Dictionary", sub: "Medical Mapping", active: false },
  { icon: "psychology", label: "AI Parsing", sub: "Entity Normalization", active: true },
  { icon: "conversion_path", label: "FHIR R4", sub: "Standardization", active: false },
  { icon: "history", label: "Timeline", sub: "Record Generation", active: false },
];

const archLayers = [
  { num: "01", label: "Ingestion & Vision", sub: "HTTP/2 • gRPC", desc: "Medical-grade OCR fine-tuned for Indian handwriting and multilingual pharmaceutical nomenclature." },
  { num: "02", label: "Intelligence Core", sub: "Groq · Llama 3.3 70B", desc: "Clinical AI parsing with 60,000+ term medical dictionary — generic/brand name normalization, entity extraction." },
  { num: "03", label: "Standardization (FHIR)", sub: "HL7 FHIR R4", desc: "Automatic generation of MedicationRequest, Observation, and DiagnosticReport resources, ABDM-compatible." },
];

export default function LandingPage() {
  const sectionsRef = useRef<NodeListOf<Element> | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".fade-section").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-surface text-on-surface overflow-x-hidden">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative pt-36 pb-20 px-6 md:px-12 max-w-[1440px] mx-auto overflow-hidden">
        {/* Background ambient */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#7073ff]/5 blur-[100px] rounded-full pointer-events-none" />

        <div className="grid lg:grid-cols-2 gap-16 items-center relative z-10">
          {/* Left */}
          <div className="max-w-2xl">
            <span className="font-mono-code text-[11px] text-secondary bg-secondary/8 px-3 py-1.5 rounded-full mb-6 inline-block uppercase tracking-widest border border-secondary/15">
              Intelligence Layer v1.0
            </span>
            <h1 className="font-display text-5xl md:text-[64px] font-bold leading-[1.1] tracking-tight gradient-text mb-8">
              Transform Paper Prescriptions Into Clinical Intelligence.
            </h1>
            <p className="text-body-lg text-on-surface-variant mb-10 leading-relaxed">
              AI-powered normalization, medication reconciliation, drug interaction detection, and patient-controlled sharing — built for Indian healthcare.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#request-access" className="btn-primary">
                Request Access
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </a>
              <Link href="/dashboard" className="btn-ghost">
                Watch Technical Demo
              </Link>
            </div>
          </div>

          {/* Right — animated floating cards */}
          <div className="relative h-[520px] hidden lg:block">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 580 520" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path className="pathway-svg" d="M80 140 C 180 140, 200 270, 300 270" stroke="url(#g1)" strokeWidth="1.5" strokeLinecap="round" />
              <path className="pathway-svg" d="M300 270 C 400 270, 420 420, 500 420" stroke="url(#g2)" strokeWidth="1.5" strokeLinecap="round" style={{ animationDelay: "1.2s" }} />
              <path className="pathway-svg" d="M300 270 C 400 270, 420 130, 500 130" stroke="url(#g3)" strokeWidth="1.5" strokeLinecap="round" style={{ animationDelay: "2.4s" }} />
              <defs>
                <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#006a61" />
                  <stop offset="100%" stopColor="#7073ff" />
                </linearGradient>
                <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7073ff" />
                  <stop offset="100%" stopColor="#006a61" />
                </linearGradient>
                <linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7073ff" />
                  <stop offset="100%" stopColor="#ba1a1a" />
                </linearGradient>
              </defs>
            </svg>

            {/* Card 1 — input */}
            <div className="absolute top-[8%] left-[2%] floating glass-panel p-5 rounded-2xl shadow-glass-lg w-52 ai-glow">
              <div className="flex justify-between items-start mb-4">
                <span className="material-symbols-outlined text-primary text-3xl">description</span>
                <span className="font-mono-code text-[9px] text-on-surface-variant uppercase tracking-widest">INPUT</span>
              </div>
              <p className="font-mono-code text-[10px] text-on-surface-variant leading-relaxed">Rx: Metformin 500mg BD<br />Atorvastatin 20mg OD...</p>
              <div className="mt-3 h-1 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-2/3 rounded-full" />
              </div>
            </div>

            {/* Card 2 — AI processing */}
            <div className="absolute top-[38%] left-[35%] floating glass-panel p-6 rounded-2xl shadow-glass-lg w-64 ai-glow" style={{ animationDelay: "-2s" }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-on-primary text-sm">psychology</span>
                </div>
                <div>
                  <h4 className="font-display font-semibold text-sm text-on-surface">YOUKEN AI</h4>
                  <p className="font-mono-code text-[10px] text-secondary uppercase tracking-widest">Normalizing...</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 bg-secondary/20 rounded-full w-full" />
                <div className="h-1.5 bg-secondary/20 rounded-full w-5/6" />
                <div className="h-1.5 bg-[#7073ff]/20 rounded-full w-4/6" />
              </div>
            </div>

            {/* Card 3 — FHIR output */}
            <div className="absolute top-[8%] right-[2%] floating glass-panel p-4 rounded-2xl shadow-glass w-48 border-l-4 border-secondary" style={{ animationDelay: "-4s" }}>
              <span className="font-mono-code text-[9px] text-secondary uppercase tracking-widest">FHIR R4 RECORD</span>
              <h4 className="font-mono-code text-xs mt-2 text-on-surface">MedicationRequest</h4>
              <p className="text-[10px] text-on-surface-variant mt-1 opacity-60">ID: YOU-492-XZ</p>
              <div className="mt-2 chip-active px-2 py-0.5 rounded-full text-[9px] font-mono-code inline-block uppercase tracking-widest">Verified</div>
            </div>

            {/* Card 4 — interaction alert */}
            <div className="absolute bottom-[10%] right-[2%] floating glass-panel p-4 rounded-2xl shadow-glass w-48 border-l-4 border-error risk-pulse" style={{ animationDelay: "-1s" }}>
              <span className="font-mono-code text-[9px] text-error uppercase tracking-widest">Interaction Detected</span>
              <h4 className="font-display font-semibold text-xs mt-2 text-on-surface">High Severity</h4>
              <div className="mt-2 flex gap-1 items-center">
                <div className="w-2 h-2 rounded-full bg-error animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-error/20 rounded-full" />
                <p className="text-[9px] text-error/70 ml-1">CYP3A4 conflict</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROBLEM STATS ── */}
      <section className="bg-primary-container py-20 text-on-primary overflow-hidden relative">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <svg width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10 fade-section">
          <div className="max-w-3xl mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-semibold mb-5">Healthcare should remember.</h2>
            <p className="text-on-primary-container text-lg leading-relaxed">
              Modern medicine is hyper-specialized, but clinical history is fragmented across sheets of paper, WhatsApp messages, and fading memories.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {stats.map((s) => (
              <div key={s.label} className="border-t border-white/15 pt-8">
                <div className="font-display text-6xl font-black mb-2">{s.value}</div>
                <p className="font-mono-code text-[11px] text-secondary-fixed uppercase tracking-widest mb-4">{s.label}</p>
                <p className="text-on-primary-container text-sm leading-relaxed opacity-80">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PIPELINE ── */}
      <section id="platform" className="py-20 px-6 md:px-12 max-w-[1440px] mx-auto fade-section">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-4">The Intelligent Pipeline</h2>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            From messy handwritten notes to structured longitudinal records in seconds.
          </p>
        </div>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 relative">
          {/* Connector line */}
          <div className="absolute top-1/2 left-0 w-full h-px bg-outline-variant/30 hidden lg:block -z-10" />
          {pipelineSteps.map((step, i) => (
            <div key={step.label} className="contents">
              <div
                className={clsx(
                  "pipeline-card bg-white p-6 rounded-2xl border flex flex-col items-center text-center w-full lg:w-44 shadow-glass",
                  step.active
                    ? "border-secondary/30 ring-2 ring-secondary/10 shadow-teal-glow"
                    : "border-outline-variant/40"
                )}
              >
                <div
                  className={clsx(
                    "pipeline-icon w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors",
                    step.active ? "bg-secondary text-on-secondary" : "bg-surface-container-high text-on-surface"
                  )}
                >
                  <span className="material-symbols-outlined text-xl">{step.icon}</span>
                </div>
                <h4 className={clsx("font-display font-semibold text-sm mb-1", step.active && "text-secondary")}>
                  {step.label}
                </h4>
                <p className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest">{step.sub}</p>
              </div>
              {i < pipelineSteps.length - 1 && (
                <span className="material-symbols-outlined text-outline-variant hidden lg:block text-xl flex-shrink-0">chevron_right</span>
              )}
            </div>
          ))}
        </div>
        {/* Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
          {[
            { value: "< 8s", label: "End-to-end processing" },
            { value: "60+", label: "Drug interaction pairs" },
            { value: "FHIR R4", label: "Compliance standard" },
            { value: "ABDM", label: "Compatible architecture" },
          ].map((m) => (
            <div key={m.label} className="text-center p-6 rounded-2xl bg-surface-container-low border border-outline-variant/20">
              <p className="font-display text-3xl font-bold text-secondary mb-1">{m.value}</p>
              <p className="font-mono-code text-[10px] text-on-surface-variant uppercase tracking-widest">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRECISION INTERFACES ── */}
      <section className="py-20 bg-surface-container-low px-6 md:px-12 overflow-hidden">
        <div className="max-w-[1440px] mx-auto fade-section">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-semibold mb-4">Precision Interfaces</h2>
            <p className="text-on-surface-variant text-lg">Designed for clinical speed. Built for patient clarity.</p>
          </div>
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Dashboard mockup */}
            <div className="lg:col-span-7 bg-white rounded-3xl shadow-glass-lg border border-outline-variant/20 p-8 glass-panel ai-glow">
              <div className="flex justify-between items-center mb-8 pb-5 border-b border-surface-variant">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center font-display font-bold text-sm">SM</div>
                  <div>
                    <h3 className="font-display font-semibold text-base">Sanjay Mehta</h3>
                    <p className="font-mono-code text-[11px] text-on-surface-variant">UHID: 8829-10-AI</p>
                  </div>
                </div>
                <span className="chip-active px-3 py-1 rounded-full text-[10px] font-mono-code uppercase tracking-widest">ABDM Verified</span>
              </div>
              <div className="space-y-6">
                <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest">Medication Timeline</p>
                <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-variant">
                  <div className="relative">
                    <div className="absolute left-[-21px] top-1 w-3 h-3 rounded-full bg-secondary ring-4 ring-white" />
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-display font-semibold text-sm">Metformin 500mg</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">Started Oct 2023 · Dr. Rao</p>
                      </div>
                      <span className="font-mono-code text-[10px] text-secondary uppercase tracking-widest">Active</span>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute left-[-21px] top-1 w-3 h-3 rounded-full bg-error ring-4 ring-white" />
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-display font-semibold text-sm">Atorvastatin 20mg</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">Added Dec 2023 · Dr. Iyer</p>
                      </div>
                      <span className="chip-error px-2 py-0.5 rounded-full text-[10px] font-mono-code uppercase tracking-widest">Contraindicated</span>
                    </div>
                    <div className="mt-3 p-3 bg-error-container/30 rounded-xl text-[11px] text-error flex gap-2 items-start border border-error/10">
                      <span className="material-symbols-outlined text-sm flex-shrink-0 mt-0.5">warning</span>
                      Potential interaction with CYP3A4 inhibitors. Verify dose with prescriber.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right cards */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white p-8 rounded-3xl border border-outline-variant/30 shadow-glass-lg ai-glow">
                <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest mb-6">Intelligence Dashboard</p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-outline-variant/20">
                    <span className="text-sm font-medium text-on-surface">Clinical Confidence</span>
                    <span className="font-mono-code text-secondary font-medium">98.4%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 bg-error-container/15 rounded-xl border border-error/10">
                      <p className="font-mono-code text-[10px] text-error mb-2 uppercase tracking-widest">Risk Score</p>
                      <p className="font-display text-2xl font-bold text-error">High</p>
                    </div>
                    <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
                      <p className="font-mono-code text-[10px] text-secondary mb-2 uppercase tracking-widest">Stability</p>
                      <p className="font-display text-2xl font-bold text-secondary">92%</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-primary-container p-8 rounded-3xl text-on-primary shadow-glass-lg">
                <p className="font-mono-code text-[11px] text-on-primary-container uppercase tracking-widest mb-5">System Status</p>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-2 h-2 rounded-full bg-secondary-fixed animate-pulse" />
                  <p className="font-mono-code text-sm">AI Engine: Operational</p>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 bg-white/10 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-secondary-fixed w-3/4 rounded-full" />
                  </div>
                  <p className="font-mono-code text-[10px] text-on-primary-container">Processing 1,240 Rx/min</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PATIENT-CONTROLLED SHARING ── */}
      <section id="compliance" className="py-20 px-6 md:px-12 max-w-[1440px] mx-auto text-center fade-section">
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-5">Patient-Controlled Sharing</h2>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            The patient owns the data. We provide the infrastructure to share it safely with doctors, pharmacies, and insurers.
          </p>
        </div>
        <div className="bg-white border border-outline-variant/30 rounded-[40px] p-12 shadow-glass-lg overflow-hidden">
          <div className="grid md:grid-cols-3 gap-12 items-center relative z-10">
            {[
              { icon: "person", label: "Patient Profile", sub: "Verified via ABHA" },
              { icon: "verified_user", label: "Consent Layer", sub: "Explicit Approval Required", highlight: true },
              { icon: "stethoscope", label: "Provider Access", sub: "Time-limited Decryption" },
            ].map((item, i) => (
              <div key={item.label} className="flex flex-col items-center">
                <div className={clsx(
                  "w-24 h-24 rounded-3xl flex items-center justify-center mb-6",
                  item.highlight ? "border-2 border-dashed border-secondary/40 bg-secondary/5" : "bg-surface-container"
                )}>
                  <span className={clsx("material-symbols-outlined text-4xl", item.highlight ? "text-secondary" : "text-primary")}>{item.icon}</span>
                </div>
                <h4 className={clsx("font-display font-semibold text-lg mb-1", item.highlight && "text-secondary")}>{item.label}</h4>
                <p className="font-mono-code text-[11px] text-on-surface-variant uppercase tracking-widest">{item.sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-8 border-t border-surface-variant pt-10">
            {[
              { icon: "shield_lock", label: "ABDM Compatible" },
              { icon: "gavel", label: "DPDP Act Ready" },
              { icon: "vpn_lock", label: "End-to-End Encrypted" },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-xl">{b.icon}</span>
                <span className="font-display font-semibold text-sm">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECHNICAL ARCHITECTURE ── */}
      <section id="architecture" className="py-20 bg-primary-container text-on-primary fade-section">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-16 text-center">Technical Architecture</h2>
          <div className="flex flex-col gap-4 max-w-4xl mx-auto">
            {archLayers.map((layer) => (
              <div key={layer.num} className="border border-white/10 rounded-2xl p-6 bg-white/5 hover:bg-white/10 transition-all group">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <span className="font-mono-code text-[11px] text-secondary-fixed uppercase tracking-widest">Layer {layer.num}</span>
                    <h3 className="font-display font-semibold text-lg">{layer.label}</h3>
                  </div>
                  <span className="font-mono-code text-[11px] text-on-primary-container opacity-50">{layer.sub}</span>
                </div>
                <p className="mt-4 text-on-primary-container text-sm leading-relaxed">{layer.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FUTURE VISION ── */}
      <section className="py-20 px-6 md:px-12 max-w-[1440px] mx-auto overflow-hidden fade-section">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="font-display text-4xl md:text-5xl font-semibold mb-8">
              The Intelligence Layer For Healthcare.
            </h2>
            <p className="text-on-surface-variant text-lg leading-relaxed mb-12">
              We aren't just digitizing paper. We are building the connective tissue for a national healthcare system where data saves lives, not slows them down.
            </p>
            <div className="space-y-8">
              {[
                { icon: "trending_up", title: "National Scaling", desc: "Architecture designed to handle 1 billion+ medical transactions per year." },
                { icon: "insights", title: "Predictive Wellness", desc: "Moving from reactive treatment to AI-driven longitudinal disease tracking." },
              ].map((item) => (
                <div key={item.title} className="flex gap-5">
                  <div className="w-12 h-12 shrink-0 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-lg mb-1">{item.title}</h4>
                    <p className="text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Orbital viz */}
          <div className="relative flex items-center justify-center">
            <div className="w-80 h-80 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-container rounded-[80px] shadow-glass-lg" />
              <div className="absolute inset-0 flex items-center justify-center p-10">
                <div className="w-full h-full border border-white/20 rounded-full flex items-center justify-center relative animate-spin-slow">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-secondary rounded-full shadow-[0_0_20px_#006a61]" />
                  <div className="w-3/5 h-3/5 border border-white/20 rounded-full flex items-center justify-center animate-spin-slow-reverse">
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-white/80 rounded-full" />
                    <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-xl">hub</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="bg-primary text-on-primary py-24 px-6 md:px-12 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="max-w-4xl mx-auto relative z-10">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-8">
            Every Prescription Has A Story.<br />
            YOUKEN Makes It Understandable.
          </h2>
          <div className="flex flex-wrap justify-center gap-5 mb-14">
            <a href="#request-access" className="bg-on-primary text-primary px-10 py-5 rounded-2xl font-display font-semibold text-lg hover:bg-secondary-fixed transition-colors">
              Start Integration
            </a>
            <Link href="/dashboard" className="border border-white/30 px-10 py-5 rounded-2xl font-display font-semibold text-lg hover:bg-white/10 transition-colors">
              Speak to an Architect
            </Link>
          </div>
          <p className="font-mono-code text-[11px] text-on-primary-container uppercase tracking-widest opacity-50">
            India's First Clinical Intelligence Protocol
          </p>
        </div>
      </section>

      <div id="request-access">
        <RequestAccess />
      </div>
      <Footer />
    </div>
  );
}
