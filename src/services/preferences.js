// Preference writes and ND-02 restore share this queue. Never acquire it from a
// collection/routine lock: restore takes preferences -> routines -> collections.
let preferenceQueue = Promise.resolve();
export function withPreferenceLock(operation) {
  const task = preferenceQueue.then(operation);
  preferenceQueue = task.catch(() => undefined);
  return task;
}

/** Reads a preference without making an unavailable store indistinguishable from a missing key. */
export async function readPreference({ read, fallback = null }) {
  try {
    const value = await read();
    return { ok: true, value: value == null ? fallback : value };
  } catch {
    return { ok: false, value: fallback, error: 'storage-read-failed' };
  }
}

/**
 * Serializes one persisted preference without coupling it to React or AsyncStorage.
 *
 * `persist` owns the storage boundary and returns true only after the value is durable.
 * `publish` updates the visible confirmed value. A failed request is retained for an
 * explicit retry, while later queued requests remain independent and ordered.
 */
export function createPreferenceCoordinator({ initialValue, persist, publish }) {
  let confirmed = initialValue;
  let desired = initialValue;
  let failedRequest;
  let pending = 0;
  let disposed = false;
  let latestRequest = 0;
  const listeners = new Set();

  const snapshot = () => ({
    confirmed,
    desired,
    pending,
    error: failedRequest === undefined ? null : 'storage-write-failed',
  });
  const notify = () => {
    if (disposed) return;
    const current = snapshot();
    listeners.forEach((listener) => listener(current));
  };

  const enqueue = (next) => {
    let requested = typeof next === 'function' ? next(desired) : next;
    const request = ++latestRequest;
    desired = requested;
    pending += 1;
    notify();
    return withPreferenceLock(async () => {
      let ok = false;
      try {
        // Pure patches use the latest durable base, including preceding edits and restore.
        if (typeof next === 'function') requested = next(confirmed);
        ok = await persist(requested) === true;
      }
      catch { ok = false; }

      pending -= 1;
      if (ok) {
        confirmed = requested;
        failedRequest = undefined;
        if (!disposed) publish(requested);
      } else {
        failedRequest = next;
      }
      if (request === latestRequest) desired = ok ? requested : confirmed;
      notify();
      return { ok, value: ok ? requested : confirmed };
    });
  };

  const replaceConfirmed = (value) => {
    confirmed = value;
    desired = value;
    failedRequest = undefined;
    notify();
    return true;
  };

  return {
    update(next) {
      return enqueue(next);
    },
    retry() {
      if (failedRequest === undefined) return Promise.resolve({ ok: true, value: confirmed });
      return enqueue(failedRequest);
    },
    replace(value) {
      if (pending) return false;
      return replaceConfirmed(value);
    },
    // Only after a successful transaction while withPreferenceLock is held.
    replaceWithinLock: replaceConfirmed,
    getSnapshot: snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      disposed = true;
      listeners.clear();
    },
  };
}
