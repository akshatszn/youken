"use client";
import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import type { QueuedUpload, QueueSummary } from "@/lib/offlineQueue";
import { formatDate } from "@/lib/api";

interface Props {
  isOnline: boolean; isSyncing: boolean; items: QueuedUpload[]; summary: QueueSummary;
  onSyncNow: () => void; onRetryAll: () => void; onClearDone: () => void; onRemoveItem: (id: string) => void;
}

export default function OfflineQueuePanel({ isOnline, isSyncing, items, summary, onSyncNow, onRetryAll, onClearDone, onRemoveItem }: Props) {
  const [expanded, setExpanded] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  if (summary.total === 0) return null;

  const statusIcon = (s: QueuedUpload["status"]) => ({
    pending: "schedule",
    syncing: "sync",
    done: "check_circle",
    failed: "error",
  }[s]);

  const statusColor = (s: QueuedUpload["status"]) => ({
    pending: "text-amber-500",
    syncing: "text-blue-500",
    done: "text-secondary",
    failed: "text-error",
  }[s]);

  return (
    <div className="card overflow-hidden">
      <button onClick={() => setExpanded(e => !e)} className="w-full flex items-center justify-between p-4 hover:bg-surface-container-low transition-colors">
        <div className="flex items-center gap-3">
          <span className={clsx("material-symbols-outlined text-[18px]", isOnline ? "text-secondary" : "text-amber-500")}>
            {isOnline ? "wifi" : "wifi_off"}
          </span>
          <div className="text-left">
            <p className="font-display font-semibold text-sm text-on-surface">Offline Queue {isSyncing && <span className="text-blue-500 text-xs font-normal ml-1">syncing…</span>}</p>
            <p className="font-mono-code text-[10px] text-on-surface-variant">{summary.total} item{summary.total !== 1 ? "s" : ""} · {summary.pending} pending · {summary.done} done{summary.failed > 0 ? ` · ${summary.failed} failed` : ""}</p>
          </div>
        </div>
        <span className="material-symbols-outlined text-on-surface-variant text-sm">{expanded ? "expand_less" : "expand_more"}</span>
      </button>

      {expanded && (
        <div className="border-t border-outline-variant/20">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-outline-variant/10 bg-surface-container-low">
            {isOnline && summary.pending > 0 && !isSyncing && (
              <button onClick={onSyncNow} className="chip-active px-3 py-1 rounded-full text-[11px] font-mono-code flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">sync</span> Sync Now
              </button>
            )}
            {summary.failed > 0 && (
              <button onClick={onRetryAll} className="chip-error px-3 py-1 rounded-full text-[11px] font-mono-code flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">refresh</span> Retry Failed
              </button>
            )}
            {summary.done > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-[11px] text-on-surface-variant">Remove {summary.done} done?</span>
                  <button onClick={() => { onClearDone(); setConfirmClear(false); }} className="chip-error px-2 py-0.5 rounded-full text-[10px] font-mono-code">Yes</button>
                  <button onClick={() => setConfirmClear(false)} className="chip-neutral px-2 py-0.5 rounded-full text-[10px] font-mono-code">No</button>
                </div>
              ) : (
                <button onClick={() => setConfirmClear(true)} className="chip-neutral px-3 py-1 rounded-full text-[11px] font-mono-code flex items-center gap-1 ml-auto">
                  <span className="material-symbols-outlined text-[12px]">delete_sweep</span> Clear Done
                </button>
              )
            )}
          </div>

          <div className="max-h-56 overflow-y-auto">
            {items.map(item => (
              <div key={item.id} className={clsx(
                "flex items-start gap-3 px-4 py-3 border-b border-outline-variant/10 last:border-0",
                item.status === "done" && "bg-secondary/3",
                item.status === "failed" && "bg-error/3"
              )}>
                <span className={clsx("material-symbols-outlined text-[16px] mt-0.5 flex-shrink-0", statusColor(item.status), item.status === "syncing" && "animate-spin")}>
                  {statusIcon(item.status)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-medium text-sm text-on-surface truncate">{item.fileName}</p>
                  <p className={clsx("font-mono-code text-[10px]", statusColor(item.status))}>
                    {item.status}{item.retryCount > 0 ? ` · retry ${item.retryCount}/${item.maxRetries}` : ""}
                    {item.processingTime ? ` · ${(item.processingTime/1000).toFixed(1)}s` : ""}
                    {item.errorMessage ? ` · ${item.errorMessage.slice(0, 35)}` : ""}
                  </p>
                  <p className="font-mono-code text-[10px] text-on-surface-variant">{formatDate(item.queuedAt)}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {item.status === "done" && item.sessionId && (
                    <Link href={`/sessions/${item.sessionId}`} className="text-secondary hover:text-on-secondary-container transition-colors">
                      <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                    </Link>
                  )}
                  {["done","failed"].includes(item.status) && (
                    <button onClick={() => onRemoveItem(item.id)} className="text-on-surface-variant hover:text-error transition-colors">
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {!isOnline && (
            <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-100">
              <p className="font-mono-code text-[10px] text-amber-700 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[12px]">wifi_off</span>
                Files stored locally — auto-syncs when connectivity returns
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
