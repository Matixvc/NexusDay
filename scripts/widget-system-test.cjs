const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const root = path.resolve(__dirname, '..');
const loader = require.extensions['.js'];
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(`${root}${path.sep}src${path.sep}`)) return loader(module, filename);
  const result = babel.transformSync(fs.readFileSync(filename, 'utf8'), { filename, babelrc: false, configFile: false, presets: [require.resolve('babel-preset-expo')] });
  module._compile(result.code, filename);
};
const { WIDGET_TYPES, defaultWidgetConfiguration, normalizeWidgetConfiguration, createWidgetRegistry, createWidgetActionCoordinator } = require('../src/services/widgetSystem');

assert.deepEqual(WIDGET_TYPES, ['day', 'routines', 'next-class', 'calendar', 'quick-note', 'notes', 'sticky-note']);
assert.equal(defaultWidgetConfiguration('notes', 'notes:1').filter, 'all');
assert.throws(() => defaultWidgetConfiguration('unknown', 'x:1'), /invalid-widget-type/);
const privateNotes = normalizeWidgetConfiguration({ type: 'notes', instanceId: 'notes:1', filter: 'private', presentation: 'small-3', categories: ['events', 'events', 'bad'] });
assert.equal(privateNotes.filter, 'private');
assert.equal(privateNotes.presentation, 'small-3');
assert.deepEqual(privateNotes.categories, ['events']);

(async () => {
  let stored = null;
  const registry = createWidgetRegistry({ read: async () => stored, write: async (value) => { stored = value; return true; }, now: () => 100 });
  assert.equal((await registry.upsert({ type: 'day', instanceId: 'day:1' })).error, 'storage-not-ready');
  assert.equal((await registry.hydrate()).ok, true);
  assert.equal((await registry.upsert({ type: 'day', instanceId: 'day:1', style: 'nex-dark' })).ok, true);
  assert.equal(registry.getSnapshot().instances[0].updatedAt, 100);
  assert.equal((await registry.remove('day:1')).removed, true);
  assert.equal((await registry.remove('day:1')).removed, false);

  let calls = 0; let refreshes = 0;
  const coordinator = createWidgetActionCoordinator({
    now: () => 1_000,
    execute: async () => { calls += 1; return { ok: true, value: 'done' }; },
    refresh: async () => { refreshes += 1; },
  });
  const action = { id: 'action:1', widgetType: 'routines', dateKey: '2026-12-01', createdAt: 900 };
  assert.deepEqual(await coordinator.dispatch(action), { ok: true, value: 'done' });
  assert.deepEqual(await coordinator.dispatch(action), { ok: true, value: 'done' });
  assert.equal(calls, 1); assert.equal(refreshes, 1);
  assert.equal((await coordinator.dispatch({ ...action, id: 'old', createdAt: -999_999 })).error, 'stale-action');

  const partial = createWidgetActionCoordinator({ now: () => 1_000, execute: async () => ({ ok: true }), refresh: async () => { throw new Error('offline'); } });
  assert.deepEqual(await partial.dispatch({ ...action, id: 'partial' }), { ok: false, error: 'snapshot-refresh-failed', committed: true, recoverable: true });
  console.log('widget-system-test: catalog, registry, serialization, idempotency and recovery verified');
})().catch((error) => { console.error(error); process.exitCode = 1; });
