import { toDateKey } from '../utils/dates';

export const WIDGET_SCHEMA_VERSION = 1;

export const WIDGET_TYPES = Object.freeze([
  'day',
  'routines',
  'next-class',
  'calendar',
  'quick-note',
  'notes',
  'sticky-note',
]);

export const WIDGET_STYLES = Object.freeze([
  'automatic', 'nex-dark', 'nex-light', 'amoled', 'mint', 'coral', 'amber', 'blue', 'classic-sticky',
]);

const PRESENTATIONS = Object.freeze({
  day: ['automatic', 'compact', 'agenda'],
  routines: ['automatic', 'compact', 'list'],
  'next-class': ['automatic', 'compact', 'detail'],
  calendar: ['automatic', 'month', 'month-agenda'],
  'quick-note': ['automatic', 'capture'],
  notes: ['automatic', 'large', 'small-2', 'small-3'],
  'sticky-note': ['automatic', 'classic', 'nex'],
});

const DEFAULT_CATEGORIES = Object.freeze(['events', 'classes', 'birthdays', 'reminders']);
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const INSTANCE_ID = /^[a-z0-9][a-z0-9._:-]{2,79}$/i;

export function defaultWidgetConfiguration(type, instanceId) {
  if (!WIDGET_TYPES.includes(type)) throw new Error('invalid-widget-type');
  if (!INSTANCE_ID.test(String(instanceId || ''))) throw new Error('invalid-widget-instance');
  return {
    schema: WIDGET_SCHEMA_VERSION,
    instanceId,
    type,
    style: type === 'sticky-note' ? 'classic-sticky' : 'automatic',
    presentation: 'automatic',
    categories: [...DEFAULT_CATEGORIES],
    filter: 'all',
    selectedEntityId: null,
    independentText: '',
    updatedAt: 0,
  };
}

export function normalizeWidgetConfiguration(source) {
  const base = defaultWidgetConfiguration(source?.type, source?.instanceId);
  const style = WIDGET_STYLES.includes(source?.style) ? source.style : base.style;
  const allowedPresentations = PRESENTATIONS[base.type];
  const presentation = allowedPresentations.includes(source?.presentation) ? source.presentation : 'automatic';
  const categories = [...new Set(Array.isArray(source?.categories) ? source.categories : DEFAULT_CATEGORIES)]
    .filter((value) => DEFAULT_CATEGORIES.includes(value));
  const allowedFilters = base.type === 'notes' ? ['all', 'normal', 'pinned'] : ['all'];
  const filter = source?.filter === 'private'
    ? 'all'
    : (allowedFilters.includes(source?.filter) ? source.filter : 'all');
  const independentText = base.type === 'sticky-note' ? String(source?.independentText || '').slice(0, 500) : '';
  return {
    ...base,
    style,
    presentation,
    categories,
    filter,
    selectedEntityId: typeof source?.selectedEntityId === 'string' && source.selectedEntityId ? source.selectedEntityId : null,
    independentText,
    updatedAt: Number.isFinite(source?.updatedAt) ? Math.max(0, source.updatedAt) : 0,
  };
}

export function createWidgetRegistry({ read, write, now = () => Date.now() }) {
  let state = { hydrated: false, busy: false, error: null, instances: [] };
  let queue = Promise.resolve();
  const listeners = new Set();
  const notify = () => listeners.forEach((listener) => listener());
  const publish = (patch) => { state = { ...state, ...patch }; notify(); };
  const enqueue = (operation) => {
    const task = queue.then(async () => {
      publish({ busy: true });
      try { return await operation(); }
      finally { publish({ busy: false }); }
    });
    queue = task.catch(() => undefined);
    return task;
  };
  const persist = async (instances) => {
    try {
      if (await write({ schema: WIDGET_SCHEMA_VERSION, instances }) !== true) throw new Error('write-failed');
      publish({ instances, error: null });
      return { ok: true };
    } catch {
      publish({ error: 'storage-write-failed' });
      return { ok: false, error: 'storage-write-failed' };
    }
  };

  return {
    getSnapshot: () => state,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    hydrate() {
      return enqueue(async () => {
        try {
          const value = await read();
          if (value != null && (value.schema !== WIDGET_SCHEMA_VERSION || !Array.isArray(value.instances))) {
            throw new Error('invalid-widget-registry');
          }
          const instances = value == null ? [] : value.instances.map(normalizeWidgetConfiguration);
          if (new Set(instances.map((item) => item.instanceId)).size !== instances.length) throw new Error('duplicate-widget-instance');
          publish({ hydrated: true, error: null, instances });
          return { ok: true };
        } catch {
          publish({ hydrated: true, error: 'storage-read-failed' });
          return { ok: false, error: 'storage-read-failed' };
        }
      });
    },
    upsert(input) {
      return enqueue(async () => {
        if (!state.hydrated || state.error === 'storage-read-failed') return { ok: false, error: 'storage-not-ready' };
        let item;
        const current = state.instances.find(value => value.instanceId === input?.instanceId);
        try { item = normalizeWidgetConfiguration({ ...current, ...input, updatedAt: now() }); }
        catch (error) { return { ok: false, error: error.message }; }
        const exists = state.instances.some((current) => current.instanceId === item.instanceId);
        const instances = exists
          ? state.instances.map((current) => current.instanceId === item.instanceId ? item : current)
          : [...state.instances, item];
        const result = await persist(instances);
        return result.ok ? { ...result, item } : result;
      });
    },
    remove(instanceId) {
      return enqueue(async () => {
        if (!state.hydrated || state.error === 'storage-read-failed') return { ok: false, error: 'storage-not-ready' };
        if (!state.instances.some((item) => item.instanceId === instanceId)) return { ok: true, removed: false };
        const result = await persist(state.instances.filter((item) => item.instanceId !== instanceId));
        return result.ok ? { ...result, removed: true } : result;
      });
    },
  };
}

export function createWidgetActionCoordinator({ execute, refresh, now = () => Date.now(), maxAgeMs = 2 * 60 * 1000 }) {
  const pending = new Set();
  const completed = new Map();
  return {
    async dispatch(action) {
      const id = String(action?.id || '');
      if (!id) return { ok: false, error: 'invalid-action' };
      if (!WIDGET_TYPES.includes(action?.widgetType)) return { ok: false, error: 'invalid-widget-type' };
      if (!DATE_KEY.test(String(action?.dateKey || ''))) return { ok: false, error: 'invalid-action-date' };
      if (action.dateKey !== toDateKey(new Date(now()))) return { ok: false, error: 'stale-action-date' };
      const age = now() - Number(action?.createdAt);
      if (!Number.isFinite(age) || age < 0 || age > maxAgeMs) return { ok: false, error: 'stale-action' };
      if (pending.has(id)) return { ok: false, error: 'action-pending' };
      if (completed.has(id)) return completed.get(id);
      pending.add(id);
      try {
        const result = await execute(action);
        if (!result?.ok) return { ok: false, error: result?.error || 'domain-action-failed', committed: result?.committed === true, recoverable: true };
        try { await refresh(action.widgetType); }
        catch { return { ok: false, error: 'snapshot-refresh-failed', committed: true, recoverable: true }; }
        const success = { ok: true, value: result.value };
        completed.set(id, success);
        return success;
      } catch {
        return { ok: false, error: 'domain-action-failed', recoverable: true };
      } finally {
        pending.delete(id);
      }
    },
  };
}
