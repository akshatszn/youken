import clsx from "clsx";

interface ClinicalInsight {
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  recommendation?: string;
  affectedDrugs?: string[];
}

const severityConfig = {
  critical: { bg: "bg-error/8 border-error/20", badge: "chip-error", icon: "emergency", dot: "bg-error" },
  high:     { bg: "bg-error/5 border-error/15", badge: "chip-error", icon: "warning", dot: "bg-error" },
  medium:   { bg: "bg-amber-50 border-amber-200/60", badge: "bg-amber-100 text-amber-700 border border-amber-200", icon: "info", dot: "bg-amber-500" },
  low:      { bg: "bg-secondary/5 border-secondary/15", badge: "chip-active", icon: "lightbulb", dot: "bg-secondary" },
};

export default function InsightCard({ insight, compact }: { insight: ClinicalInsight; compact?: boolean }) {
  const cfg = severityConfig[insight.severity] || severityConfig.low;

  return (
    <div className={clsx("rounded-xl border p-4 transition-all", cfg.bg, compact && "p-3")}>
      <div className="flex items-start gap-3">
        <div className={clsx("w-2 h-2 rounded-full mt-1.5 flex-shrink-0", cfg.dot)} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="font-display font-semibold text-sm text-on-surface">{insight.title}</h4>
            <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-mono-code uppercase tracking-widest", cfg.badge)}>
              {insight.severity}
            </span>
          </div>
          {!compact && (
            <>
              <p className="text-xs text-on-surface-variant leading-relaxed">{insight.description}</p>
              {insight.recommendation && (
                <p className="text-xs text-secondary mt-2 font-medium">→ {insight.recommendation}</p>
              )}
              {insight.affectedDrugs && insight.affectedDrugs.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {insight.affectedDrugs.map((d) => (
                    <span key={d} className="chip-neutral px-2 py-0.5 rounded-full text-[10px] font-mono-code">{d}</span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
