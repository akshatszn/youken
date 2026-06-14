import clsx from "clsx";

interface Medication {
  name: string;
  genericName?: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  duration?: string;
  confidence?: number;
  interactions?: { drug: string; severity: string; effect: string }[];
}

export default function MedicationCard({ med }: { med: Medication }) {
  const hasInteractions = med.interactions && med.interactions.length > 0;
  const maxSeverity = hasInteractions
    ? med.interactions!.reduce((acc, i) =>
        ["contraindicated", "high", "medium", "low"].indexOf(i.severity) <
        ["contraindicated", "high", "medium", "low"].indexOf(acc)
          ? i.severity : acc, "low")
    : null;

  const severityColor = {
    contraindicated: "text-error border-error/20 bg-error/5",
    high: "text-error border-error/20 bg-error/5",
    medium: "text-amber-600 border-amber-200 bg-amber-50",
    low: "text-secondary border-secondary/20 bg-secondary/5",
  };

  return (
    <div className={clsx(
      "card p-5 transition-all hover:shadow-glass-lg",
      hasInteractions && maxSeverity && ["contraindicated", "high"].includes(maxSeverity) && "border-error/20"
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-display font-semibold text-sm text-on-surface truncate">{med.name}</h4>
          {med.genericName && med.genericName !== med.name && (
            <p className="font-mono-code text-[10px] text-on-surface-variant mt-0.5">{med.genericName}</p>
          )}
        </div>
        {med.confidence !== undefined && (
          <span className="chip-neutral px-2 py-0.5 rounded-full text-[10px] font-mono-code ml-2 flex-shrink-0">
            {Math.round(med.confidence * 100)}%
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {med.dosage && (
          <span className="chip-active px-2 py-0.5 rounded-full text-[10px] font-mono-code">{med.dosage}</span>
        )}
        {med.frequency && (
          <span className="chip-neutral px-2 py-0.5 rounded-full text-[10px] font-mono-code">{med.frequency}</span>
        )}
        {med.route && (
          <span className="chip-neutral px-2 py-0.5 rounded-full text-[10px] font-mono-code">{med.route}</span>
        )}
      </div>

      {hasInteractions && (
        <div className="space-y-1.5 mt-2 border-t border-surface-variant pt-3">
          {med.interactions!.slice(0, 2).map((int, i) => (
            <div key={i} className={clsx("flex items-start gap-2 p-2.5 rounded-lg text-[11px]", severityColor[int.severity as keyof typeof severityColor] || severityColor.low)}>
              <span className="material-symbols-outlined text-sm flex-shrink-0 mt-0.5">warning</span>
              <div>
                <span className="font-display font-semibold">{int.drug}</span>
                <span className="text-on-surface-variant ml-1">— {int.effect}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
