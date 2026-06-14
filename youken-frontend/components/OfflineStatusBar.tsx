"use client";
import { useEffect, useState } from "react";
import clsx from "clsx";

interface Props {
  isOnline: boolean;
  isChecking: boolean;
  isSyncing: boolean;
  pendingCount: number;
  onSyncNow: () => void;
}

export default function OfflineStatusBar({ isOnline, isChecking, isSyncing, pendingCount, onSyncNow }: Props) {
  const [justOnline, setJustOnline] = useState(false);
  const [prev, setPrev] = useState(isOnline);

  useEffect(() => {
    if (!prev && isOnline) { setJustOnline(true); setTimeout(() => setJustOnline(false), 4000); }
    setPrev(isOnline);
  }, [isOnline, prev]);

  if (isOnline && !isSyncing && pendingCount === 0 && !justOnline) return null;

  const cfg = !isOnline
    ? { bg: "bg-amber-50 border-amber-200 text-amber-800", icon: "wifi_off", msg: pendingCount > 0 ? `Offline — ${pendingCount} upload${pendingCount !== 1 ? "s" : ""} queued` : "Offline — uploads will be queued automatically", showSync: false }
    : isSyncing
    ? { bg: "bg-blue-50 border-blue-200 text-blue-800", icon: "sync", msg: `Syncing ${pendingCount} queued upload${pendingCount !== 1 ? "s" : ""}…`, showSync: false }
    : justOnline
    ? { bg: "bg-secondary/8 border-secondary/20 text-secondary", icon: "check_circle", msg: "Back online — uploads syncing", showSync: false }
    : { bg: "bg-blue-50 border-blue-200 text-blue-800", icon: "wifi", msg: `${pendingCount} queued upload${pendingCount !== 1 ? "s" : ""} ready to sync`, showSync: true };

  return (
    <div className={clsx("fixed top-0 left-0 right-0 z-[200] border-b px-6 py-2.5 flex items-center justify-between gap-4", cfg.bg)}>
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className={clsx("material-symbols-outlined text-[16px]", isSyncing && "animate-spin")}>{cfg.icon}</span>
        <span>{cfg.msg}</span>
        {isChecking && <span className="text-xs opacity-60">(checking…)</span>}
      </div>
      {cfg.showSync && (
        <button onClick={onSyncNow} className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 transition-colors flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[14px]">sync</span> Sync Now
        </button>
      )}
    </div>
  );
}
