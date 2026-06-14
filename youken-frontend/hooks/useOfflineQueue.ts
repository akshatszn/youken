"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getAllItems,
  getSummary,
  syncPendingItems,
  checkConnectivity,
  retryFailed,
  clearCompleted,
  removeItem,
  updateItem,
  type QueuedUpload,
  type QueueSummary,
  type QueueItemStatus,
  type SyncProgressCallback,
} from "@/lib/offlineQueue";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// How often to poll connectivity when offline (ms)
const OFFLINE_POLL_INTERVAL = 8_000;
// How often to check for new pending items when online (ms)
const ONLINE_POLL_INTERVAL = 30_000;

export interface UseOfflineQueueReturn {
  // State
  isOnline: boolean;
  isChecking: boolean;
  isSyncing: boolean;
  items: QueuedUpload[];
  summary: QueueSummary;
  hasUnsynced: boolean;

  // Actions
  refresh: () => Promise<void>;
  triggerSync: () => Promise<void>;
  retryAllFailed: () => Promise<void>;
  clearDone: () => Promise<void>;
  removeQueueItem: (id: string) => Promise<void>;
}

export function useOfflineQueue(): UseOfflineQueueReturn {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [items, setItems] = useState<QueuedUpload[]>([]);
  const [summary, setSummary] = useState<QueueSummary>({
    total: 0,
    pending: 0,
    syncing: 0,
    done: 0,
    failed: 0,
  });

  const syncLock = useRef(false);
  const pollTimer = useRef<NodeJS.Timeout | null>(null);

  // ── Load items from IndexedDB ──────────────────────────────────────────────

  const refresh = useCallback(async () => {
    try {
      const [allItems, qSummary] = await Promise.all([getAllItems(), getSummary()]);
      setItems(allItems);
      setSummary(qSummary);
    } catch (err) {
      console.warn("[OfflineQueue] refresh failed:", err);
    }
  }, []);

  // ── Connectivity check ─────────────────────────────────────────────────────

  const checkOnline = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    const online = await checkConnectivity(API);
    setIsOnline(online);
    setIsChecking(false);
    return online;
  }, []);

  // ── Sync engine ────────────────────────────────────────────────────────────

  const triggerSync = useCallback(async () => {
    if (syncLock.current || isSyncing) return;
    syncLock.current = true;
    setIsSyncing(true);

    const onProgress: SyncProgressCallback = async (id, status, result) => {
      // Live-update the item in state
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                ...(result?.sessionId ? { sessionId: result.sessionId } : {}),
                ...(result?.processingTime
                  ? { processingTime: result.processingTime }
                  : {}),
                ...(result?.error ? { errorMessage: result.error } : {}),
              }
            : item
        )
      );
    };

    try {
      await syncPendingItems(API, onProgress);
    } catch (err) {
      console.warn("[OfflineQueue] sync error:", err);
    } finally {
      syncLock.current = false;
      setIsSyncing(false);
      await refresh(); // pull final state from DB
    }
  }, [isSyncing, refresh]);

  // ── Retry all failed ───────────────────────────────────────────────────────

  const retryAllFailed = useCallback(async () => {
    await retryFailed();
    await refresh();
    // If online, immediately attempt sync
    const online = await checkOnline();
    if (online) await triggerSync();
  }, [refresh, checkOnline, triggerSync]);

  // ── Clear completed ────────────────────────────────────────────────────────

  const clearDone = useCallback(async () => {
    await clearCompleted();
    await refresh();
  }, [refresh]);

  // ── Remove single item ─────────────────────────────────────────────────────

  const removeQueueItem = useCallback(
    async (id: string) => {
      await removeItem(id);
      await refresh();
    },
    [refresh]
  );

  // ── Online/offline event listeners ─────────────────────────────────────────

  useEffect(() => {
    const handleOnline = async () => {
      const confirmed = await checkOnline();
      if (confirmed) {
        await refresh();
        // Wait a moment for network to stabilize before syncing
        setTimeout(() => triggerSync(), 1500);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkOnline, refresh, triggerSync]);

  // ── Polling loop ───────────────────────────────────────────────────────────

  useEffect(() => {
    const poll = async () => {
      const online = await checkOnline();
      await refresh();

      if (online) {
        // Auto-sync any pending items
        const s = await getSummary();
        if (s.pending > 0 && !syncLock.current) {
          await triggerSync();
        }
      }

      pollTimer.current = setTimeout(
        poll,
        online ? ONLINE_POLL_INTERVAL : OFFLINE_POLL_INTERVAL
      );
    };

    // Initial load
    refresh();
    poll();

    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hasUnsynced =
    summary.pending > 0 || summary.syncing > 0 || summary.failed > 0;

  return {
    isOnline,
    isChecking,
    isSyncing,
    items,
    summary,
    hasUnsynced,
    refresh,
    triggerSync,
    retryAllFailed,
    clearDone,
    removeQueueItem,
  };
}
