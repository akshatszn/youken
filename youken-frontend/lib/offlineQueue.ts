/**
 * YOUKEN Offline Queue Manager
 * IndexedDB-backed persistent queue for prescription uploads in low/no-connectivity environments.
 * Survives page refreshes, browser crashes, and extended offline periods.
 */

const DB_NAME = "youken_offline_queue";
const DB_VERSION = 1;
const STORE_NAME = "queued_uploads";

export type QueueItemStatus = "pending" | "syncing" | "done" | "failed";

export interface QueuedUpload {
  id: string;
  fileName: string;
  fileType: string;
  fileBuffer: ArrayBuffer;
  fileSize: number;
  patientId?: string;
  patientName?: string;
  queuedAt: string;
  status: QueueItemStatus;
  retryCount: number;
  maxRetries: number;
  lastAttemptAt?: string;
  errorMessage?: string;
  sessionId?: string;          // populated after successful sync
  processingTime?: number;     // populated after successful sync
}

export interface QueueSummary {
  total: number;
  pending: number;
  syncing: number;
  done: number;
  failed: number;
}

// ─── DB Lifecycle ─────────────────────────────────────────────────────────────

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("status", "status", { unique: false });
        store.createIndex("queuedAt", "queuedAt", { unique: false });
        store.createIndex("patientId", "patientId", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB blocked — close other tabs"));
  });

  return dbPromise;
}

function tx(
  db: IDBDatabase,
  mode: IDBTransactionMode
): { store: IDBObjectStore; transaction: IDBTransaction } {
  const transaction = db.transaction(STORE_NAME, mode);
  const store = transaction.objectStore(STORE_NAME);
  return { store, transaction };
}

function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ─── Queue Operations ─────────────────────────────────────────────────────────

export async function enqueue(
  file: File,
  patientId?: string,
  patientName?: string
): Promise<QueuedUpload> {
  const db = await openDB();
  const fileBuffer = await file.arrayBuffer();

  const item: QueuedUpload = {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    fileName: file.name,
    fileType: file.type,
    fileBuffer,
    fileSize: file.size,
    patientId,
    patientName,
    queuedAt: new Date().toISOString(),
    status: "pending",
    retryCount: 0,
    maxRetries: 5,
  };

  const { store } = tx(db, "readwrite");
  await promisifyRequest(store.add(item));
  return item;
}

export async function getAllItems(): Promise<QueuedUpload[]> {
  const db = await openDB();
  const { store } = tx(db, "readonly");
  const items = await promisifyRequest<QueuedUpload[]>(store.getAll());
  return items.sort(
    (a, b) => new Date(b.queuedAt).getTime() - new Date(a.queuedAt).getTime()
  );
}

export async function getItem(id: string): Promise<QueuedUpload | undefined> {
  const db = await openDB();
  const { store } = tx(db, "readonly");
  return promisifyRequest(store.get(id));
}

export async function updateItem(
  id: string,
  updates: Partial<Omit<QueuedUpload, "id" | "fileBuffer">>
): Promise<void> {
  const db = await openDB();
  const { store } = tx(db, "readwrite");
  const existing = await promisifyRequest<QueuedUpload>(store.get(id));
  if (!existing) throw new Error(`Queue item ${id} not found`);
  await promisifyRequest(store.put({ ...existing, ...updates }));
}

export async function removeItem(id: string): Promise<void> {
  const db = await openDB();
  const { store } = tx(db, "readwrite");
  await promisifyRequest(store.delete(id));
}

export async function clearCompleted(): Promise<number> {
  const db = await openDB();
  const items = await getAllItems();
  const done = items.filter((i) => i.status === "done");

  const { store } = tx(db, "readwrite");
  for (const item of done) {
    await promisifyRequest(store.delete(item.id));
  }
  return done.length;
}

export async function retryFailed(): Promise<void> {
  const db = await openDB();
  const items = await getAllItems();
  const failed = items.filter((i) => i.status === "failed");

  const { store } = tx(db, "readwrite");
  for (const item of failed) {
    await promisifyRequest(
      store.put({ ...item, status: "pending", retryCount: 0, errorMessage: undefined })
    );
  }
}

export async function getSummary(): Promise<QueueSummary> {
  const items = await getAllItems();
  return {
    total: items.length,
    pending: items.filter((i) => i.status === "pending").length,
    syncing: items.filter((i) => i.status === "syncing").length,
    done: items.filter((i) => i.status === "done").length,
    failed: items.filter((i) => i.status === "failed").length,
  };
}

// ─── Connectivity Detection ───────────────────────────────────────────────────

const PING_URL = "/api/health-ping"; // lightweight endpoint added to backend

export async function checkConnectivity(apiBase: string): Promise<boolean> {
  if (!navigator.onLine) return false;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${apiBase}/health`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

// ─── Sync Engine ──────────────────────────────────────────────────────────────

export type SyncProgressCallback = (
  itemId: string,
  status: QueueItemStatus,
  result?: { sessionId?: string; processingTime?: number; error?: string }
) => void;

export async function syncPendingItems(
  apiBase: string,
  onProgress?: SyncProgressCallback
): Promise<{ synced: number; failed: number }> {
  const items = await getAllItems();
  const pending = items.filter(
    (i) => i.status === "pending" && i.retryCount < i.maxRetries
  );

  let synced = 0;
  let failed = 0;

  for (const item of pending) {
    // Mark as syncing
    await updateItem(item.id, {
      status: "syncing",
      lastAttemptAt: new Date().toISOString(),
    });
    onProgress?.(item.id, "syncing");

    try {
      const formData = new FormData();
      const blob = new Blob([item.fileBuffer], { type: item.fileType });
      formData.append("file", blob, item.fileName);
      if (item.patientId) formData.append("patientId", item.patientId);
      formData.append("queuedUpload", "true");
      formData.append("originalQueuedAt", item.queuedAt);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60_000); // 60s for OCR

      const res = await fetch(`${apiBase}/api/ingest`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        throw new Error(errText);
      }

      const data = await res.json();

      await updateItem(item.id, {
        status: "done",
        sessionId: data.sessionId,
        processingTime: data.processingTime,
        errorMessage: undefined,
      });

      onProgress?.(item.id, "done", {
        sessionId: data.sessionId,
        processingTime: data.processingTime,
      });
      synced++;
    } catch (err: any) {
      const isAbort = err.name === "AbortError";
      const newRetryCount = item.retryCount + 1;
      const exhausted = newRetryCount >= item.maxRetries;

      await updateItem(item.id, {
        status: exhausted ? "failed" : "pending",
        retryCount: newRetryCount,
        errorMessage: isAbort
          ? "Request timed out"
          : err.message || "Unknown error",
      });

      onProgress?.(item.id, exhausted ? "failed" : "pending", {
        error: err.message,
      });

      if (exhausted) failed++;
    }

    // Small delay between items to avoid overwhelming the server
    await new Promise((r) => setTimeout(r, 800));
  }

  return { synced, failed };
}

// ─── Exponential Backoff Helper ───────────────────────────────────────────────

export function backoffDelay(retryCount: number, baseMs = 2000): number {
  // 2s, 4s, 8s, 16s, 32s — capped at 60s
  return Math.min(baseMs * Math.pow(2, retryCount), 60_000);
}
