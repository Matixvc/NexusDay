const assert = require('node:assert/strict');
require('./helpers/register-source.cjs');
const { WIDGET_TYPES, defaultWidgetConfiguration, normalizeWidgetConfiguration, createWidgetRegistry, createWidgetActionCoordinator } = require('../src/services/widgetSystem');

assert.deepEqual(WIDGET_TYPES, ['day', 'routines', 'next-class', 'calendar', 'quick-note', 'notes', 'sticky-note']);
assert.equal(defaultWidgetConfiguration('notes', 'notes:1').filter, 'all');
assert.throws(() => defaultWidgetConfiguration('unknown', 'x:1'), /invalid-widget-type/);
const privateNotes = normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'private', presentation: 'small-3', categories: ['events', 'events', 'bad'] });
// Legacy widget filter: private notes are never shown, so migrate it to public-all.
assert.equal(privateNotes.filter, 'all');
assert.equal(privateNotes.presentation, 'small-3');
assert.deepEqual(privateNotes.categories, ['events']);
assert.equal(normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'all' }).filter, 'all');
assert.equal(normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'normal' }).filter, 'normal');
assert.equal(normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'pinned' }).filter, 'pinned');
assert.equal(normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'unknown' }).filter, 'all');

(async () => {
  let stored = null;
  const registry = createWidgetRegistry({ read: async () => stored, write: async (value) => { stored = value; return true; }, now: () => 100 });
  assert.equal((await registry.upsert({ type: 'day', instanceId: 'day:1' })).error, 'storage-not-ready');
  assert.equal((await registry.hydrate()).ok, true);
  assert.equal((await registry.upsert({ type: 'day', instanceId: 'day:1', style: 'nex-dark' })).ok, true);
  assert.equal(registry.getSnapshot().instances[0].updatedAt, 100);
  assert.equal((await registry.remove('day:1')).removed, true);
  assert.equal((await registry.remove('day:1')).removed, false);
  await Promise.all([
    registry.upsert({ type: 'notes', instanceId: 'studio:notes', presentation: 'small-3' }),
    registry.upsert({ type: 'notes', instanceId: 'studio:notes', filter: 'pinned' }),
  ]);
  assert.equal(registry.getSnapshot().instances[0].presentation, 'small-3');
  assert.equal(registry.getSnapshot().instances[0].filter, 'pinned');

  for (const unreadable of [{ schema: 1, instances: {} }, { schema: 1 }, { schema: 2, instances: [] }]) {
    let writes = 0;
    const guarded = createWidgetRegistry({ read: async () => unreadable, write: async () => { writes++; return true; } });
    assert.equal((await guarded.hydrate()).ok, false, 'Malformed/future registries must not become writable empty registries');
    assert.equal((await guarded.upsert({ type: 'notes', instanceId: 'studio:notes' })).ok, false);
    assert.equal((await guarded.remove('studio:notes')).ok, false);
    assert.equal(writes, 0);
  }
  let readable = true;
  const retained = createWidgetRegistry({
    read: async () => { if (!readable) throw new Error('fixture-read-failure'); return stored; },
    write: async () => true,
  });
  assert.equal((await retained.hydrate()).ok, true);
  const confirmed = retained.getSnapshot().instances;
  readable = false;
  assert.equal((await retained.hydrate()).ok, false);
  assert.deepEqual(retained.getSnapshot().instances, confirmed, 'Refresh failure keeps the last confirmed configuration');
  readable = true;
  assert.equal((await retained.hydrate()).ok, true);
  assert.equal(retained.getSnapshot().error, null);

  let calls = 0; let refreshes = 0;
  const timestamp = new Date(2026, 11, 1, 12).getTime();
  const coordinator = createWidgetActionCoordinator({
    now: () => timestamp,
    execute: async () => { calls += 1; return { ok: true, value: 'done' }; },
    refresh: async () => { refreshes += 1; },
  });
  const action = { id: 'action:1', widgetType: 'routines', dateKey: '2026-12-01', createdAt: timestamp - 100 };
  assert.deepEqual(await coordinator.dispatch(action), { ok: true, value: 'done' });
  assert.deepEqual(await coordinator.dispatch(action), { ok: true, value: 'done' });
  assert.equal(calls, 1); assert.equal(refreshes, 1);
  assert.equal((await coordinator.dispatch({ ...action, id: 'yesterday', dateKey: '2026-11-30' })).error, 'stale-action-date');
  assert.equal((await coordinator.dispatch({ ...action, id: 'old', createdAt: -999_999 })).error, 'stale-action');

  const partial = createWidgetActionCoordinator({ now: () => timestamp, execute: async () => ({ ok: true }), refresh: async () => { throw new Error('offline'); } });
  assert.deepEqual(await partial.dispatch({ ...action, id: 'partial' }), { ok: false, error: 'snapshot-refresh-failed', committed: true, recoverable: true });
  console.log('widget-system-test: catalog, registry, serialization, idempotency and recovery verified');
})().catch((error) => { console.error(error); process.exitCode = 1; });
