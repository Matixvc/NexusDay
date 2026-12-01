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
const { buildRoutinesWidgetSnapshot, buildNextClassWidgetSnapshot, buildDayAgendaWidgetSnapshot, parseWidgetActionTarget } = require('../src/services/widgetSnapshots');
const { widgetEventToAction, createWidgetDomainExecutor } = require('../src/services/widgetDomainActions');
const appConfig = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
const configuredWidgets = appConfig.expo.plugins.find((item) => Array.isArray(item) && item[0] === 'expo-widgets')[1].widgets.map((item) => item.name);
assert.ok(configuredWidgets.includes('RoutinesWidget')); assert.ok(configuredWidgets.includes('NextClassWidget'));
for (const file of ['RoutinesWidget.js', 'NextClassWidget.js']) {
  const source = fs.readFileSync(path.join(root, 'src/widgets', file), 'utf8');
  assert.match(source, /actionStatus: 'pending'/); assert.match(source, /target=/);
}

const now = new Date(2026, 11, 1, 10, 30);
const routines = [
  { id: 'done', name: 'Leer', weekdays: [1], completedDates: ['2026-12-01'], startTime: '08:00' },
  { id: 'todo', name: 'Caminar', weekdays: [1], completedDates: [], startTime: '09:00' },
];
const routineSnapshot = buildRoutinesWidgetSnapshot({ routines, now });
assert.equal(routineSnapshot.items[0].id, 'todo');
assert.equal(routineSnapshot.items[1].completed, true);
assert.equal(routineSnapshot.progress, 0.5);
const parsed = parseWidgetActionTarget(routineSnapshot.items[0].target);
assert.equal(parsed.kind, 'set-routine'); assert.equal(parsed.entityId, 'todo'); assert.equal(parsed.dateKey, '2026-12-01'); assert.equal(parsed.desiredCompleted, true);
const action = widgetEventToAction({ source: 'RoutinesWidget', target: routineSnapshot.items[0].target, timestamp: now.getTime() + 50 });
assert.equal(action.createdAt, now.getTime() + 50); assert.equal(action.snapshotAt, now.getTime());

const activities = [
  { id: 'past', day: 1, title: 'Álgebra', location: 'A-2', start: '08:00', end: '09:00', suspended: {} },
  { id: 'next', day: 1, title: 'Historia', location: 'B-1', start: '11:00', end: '12:00', suspended: {} },
];
const nextClass = buildNextClassWidgetSnapshot({ activities, now, showDetails: true });
assert.equal(nextClass.state, 'pending'); assert.equal(nextClass.classItem.id, 'next'); assert.equal(nextClass.classItem.location, 'B-1');
const finished = buildNextClassWidgetSnapshot({ activities: [activities[0]], now, showDetails: true });
assert.equal(finished.allFinished, true); assert.equal(finished.state, 'finished'); assert.equal(finished.classItem.id, 'past');
const redacted = buildNextClassWidgetSnapshot({ activities, now });
assert.equal(redacted.classItem.title, null); assert.equal(redacted.classItem.location, null);

const agenda = buildDayAgendaWidgetSnapshot({ activities, routines, events: [{ id: 'e', dateKey: '2026-12-01', time: '13:00', title: 'Dentista' }], now, showDetails: true });
assert.equal(agenda.items.find((item) => item.id === 'past').finished, true);
assert.equal(agenda.items.find((item) => item.id === 'done').finished, true);

(async () => {
  let toggles = 0; let updates = [];
  const executor = createWidgetDomainExecutor({
    getState: () => ({ routines, activities }),
    toggleRoutineCompletion: async () => { toggles += 1; return { ok: true, item: { completedDates: ['2026-12-01'] } }; },
    updateActivity: async (id, patch) => { updates.push([id, patch]); return true; },
    cancelNotification: async () => true,
    scheduleClassReminder: async () => ({ notificationId: null, status: 'disabled' }),
  });
  assert.equal((await executor(action)).ok, true); assert.equal(toggles, 1);
  const wrongDay = { ...action, kind: 'suspend-class', entityId: 'next', widgetType: 'next-class', dateKey: '2026-12-02' };
  assert.equal((await executor(wrongDay)).error, 'class-not-available');
  const suspendAction = { ...action, kind: 'suspend-class', entityId: 'next', widgetType: 'next-class' };
  const partialExecutor = createWidgetDomainExecutor({
    getState: () => ({ routines, activities }), toggleRoutineCompletion: async () => ({ ok: true }),
    updateActivity: async () => true, cancelNotification: async () => true,
    scheduleClassReminder: async () => ({ notificationId: null, status: 'error', notice: 'falló' }),
  });
  assert.deepEqual(await partialExecutor(suspendAction), { ok: false, error: 'reminder-reconciliation-failed', committed: true });
  const cancelExecutor = createWidgetDomainExecutor({
    getState: () => ({ routines, activities: [{ ...activities[1], notificationId: 'alarm-1' }] }),
    toggleRoutineCompletion: async () => ({ ok: true }), updateActivity: async () => true,
    cancelNotification: async () => false, scheduleClassReminder: async () => ({ status: 'scheduled' }),
  });
  assert.equal((await cancelExecutor(suspendAction)).error, 'notification-cancel-failed');
  console.log('widget-day-family-test: snapshots, privacy, actions, dates and finished states verified');
})().catch((error) => { console.error(error); process.exitCode = 1; });
