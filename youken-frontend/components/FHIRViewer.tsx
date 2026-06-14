"use client";
import { useState } from "react";
import clsx from "clsx";

export default function FHIRViewer({ data }: { data: any }) {
  const [expanded, setExpanded] = useState(false);
  const json = JSON.stringify(data, null, 2);
  const lines = json.split("\n");
  const preview = lines.slice(0, 20).join("\n");

  return (
    <div className="rounded-2xl border border-outline-variant/30 overflow-hidden">
      <div className="bg-primary-container px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-error/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-secondary/60" />
          </div>
          <span className="font-mono-code text-[11px] text-on-primary-container">fhir_bundle.json</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-secondary/20 text-secondary-fixed border-secondary/20">FHIR R4</span>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="font-mono-code text-[11px] text-on-primary-container hover:text-on-primary transition-colors"
          >
            {expanded ? "Collapse" : "Expand all"}
          </button>
        </div>
      </div>
      <div className="bg-[#0d1117] p-6 max-h-96 overflow-y-auto">
        <pre className="font-mono-code text-[13px] text-emerald-400 leading-relaxed whitespace-pre-wrap break-words">
          {expanded ? json : preview}
          {!expanded && lines.length > 20 && (
            <span className="text-on-surface-variant opacity-40">{"\n"}... {lines.length - 20} more lines</span>
          )}
        </pre>
      </div>
    </div>
  );
}
