export const STORAGE_ERROR_CODES = Object.freeze({
  STORAGE_FULL: 'STORAGE_FULL',
  WRITE_FAILED: 'WRITE_FAILED',
  CORRUPT_DATA: 'CORRUPT_DATA',
  UNKNOWN: 'UNKNOWN',
});

const DEDUP_WINDOW_MS = 3000;

export function createStorageErrorBus({ now = () => Date.now(), dedupWindowMs = DEDUP_WINDOW_MS } = {}) {
  const listeners = new Set();
  const pending = new Map();
  const lastReportedAt = new Map();
  let nextId = 1;

  const normalizeCode = (code) => (
    Object.values(STORAGE_ERROR_CODES).includes(code)
      ? code
      : STORAGE_ERROR_CODES.UNKNOWN
  );

  return {
    report(code) {
      const normalized = normalizeCode(code);
      const timestamp = now();
      if (pending.has(normalized)) return null;
      if ((timestamp - (lastReportedAt.get(normalized) ?? -Infinity)) < dedupWindowMs) return null;

      const report = { id: nextId++, code: normalized };
      pending.set(normalized, report.id);
      lastReportedAt.set(normalized, timestamp);
      listeners.forEach((listener) => listener(report));
      return report.id;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    acknowledge(id) {
      for (const [code, pendingId] of pending) {
        if (pendingId !== id) continue;
        pending.delete(code);
        return true;
      }
      return false;
    },
  };
}

const storageErrorBus = createStorageErrorBus();

export const report = storageErrorBus.report;
export const subscribe = storageErrorBus.subscribe;
export const acknowledge = storageErrorBus.acknowledge;

export function storageErrorCode(error, fallback = STORAGE_ERROR_CODES.WRITE_FAILED) {
  const code = String(error?.code || '').toUpperCase();
  const message = String(error?.message || '');
  const combined = `${code} ${message}`;

  if (/ENOSPC|DISK FULL|NOT ENOUGH SPACE|QUOTA|STORAGE FULL/i.test(combined)) {
    return STORAGE_ERROR_CODES.STORAGE_FULL;
  }
  if (/INVALID_JSON|INCOMPATIBLE_COLLECTION|STORAGE_READ_FAILED|CORRUPT_DATA|UNEXPECTED TOKEN|MALFORMED JSON|JSON AT POSITION/i.test(combined)) {
    return STORAGE_ERROR_CODES.CORRUPT_DATA;
  }
  if (fallback === STORAGE_ERROR_CODES.UNKNOWN) return STORAGE_ERROR_CODES.UNKNOWN;
  return fallback;
}
