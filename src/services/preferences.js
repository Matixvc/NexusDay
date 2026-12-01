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
  let failedValue;
  let pending = 0;
  let disposed = false;
  let queue = Promise.resolve();
  const listeners = new Set();

  const snapshot = () => ({
    confirmed,
    desired,
    pending,
    error: failedValue === undefined ? null : 'storage-write-failed',
  });
  const notify = () => {
    if (disposed) return;
    const current = snapshot();
    listeners.forEach((listener) => listener(current));
  };

  const enqueue = (requested) => {
    desired = requested;
    pending += 1;
    notify();
    const task = queue.then(async () => {
      let ok = false;
      try { ok = await persist(requested) === true; }
      catch { ok = false; }

      pending -= 1;
      if (ok) {
        confirmed = requested;
        failedValue = undefined;
        if (!disposed) publish(requested);
      } else {
        failedValue = requested;
      }
      if (desired === requested) desired = ok ? requested : confirmed;
      notify();
      return { ok, value: ok ? requested : confirmed };
    });
    queue = task.catch(() => undefined);
    return task;
  };

  return {
    update(next) {
      const requested = typeof next === 'function' ? next(desired) : next;
      return enqueue(requested);
    },
    retry() {
      if (failedValue === undefined) return Promise.resolve({ ok: true, value: confirmed });
      return enqueue(failedValue);
    },
    replace(value) {
      if (pending) return false;
      confirmed = value;
      desired = value;
      failedValue = undefined;
      notify();
      return true;
    },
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
