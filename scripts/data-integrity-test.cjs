const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src') + path.sep;
const disk = new Map();
const backend = {
  getItem: async (key) => disk.get(key) ?? null,
  setItem: async (key, value) => { disk.set(key, value); },
  removeItem: async (key) => { disk.delete(key); },
};
const originalLoad = Module._load;
Module._load = function (id, ...args) {
  return id === '@react-native-async-storage/async-storage' ? backend : originalLoad.call(this, id, ...args);
};
const loader = require.extensions['.js'];
require.extensions['.js'] = (mod, file) => {
  if (!file.startsWith(src)) return loader(mod, file);
  mod._compile(babel.transformFileSync(file, {
    babelrc: false, configFile: false, presets: ['babel-preset-expo'],
  }).code, file);
};
const storage = require('../src/services/storage');
const { KEYS } = storage;
const preferences = require('../src/services/preferences');

function eventEditor(overrides = {}) {
  const values = { title: ' Fixture ', notes: '', dateKey: '2027-01-01', time: '10:00', leadMinutes: 30 };
  const scope = { canSave: true, sheet: { mode: 'create', values }, colors: { accent: 'violet' },
    addEvent: async () => null, updateEvent: async () => false,
    categoryOf: () => ({ id: 'personal', color: 'blue' }), isPastDateTime: () => false,
    setSaving() {}, setNotice() {}, setSheet() {}, setSelected() {},
    syncEventAlarm: async () => ({ alarmNotificationId: null }),
    dropReminder: async () => {}, cancelAlarm: async () => {}, ...overrides,
  };
  scope.saveEventRecord = callback('services/eventRecords.js', 'saveEventRecord', { ...scope, ...require('../src/services/recordNotifications'), cancel: scope.cancelAlarm });
  return scope;
}

test('calendar schedules an event reminder only after saving its real identity', async () => {
  disk.clear();
  const scope = eventEditor({
    addEvent: async record => { const saved = { ...record, id: 'created' }; await storage.mutateCollection(KEYS.events, () => [saved]); return saved; },
    updateEvent: collectionUpdater(KEYS.events),
    syncEventReminder: async record => {
      assert.equal(record.id, 'created');
      assert.equal(JSON.parse(disk.get(KEYS.events))[0].id, 'created');
      return { notificationId: 'reminder' };
    },
  });
  await callback('screens/CalendarScreen.js', 'save', scope)();
  assert.equal(JSON.parse(disk.get(KEYS.events))[0].notificationId, 'reminder');
});

test('a failed event edit leaves existing notifications untouched and keeps the editor', async () => {
  const effects = [];
  const scope = eventEditor({ updateEvent: async () => false,
    syncEventReminder: async () => { effects.push('schedule'); return { notificationId: 'new' }; },
    setSheet: () => effects.push('close'),
  });
  scope.sheet = { ...scope.sheet, mode: 'edit', id: 'event' };
  await callback('screens/CalendarScreen.js', 'save', scope)();
  assert.deepEqual(effects, []);
});

test('failed calendar deletion preserves reminder and alarm', async () => {
  const effects = [];
  await callback('screens/CalendarScreen.js', 'confirmDelete', {
    confirmId: 'event', events: [{ id: 'event', notificationId: 'reminder', alarmNotificationId: 'alarm' }],
    removeEvent: async () => false, dropReminder: async () => effects.push('cancel-reminder'),
    cancelAlarm: async () => effects.push('cancel-alarm'), setConfirmId() {}, setNotice() {},
  })();
  assert.deepEqual(effects, []);
});

test('calendar deletion cancels the notification links of the committed record', async () => {
  disk.clear();
  disk.set(KEYS.events, JSON.stringify([{ id: 'event', notificationId: 'current-reminder', alarmNotificationId: 'current-alarm' }]));
  const cancelled = [];
  const removeEvent = callback('hooks/usePersistentCollection.js', 'remove', {
    commit: transform => storage.mutateCollection(KEYS.events, transform),
  });
  await callback('screens/CalendarScreen.js', 'confirmDelete', {
    confirmId: 'event', events: [{ id: 'event', notificationId: 'stale-reminder', alarmNotificationId: 'stale-alarm' }],
    removeEvent, dropReminder: async record => cancelled.push(record.notificationId),
    cancelAlarm: async id => cancelled.push(id), setConfirmId() {}, setNotice() {},
  })();
  assert.deepEqual(JSON.parse(disk.get(KEYS.events)), []);
  assert.deepEqual(cancelled.sort(), ['current-alarm', 'current-reminder']);
  assert.equal(await removeEvent('event'), false, 'remove retains its boolean result');
});

test('birthday deletion cancels the notification links of the committed record', async () => {
  disk.clear();
  disk.set(KEYS.birthdays, JSON.stringify([{ id: 'birthday', notificationId: 'current-reminder', alarmNotificationId: 'current-alarm' }]));
  const cancelled = [];
  const removeBirthday = callback('hooks/usePersistentCollection.js', 'remove', {
    commit: transform => storage.mutateCollection(KEYS.birthdays, transform),
  });
  const remove = callback('services/birthdays.js', 'deleteBirthdayRecord', {
    dropReminder: async record => cancelled.push(record.notificationId), cancelAlarm: async id => cancelled.push(id),
  });
  assert.equal(await remove({ id: 'birthday', birthdays: [{ id: 'birthday', notificationId: 'stale-reminder', alarmNotificationId: 'stale-alarm' }], removeBirthday }), true);
  assert.deepEqual(JSON.parse(disk.get(KEYS.birthdays)), []);
  assert.deepEqual(cancelled.sort(), ['current-alarm', 'current-reminder']);
});

test('event link failure cancels new notices and retry edits the already saved event', async () => {
  const cancelled = [];
  let creates = 0, linkable = false;
  const scope = eventEditor({
    addEvent: async record => { creates++; return { ...record, id: 'created' }; },
    updateEvent: async () => linkable,
    syncEventReminder: async () => ({ notificationId: 'reminder' }),
    syncEventAlarm: async () => ({ alarmNotificationId: 'alarm' }),
    cancelAlarm: async id => cancelled.push(id),
    setSheet: next => { scope.sheet = typeof next === 'function' ? next(scope.sheet) : next; },
  });
  await callback('screens/CalendarScreen.js', 'save', scope)();
  assert.equal(scope.sheet.id, 'created');
  assert.equal(scope.sheet.mode, 'edit');
  assert.deepEqual(cancelled.sort(), ['alarm', 'reminder']);
  linkable = true;
  await callback('screens/CalendarScreen.js', 'save', scope)();
  assert.equal(creates, 1);
  assert.equal(scope.sheet, null);
});

test('birthday edit failure preserves existing notices', async () => {
  const scheduled = [];
  const save = callback('services/birthdays.js', 'saveBirthdayRecord', {
    syncBirthdayReminder: async () => { scheduled.push('reminder'); return { notificationId: 'new' }; },
    syncBirthdayAlarm: async () => { scheduled.push('alarm'); return { alarmNotificationId: 'new-alarm' }; },
    cleanupUnlinkedNotifications: async () => {},
  });
  const result = await save({ mode: 'edit', id: 'birthday', values: { name: 'Fixture' }, updateBirthday: async () => false });
  assert.equal(result.status, 'write-failed');
  assert.deepEqual(scheduled, []);
});

test('birthday deletion failure preserves existing notices', async () => {
  const cancelled = [];
  const remove = callback('services/birthdays.js', 'deleteBirthdayRecord', {
    dropReminder: async () => cancelled.push('reminder'), cancelAlarm: async () => cancelled.push('alarm'),
  });
  assert.equal(await remove({ id: 'b', birthdays: [{ id: 'b', notificationId: 'r', alarmNotificationId: 'a' }], removeBirthday: async () => false }), false);
  assert.deepEqual(cancelled, []);
});

test('birthday editor retains saved identity after a notification link failure', async () => {
  const scope = { canSave: true, saving: false, sheet: { mode: 'create', values: { name: 'Fixture' } },
    setSaving() {}, setNotice() {}, addBirthday() {}, updateBirthday() {},
    saveBirthdayRecord: async () => ({ status: 'link-failed', savedId: 'saved-birthday' }),
    setSheet: next => { scope.sheet = typeof next === 'function' ? next(scope.sheet) : next; },
  };
  await callback('screens/BirthdaysScreen.js', 'save', scope)();
  assert.equal(scope.sheet?.id, 'saved-birthday');
  assert.equal(scope.sheet?.mode, 'edit');
});

test('class suspension merges with dates committed after the screen snapshot', async () => {
  disk.clear();
  disk.set(KEYS.activities, JSON.stringify([{ id: 'class', suspended: { '2026-12-06': true } }]));
  const toggle = callback('screens/ScheduleScreen.js', 'toggleSuspend', {
    updateActivity: (id, patch) => storage.mutateCollection(KEYS.activities, rows => rows.map(row => ({ ...row, ...(typeof patch === 'function' ? patch(row) : patch) }))),
    syncClassReminder: async () => ({ notificationId: null }), cancelAlarm: async () => {},
    warningHaptic() {}, setNotice() {},
  });
  await toggle({ id: 'class', suspended: {} }, '2026-12-05');
  assert.deepEqual(JSON.parse(disk.get(KEYS.activities))[0].suspended, { '2026-12-06': true, '2026-12-05': true });
});

function collectionUpdater(key) {
  return callback('hooks/usePersistentCollection.js', 'update', { commit: transform => storage.mutateCollection(key, transform) });
}

test('class suspension ignores a late alarm after a newer toggle is already linked', async () => {
  disk.clear();
  disk.set(KEYS.activities, JSON.stringify([{ id: 'class', day: 0, start: '09:00', leadMinutes: 15,
    suspended: { '2026-12-14': true }, notificationId: 'old' }]));
  const completions = [], cancelled = [];
  const toggle = callback('screens/ScheduleScreen.js', 'toggleSuspend', {
    updateActivity: collectionUpdater(KEYS.activities),
    syncClassReminder: activity => new Promise(resolve => completions.push({ activity, resolve })),
    cancelAlarm: async id => cancelled.push(id), warningHaptic() {}, setNotice() {},
  });
  const first = toggle({ id: 'class' }, '2026-12-07');
  await new Promise(resolve => setImmediate(resolve));
  const second = toggle({ id: 'class' }, '2026-12-07');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(completions[0].activity.suspended['2026-12-07'], true);
  assert.equal(completions[1].activity.suspended['2026-12-07'], undefined);
  completions[1].resolve({ notificationId: 'reactivated' });
  await second;
  assert.equal(JSON.parse(disk.get(KEYS.activities))[0].notificationId, 'reactivated');
  completions[0].resolve({ notificationId: 'stale-suspended' });
  await first;
  const [stored] = JSON.parse(disk.get(KEYS.activities));
  assert.deepEqual(stored.suspended, { '2026-12-14': true });
  assert.equal(stored.notificationId, 'reactivated');
  assert.deepEqual(cancelled, ['stale-suspended']);
});

test('a conditional collection patch can decline a stale update without writing', async () => {
  disk.clear();
  const raw = '[ { "id": "event", "title": "Newer" } ]';
  disk.set(KEYS.events, raw);
  assert.equal(await collectionUpdater(KEYS.events)('event', () => null), false);
  assert.equal(disk.get(KEYS.events), raw);
});

test('event notification completion cannot overwrite a newer event edit', async () => {
  disk.clear();
  const cancelled = [];
  let release;
  const scheduled = new Promise(resolve => { release = resolve; });
  const scope = eventEditor({
    addEvent: async record => { const saved = { ...record, id: 'created' }; await storage.mutateCollection(KEYS.events, () => [saved]); return saved; },
    updateEvent: collectionUpdater(KEYS.events),
    syncEventReminder: () => scheduled,
    cancelAlarm: async id => cancelled.push(id),
  });
  const saving = callback('screens/CalendarScreen.js', 'save', scope)();
  await new Promise(resolve => setImmediate(resolve));
  await scope.updateEvent('created', { title: 'Newer', notificationId: 'newer-reminder' });
  release({ notificationId: 'stale-reminder' });
  await saving;
  const [stored] = JSON.parse(disk.get(KEYS.events));
  assert.equal(stored.title, 'Newer');
  assert.equal(stored.notificationId, 'newer-reminder');
  assert.deepEqual(cancelled, ['stale-reminder']);
});

function restoreFixture(preferenceCoordinators, overrides = {}) {
  const scope = { ...storage, ...require('../src/services/backupRestore'), ...preferences,
    routines: { runExclusive: op => op({ items: [], setSnapshot() {} }) },
    settings: { displayName: 'stale', reduceMotion: false }, preferenceCoordinators,
    setSettings() {}, setUserNameState() {}, setTabConfigState() {},
    Notif: { cancel: async () => true },
    resyncReminders: async () => ({ eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [], failures: [] }),
    ...overrides,
  };
  for (const name of ['activities', 'events', 'birthdays', 'notes', 'habits', 'expenses']) {
    scope[name] = { items: [], replaceAll() {} };
  }
  return callback('context/AppDataContext.js', 'restoreBackup', scope);
}

test('restore waits for a pending preference write and merges the confirmed settings', async () => {
  disk.clear();
  let release;
  const coordinator = preferences.createPreferenceCoordinator({
    initialValue: { displayName: 'old', reduceMotion: false }, publish() {},
    persist: value => new Promise(resolve => { release = async () => resolve(await storage.saveValue(KEYS.settings, value)); }),
  });
  const pending = coordinator.update({ displayName: 'current', reduceMotion: true });
  await new Promise(resolve => setImmediate(resolve));
  const restore = restoreFixture({ settings: coordinator })({ notes: [], settings: { career: 'restored' } });
  restore.catch(() => {});
  await new Promise(resolve => setImmediate(resolve));
  await release();
  await Promise.all([pending, restore]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.settings)), { displayName: 'current', reduceMotion: true, career: 'restored' });
  assert.deepEqual(coordinator.getSnapshot().confirmed, JSON.parse(disk.get(KEYS.settings)));
});

test('preference edits queued during restore apply to the restored value', async () => {
  disk.clear();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const coordinator = preferences.createPreferenceCoordinator({
    initialValue: { displayName: 'old', reduceMotion: false }, publish() {},
    persist: value => storage.saveValue(KEYS.settings, value),
  });
  const restore = restoreFixture({ settings: coordinator }, {
    persistRestoreSnapshot: async entries => { await gate; return storage.persistRestoreSnapshot(entries); },
  })({ notes: [], settings: { displayName: 'restored', career: 'fixture' } });
  restore.catch(() => {});
  await new Promise(resolve => setImmediate(resolve));
  const edit = coordinator.update(current => ({ ...current, reduceMotion: true }));
  release();
  await Promise.all([restore, edit]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.settings)), { displayName: 'restored', reduceMotion: true, career: 'fixture' });
  assert.deepEqual(coordinator.getSnapshot().confirmed, JSON.parse(disk.get(KEYS.settings)));
});

test('restore accepts the Settings payload including preferences and omitted legacy domains', async () => {
  disk.clear();
  const coordinator = preferences.createPreferenceCoordinator({ initialValue: {}, persist: async () => true, publish() {} });
  const result = await restoreFixture({ settings: coordinator })({
    notes: [{ id: 'restored-note', title: 'Fixture' }], routines: undefined,
    settings: { reduceMotion: true }, userName: undefined, tabConfig: undefined,
  });
  assert.equal(result.dataRestored, true);
  assert.equal(JSON.parse(disk.get(KEYS.notes))[0].id, 'restored-note');
  assert.equal(JSON.parse(disk.get(KEYS.settings)).reduceMotion, true);
});

test('preference patches on both sides of restore publication preserve both edits', async () => {
  disk.clear();
  let releaseWrite, releaseNotifications;
  const writing = new Promise(resolve => { releaseWrite = resolve; });
  const notifications = new Promise(resolve => { releaseNotifications = resolve; });
  const coordinator = preferences.createPreferenceCoordinator({
    initialValue: { displayName: 'old', reduceMotion: false }, publish() {},
    persist: value => storage.saveValue(KEYS.settings, value),
  });
  const restore = restoreFixture({ settings: coordinator }, {
    persistRestoreSnapshot: async entries => { await writing; return storage.persistRestoreSnapshot(entries); },
    resyncReminders: async () => { await notifications; return { eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [], failures: [] }; },
  })({ notes: [], settings: { displayName: 'restored' } });
  await new Promise(resolve => setImmediate(resolve));
  const first = coordinator.update(current => ({ ...current, reduceMotion: true }));
  releaseWrite();
  await new Promise(resolve => setImmediate(resolve));
  const second = coordinator.update(current => ({ ...current, career: 'edited' }));
  releaseNotifications();
  await Promise.all([restore, first, second]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.settings)), { displayName: 'restored', reduceMotion: true, career: 'edited' });
});

test('invalid restore preferences do not write domains and do not poison the preference queue', async () => {
  disk.clear();
  disk.set(KEYS.notes, '[{"id":"existing","title":"Fixture"}]');
  const coordinator = preferences.createPreferenceCoordinator({ initialValue: {}, publish() {}, persist: value => storage.saveValue(KEYS.settings, value) });
  await assert.rejects(restoreFixture({ settings: coordinator })({ notes: [], settings: { privacyEnabled: 'false' } }), /RESTORE_INVALID_SNAPSHOT/);
  assert.equal(JSON.parse(disk.get(KEYS.notes))[0].id, 'existing');
  assert.equal((await coordinator.update({ reduceMotion: true })).ok, true);
});

test('preference writes cannot bypass an unresolved restore journal', async (t) => {
  t.mock.method(console, 'warn', () => {});
  disk.clear();
  const file = require.resolve('../src/services/storage');
  delete require.cache[file];
  const recoveringStorage = require(file);
  disk.set('@nexusday/v1/restore_journal', '{');
  disk.set(KEYS.settings, '{"reduceMotion":false}');
  try {
    assert.equal(await recoveringStorage.saveValue(KEYS.settings, { reduceMotion: true }), false);
    assert.equal(disk.get(KEYS.settings), '{"reduceMotion":false}');
  } finally { disk.clear(); delete require.cache[file]; }
});

test('a queued preference edit fails during restore recovery and can retry after recovery', async (t) => {
  t.mock.method(console, 'warn', () => {});
  disk.clear();
  const file = require.resolve('../src/services/storage');
  delete require.cache[file];
  const recoveringStorage = require(file);
  const remove = backend.removeItem;
  const journal = '@nexusday/v1/restore_journal';
  let blocked = true;
  backend.removeItem = async key => {
    if (key === journal && blocked) throw new Error('synthetic-journal-failure');
    return remove(key);
  };
  disk.set(KEYS.settings, '{"reduceMotion":false}');
  const coordinator = preferences.createPreferenceCoordinator({ initialValue: { reduceMotion: false }, publish() {},
    persist: value => recoveringStorage.saveValue(KEYS.settings, value),
  });
  try {
    const restore = preferences.withPreferenceLock(() => recoveringStorage.persistRestoreSnapshot([
      { key: KEYS.settings, value: '{"reduceMotion":true}' },
    ]));
    const edit = coordinator.update({ reduceMotion: true });
    const [restoreResult, editResult] = await Promise.allSettled([restore, edit]);
    assert.equal(restoreResult.reason.code, 'RESTORE_RECOVERY_REQUIRED');
    assert.equal(editResult.value.ok, false);
    assert.equal(coordinator.getSnapshot().confirmed.reduceMotion, false);
    assert.equal(disk.has(journal), true);
    blocked = false;
    await recoveringStorage.loadJSON(KEYS.notes);
    assert.equal(disk.has(journal), false);
    assert.equal((await coordinator.retry()).ok, true);
    assert.equal(JSON.parse(disk.get(KEYS.settings)).reduceMotion, true);
  } finally { backend.removeItem = remove; disk.clear(); delete require.cache[file]; }
});

test('restore keeps name and navigation coordinators aligned with stored preferences', async () => {
  disk.clear();
  const { normalizeTabConfig } = require('../src/services/tabs');
  const coordinators = Object.fromEntries(['userName', 'tabConfig'].map(name => [name,
    preferences.createPreferenceCoordinator({ initialValue: null, publish() {}, persist: value => storage.saveValue(KEYS[name], value) }),
  ]));
  const result = await restoreFixture(coordinators, { normalizeTabConfig })({ notes: [],
    userName: '  Fixture  ', tabConfig: { order: ['Notas', 'Inicio', 'Agenda'], hidden: [] },
  });
  assert.equal(result.dataRestored, true);
  assert.equal(JSON.parse(disk.get(KEYS.userName)), 'Fixture');
  for (const name of ['userName', 'tabConfig']) assert.deepEqual(coordinators[name].getSnapshot().confirmed, JSON.parse(disk.get(KEYS[name])));
});

test('retrying a failed preference patch during restore preserves restored fields', async () => {
  disk.clear();
  let writable = false, release;
  const gate = new Promise(resolve => { release = resolve; });
  const coordinator = preferences.createPreferenceCoordinator({ initialValue: { displayName: 'old', reduceMotion: false }, publish() {},
    persist: value => writable ? storage.saveValue(KEYS.settings, value) : Promise.resolve(false),
  });
  assert.equal((await coordinator.update(current => ({ ...current, reduceMotion: true }))).ok, false);
  const restore = restoreFixture({ settings: coordinator }, {
    persistRestoreSnapshot: async entries => { await gate; return storage.persistRestoreSnapshot(entries); },
  })({ notes: [], settings: { displayName: 'restored' } });
  await new Promise(resolve => setImmediate(resolve));
  writable = true;
  const retry = coordinator.retry();
  release();
  await Promise.all([restore, retry]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.settings)), { displayName: 'restored', reduceMotion: true });
});

test('primary navigation keeps three destinations and accepts legacy four-tab preferences', () => {
  const { visibleTabs } = require('../src/services/tabs');
  const { tabByName } = require('../src/navigation/tabMetadata');
  assert.deepEqual(visibleTabs({ order: ['Nex AI', 'Inicio', 'Notas', 'Agenda'], hidden: [] }), ['Inicio', 'Notas', 'Agenda']);
  assert.equal(tabByName('Nex AI').name, 'Nex AI');
  assert.equal(tabByName('Hábitos').name, 'Hábitos');
  assert.equal(tabByName('Cumpleaños').name, 'Cumpleaños');
});

test('routine hydration retries a failed read without claiming an empty collection is ready', async () => {
  const { createRoutineRepository } = require('../src/services/routines');
  let readable = false;
  const repo = createRoutineRepository({
    read: async () => {
      if (!readable) throw Object.assign(new Error('fixture'), { code: 'RESTORE_RECOVERY_REQUIRED' });
      return [{ id: 'recovered', name: 'Fixture', weekdays: [0] }];
    },
    write: async () => {}, createId: () => 'new',
  });
  assert.equal((await repo.hydrate()).ok, false);
  assert.equal((await repo.hydrate()).ok, false);
  readable = true;
  assert.equal((await repo.hydrate()).ok, true);
  assert.equal(repo.getSnapshot().items[0].id, 'recovered');
  assert.equal(repo.getSnapshot().recoveryError, false);
  assert.equal(repo.getSnapshot().restoreRecoveryError, false);
});

test('saving a routine editor preserves a completion added after opening the form', async () => {
  const { createRoutineRepository } = require('../src/services/routines');
  const initial = { id: 'edit', name: 'Fixture', weekdays: [0], completedDates: [] };
  const repo = createRoutineRepository({ read: async () => [initial], write: async () => {}, createId: () => 'new' });
  await repo.hydrate();
  await repo.toggleCompletion('edit', '2026-11-30', true);
  const save = callback('screens/RoutinesScreen.js', 'save', {
    routinesBusy: false, savingRef: { current: false }, form: { ...initial, name: 'Edited' },
    routines: repo.getSnapshot().items, updateRoutine: repo.update,
    syncRoutineAlarm: async () => ({ status: 'disabled', alarmNotificationId: null }),
    setForm() {}, setNotice() {},
  });
  await save();
  assert.equal(repo.getSnapshot().items[0].name, 'Edited');
  assert.deepEqual(repo.getSnapshot().items[0].completedDates, ['2026-11-30']);
});

test('failed habit completion keeps its reminder and never signals success', async () => {
  const effects = [];
  const toggle = callback('screens/HabitsScreen.js', 'toggleDay', {
    today: '2026-12-03', updateHabit: async () => false,
    dropReminder: () => effects.push('cancel'), successHaptic: () => effects.push('success'),
    setNotice: value => effects.push(value),
  });
  await toggle({ id: 'habit', marks: [], notificationId: 'reminder' }, '2026-12-03');
  assert.equal(effects.includes('cancel'), false);
  assert.equal(effects.includes('success'), false);
  assert.equal(effects.length, 1);
});

test('habit reminder preferences must persist before scheduling and failed links are cancelled', async () => {
  const effects = [];
  let writes = 0;
  let allowPreference = false;
  const choose = callback('screens/HabitsScreen.js', 'chooseReminder', {
    habits: [{ id: 'habit', notificationId: 'old' }], reminderId: 'habit',
    updateHabit: async () => { writes++; return allowPreference && writes === 1; },
    syncHabitReminder: async () => { effects.push('schedule'); return { status: 'scheduled', notificationId: 'new' }; },
    dropReminder: async item => effects.push(`cancel:${item.notificationId}`),
    setNotice() {},
  });
  await choose('09:00');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(effects, []);
  writes = 0;
  allowPreference = true;
  await choose('09:00');
  assert.deepEqual(effects, ['schedule', 'cancel:new']);
});

test('habit edits merge with the current stored marks instead of a stale screen snapshot', async () => {
  disk.set(KEYS.habits, JSON.stringify([{ id: 'habit', marks: ['2026-12-02'] }]));
  const toggle = callback('screens/HabitsScreen.js', 'toggleDay', {
    today: '2026-12-03',
    updateHabit: (id, patch) => storage.mutateCollection(KEYS.habits, rows => rows.map(row => ({
      ...row, ...(typeof patch === 'function' ? patch(row) : patch),
    }))),
    dropReminder: async () => {}, successHaptic() {}, setNotice() {},
  });
  await toggle({ id: 'habit', marks: [] }, '2026-12-01');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(JSON.parse(disk.get(KEYS.habits))[0].marks, ['2026-12-01', '2026-12-02']);
});

test('restoring both reminder and alarm preserves both confirmed notification links', async () => {
  disk.clear();
  const scope = { ...storage, ...require('../src/services/backupRestore'), ...preferences,
    routines: { runExclusive: op => op({ items: [], setSnapshot() {} }) },
    settings: {}, resyncReminders: async () => ({
      eventPatches: [{ id: 'event', notificationId: 'reminder' }],
      eventAlarmPatches: [{ id: 'event', alarmNotificationId: 'alarm' }],
      birthdayPatches: [], habitPatches: [], activityPatches: [], failures: [],
    }),
  };
  for (const name of ['activities', 'events', 'birthdays', 'notes', 'habits', 'expenses']) {
    scope[name] = { items: [], replaceAll() {} };
  }
  const result = await callback('context/AppDataContext.js', 'restoreBackup', scope)({
    events: [{ id: 'event', title: 'Fixture', dateKey: '2027-01-01', time: '12:00' }],
  });
  assert.equal(result.notificationsRecreated, true);
  const [event] = JSON.parse(disk.get(KEYS.events));
  assert.equal(event.notificationId, 'reminder');
  assert.equal(event.alarmNotificationId, 'alarm');
});

test('UI and headless share confirmed routine writes; duplicate completion converges', async () => {
  disk.set(KEYS.routines, JSON.stringify([{ id: 'shared', name: 'Fixture', weekdays: [1], completedDates: [] }]));
  const { routineStore: ui } = require('../src/services/routineStore');
  const { routineStore: headless } = require('../src/services/routineStore');
  assert.equal(ui, headless);
  await ui.hydrate();
  const results = await Promise.all([
    headless.toggleCompletion('shared', '2026-12-01', true),
    headless.toggleCompletion('shared', '2026-12-01', true),
    ui.update('shared', { name: 'Renamed' }),
  ]);
  assert.ok(results.every(result => result.ok));
  assert.deepEqual(JSON.parse(disk.get(KEYS.routines))[0].completedDates, ['2026-12-01']);
  assert.equal(ui.getSnapshot().items[0].name, 'Renamed');
  const originalWrite = backend.setItem;
  backend.setItem = async () => { throw new Error('fixture-write-failure'); };
  try {
    assert.equal((await headless.toggleCompletion('shared', '2026-12-01', false)).ok, false);
    assert.deepEqual(ui.getSnapshot().items[0].completedDates, ['2026-12-01']);
  } finally { backend.setItem = originalWrite; }
});

test('suspension retry repairs reminder reconciliation after the date was persisted', async () => {
  const { createWidgetDomainExecutor } = require('../src/services/widgetDomainActions');
  let activity = { id: 'class', day: 1, suspended: {} };
  let calls = 0;
  const execute = createWidgetDomainExecutor({
    getState: () => ({ activities: [activity], routines: [] }),
    updateActivity: async (id, patch) => { activity = { ...activity, ...patch }; return true; },
    cancelNotification: async () => true,
    scheduleClassReminder: async () => ++calls === 1
      ? { status: 'error', notificationId: null }
      : { status: 'scheduled', notificationId: 'fixture-notification' },
  });
  const action = { kind: 'suspend-class', entityId: 'class', dateKey: '2026-12-01' };
  assert.equal((await execute(action)).ok, false);
  assert.equal(activity.suspended['2026-12-01'], true);
  assert.equal((await execute(action)).ok, true);
  assert.equal(calls, 2);
  assert.equal(activity.notificationId, 'fixture-notification');
});

// Exercise screen/provider callbacks without mounting native controls in Node.
function callback(file, binding, scope) {
  const source = fs.readFileSync(path.join(src, file), 'utf8');
  const ast = babel.parseSync(source, { configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
  let fn;
  babel.traverse(ast, { FunctionDeclaration(p) { if (p.node.id?.name === binding) fn = p.node; }, VariableDeclarator(p) {
    if (p.node.id.name !== binding) return;
    const init = p.node.init;
    fn = init.type === 'CallExpression' ? init.arguments[0] : init;
  } });
  return Function(...Object.keys(scope), 'return (' + source.slice(fn.start, fn.end) + ')')(...Object.values(scope));
}

test('reminder startup survives a provider rerender during its grace period', async () => {
  const source = fs.readFileSync(path.join(src, 'context/AppDataContext.js'), 'utf8');
  const ast = babel.parseSync(source, { configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
  let effectNode;
  babel.traverse(ast, { CallExpression(p) {
    if (p.node.callee.name === 'useEffect' && source.slice(p.node.start, p.node.end).includes('resyncedOnce.current')) effectNode = p.node;
  } });
  const timers = new Set();
  const calls = [];
  const collections = Object.fromEntries(['events', 'birthdays', 'notes', 'habits', 'activities', 'routines'].map(name => [name, {
    items: [], update: async () => true,
  }]));
  const scope = { ...collections, allCollectionsHydrated: true, permission: { granted: true },
    resyncedOnce: { current: false }, pendingRef: { current: {} },
    reminderCollectionsRef: { current: collections },
    setTimeout: fn => { timers.add(fn); return fn; }, clearTimeout: fn => timers.delete(fn),
    resyncReminders: async () => { calls.push('resync'); return {
      eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [],
    }; },
    Notif: { cancel: async () => {}, cancelAlarm: async () => {} },
  };
  const evaluate = node => Function(...Object.keys(scope), 'return (' + source.slice(node.start, node.end) + ')')(...Object.values(scope));
  let deps = evaluate(effectNode.arguments[1]);
  let cleanup = evaluate(effectNode.arguments[0])();
  // React creates new collection wrapper objects on an unrelated provider render.
  for (const name of Object.keys(collections)) scope[name] = { ...scope[name] };
  const nextDeps = evaluate(effectNode.arguments[1]);
  if (deps.some((value, index) => !Object.is(value, nextDeps[index]))) {
    cleanup?.();
    cleanup = evaluate(effectNode.arguments[0])();
  }
  for (const timer of timers) timer();
  await new Promise(resolve => setImmediate(resolve));
  cleanup?.();
  assert.deepEqual(calls, ['resync']);
});

test('interrupted replay and historical incomplete flag preserve all seven collections', async () => {
  const file = 'context/AppDataContext.js';
  const keys = ['activities','events','birthdays','notes','habits','expenses','routines'].map(k => KEYS[k]);
  const original = '[{"id":"fixture"}]';
  keys.forEach(k => disk.set(k, original));
  disk.set(KEYS.onboarding, 'true');
  const context = Object.fromEntries(keys.map(key => [key.split('/').pop(), { replaceAll() {} }]));
  context.routines = { runExclusive: op => op({ setSnapshot() {} }) };
  const scope = { ...storage, setTutorial() {}, tutorial: { replay: false },
    clearAllData: callback(file, 'clearAllData', { ...storage, ...context }) };
  callback(file, 'replayTutorial', scope)();
  await new Promise(resolve => setImmediate(resolve));
  // Restart loses the in-memory replay flag. An older installation may also have stored false.
  if (!(await storage.loadValue(KEYS.onboarding, false))) await callback(file, 'finishTutorial', scope)();
  for (const k of keys) assert.equal(disk.get(k), original);
  disk.delete(KEYS.onboarding);
  await callback(file, 'finishTutorial', scope)();
  for (const k of keys) assert.equal(disk.get(k), original);
  assert.equal(disk.get(KEYS.onboarding), 'true');
});

test('startup reconciliation cancels newly scheduled reminders if its effect is disposed', async () => {
  const source = fs.readFileSync(path.join(src, 'context/AppDataContext.js'), 'utf8');
  const ast = babel.parseSync(source, { configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
  let effect;
  babel.traverse(ast, { CallExpression(p) {
    if (p.node.callee.name === 'useEffect' && source.slice(p.node.start, p.node.end).includes('resyncedOnce.current')) effect = p.node.arguments[0];
  } });
  let timer, release;
  const scheduled = new Promise(resolve => { release = resolve; });
  const cancelled = [], linked = [];
  const collections = Object.fromEntries(['events', 'birthdays', 'notes', 'habits', 'activities', 'routines'].map(name => [name, {
    update: async id => { linked.push(id); return true; },
  }]));
  const scope = { allCollectionsHydrated: true, permission: { granted: true }, resyncedOnce: { current: false },
    pendingRef: { current: {} }, reminderCollectionsRef: { current: collections },
    setTimeout: fn => { timer = fn; }, clearTimeout() {}, resyncReminders: () => scheduled,
    Notif: { cancel: async id => cancelled.push(id), cancelAlarm: async id => cancelled.push(id) },
  };
  const cleanup = Function(...Object.keys(scope), `return (${source.slice(effect.start, effect.end)})`)(...Object.values(scope))();
  timer();
  cleanup();
  release({ eventPatches: [{ id: 'e', notificationId: 'event' }], birthdayPatches: [], habitPatches: [],
    noteAlarmPatches: [{ id: 'n', alarmNotificationId: 'note' }], routinePatches: [{ id: 'r', alarmNotificationId: 'routine' }] });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(linked, []);
  assert.deepEqual(cancelled.sort(), ['event', 'note', 'routine']);
});

for (const [raw, code] of [['{', 'INVALID_JSON'], ['null', 'INCOMPATIBLE_COLLECTION'], ['[null]', 'INCOMPATIBLE_COLLECTION'],
  ['[{}]', 'INCOMPATIBLE_COLLECTION'], ['[{"id":"x"},{"id":"x"}]', 'INCOMPATIBLE_COLLECTION']]) {
  test('preserves unreadable collection: ' + raw, async () => {
    disk.set(KEYS.notes, raw);
    await assert.rejects(storage.loadJSON(KEYS.notes), { code });
    assert.equal(disk.get(KEYS.notes), raw);
  });
}

test('read failures stay distinct from missing and successful reads', async () => {
  disk.delete(KEYS.notes);
  assert.equal(await storage.loadJSON(KEYS.notes, null), null);
  const legacy = '@appmobile/v1/notes';
  disk.set(legacy, '[{"id":"legacy","extra":5}]');
  assert.deepEqual(await storage.loadJSON(KEYS.notes), [{ id: 'legacy', extra: 5 }]);
  const read = backend.getItem;
  backend.getItem = async () => { throw Error('fixture'); };
  try { await assert.rejects(storage.loadJSON(KEYS.notes), { code: 'COLLECTION_READ_FAILED' }); }
  finally { backend.getItem = read; disk.delete(legacy); }
});

test('failed note save keeps the editor, its take and the previous media', async () => {
  const old = { uri: 'fixture:old' };
  const take = { uri: 'fixture:new' };
  let draft = { mode: 'edit', id: 'n', original: { audio: old, attachment: old },
    values: { title: 'Fixture', body: '', audio: old, attachment: null } };
  const effects = [];
  const scope = { sheet: draft, hasContent: true, importing: false, saving: false, savingRef: { current: false },
    NOTE_KINDS: { checklist: 'checklist' }, recorderRef: { current: { finishTake: async () => take } },
    updateNote: async () => false, setSaving() {}, setConfirmDiscard() {}, setPickError() {},
    setValue: patch => Object.assign(draft.values, patch), setSheet: next => { draft = next; },
    removeFile: () => effects.push('remove'), deleteRecording: () => effects.push('delete'),
    successHaptic: () => effects.push('success') };
  await callback('screens/NotesScreen.js', 'save', scope)();
  assert.deepEqual(effects, []);
  assert.equal(draft.values.audio, take);
  assert.equal(draft.values.title, 'Fixture');
  let release;
  const written = new Promise(resolve => { release = resolve; });
  scope.recorderRef.current.finishTake = async () => null;
  scope.updateNote = async (_id, record) => {
    assert.equal(record.audio.uri, take.uri);
    return written;
  };
  const retry = callback('screens/NotesScreen.js', 'save', scope)();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(effects, []);
  assert.ok(draft);
  release(true);
  await retry;
  assert.deepEqual(effects, ['delete', 'remove', 'success']);
  assert.equal(draft, null);
});


test('ordered edits survive an intervening write failure and publish only confirmed snapshots', async () => {
  disk.set(KEYS.notes, '[]');
  const published = [];
  const unsubscribe = storage.subscribeCollection(KEYS.notes, rows => published.push(rows.map(row => row.id)));
  const write = backend.setItem;
  backend.setItem = async (key, value) => {
    if (value.includes('"rejected"')) throw Error('synthetic failure');
    await new Promise(resolve => setImmediate(resolve));
    await write(key, value);
  };
  try {
    const append = id => storage.mutateCollection(KEYS.notes, rows => [...rows, { id }]);
    const writes = await Promise.allSettled(['first', 'rejected', 'last'].map(append));
    assert.deepEqual(writes.map(task => task.status), ['fulfilled', 'rejected', 'fulfilled']);
    assert.deepEqual(JSON.parse(disk.get(KEYS.notes)), [{ id: 'first' }, { id: 'last' }]);
    assert.deepEqual(published, [['first'], ['first', 'last']]);
  } finally { unsubscribe(); backend.setItem = write; }
});

test('journal rollback precedes hydration and a subsequent edit uses recovered data', async () => {
  const file = require.resolve('../src/services/storage');
  delete require.cache[file];
  const reboot = require(file);
  const journal = '@nexusday/v1/restore_journal';
  disk.set(KEYS.notes, '[{"id":"partial"}]');
  disk.set(journal, JSON.stringify({ version: 1, status: 'prepared',
    originals: [{ key: KEYS.notes, value: '[{"id":"original"}]' }] }));
  assert.deepEqual(await reboot.loadJSON(KEYS.notes), [{ id: 'original' }]);
  assert.equal(disk.has(journal), false);
  await reboot.mutateCollection(KEYS.notes, rows => [...rows, { id: 'new' }]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.notes)), [{ id: 'original' }, { id: 'new' }]);
  delete require.cache[file];
  const blocked = require(file);
  disk.set(journal, '{');
  const before = disk.get(KEYS.notes);
  await assert.rejects(blocked.mutateCollection(KEYS.notes, () => []), { code: 'RESTORE_RECOVERY_REQUIRED' });
  assert.equal(disk.get(KEYS.notes), before);
  assert.equal(disk.get(journal), '{');
  disk.delete(journal);
});

test('an active recording that cannot be finalized is a save failure', async () => {
  const finish = callback('hooks/useRecorder.js', 'finishTake', {
    starting: { current: false }, saving: { current: false }, recorderRef: { current: {} },
    recorderSnapshot: () => ({ isRecording: true }), stopAndSave: async () => null,
  });
  await assert.rejects(finish());
});

test('a recording still being imported cannot be mistaken for an empty take', async () => {
  const finish = callback('hooks/useRecorder.js', 'finishTake', {
    starting: { current: false }, saving: { current: true }, recorderRef: { current: {} },
    recorderSnapshot: () => ({ isRecording: false }),
  });
  await assert.rejects(finish());
});

test('fresh install completes empty and hydration does not rewrite a legacy collection', async () => {
  const file = 'context/AppDataContext.js';
  const keys = ['activities','events','birthdays','notes','habits','expenses','routines'].map(k => KEYS[k]);
  disk.clear();
  const scope = { ...storage, setTutorial() {}, tutorial: { replay: false } };
  await callback(file, 'finishTutorial', scope)();
  for (const key of keys) {
    assert.equal(await storage.loadJSON(key, null), null);
    assert.equal(disk.has(key), false);
  }
  const raw = '[ { "id": "older", "futureField": 17 } ]';
  disk.set('@appmobile/v1/notes', raw);
  assert.deepEqual(await storage.loadJSON(KEYS.notes), [{ id: 'older', futureField: 17 }]);
  assert.equal(disk.get('@appmobile/v1/notes'), raw);
  assert.equal(disk.has(KEYS.notes), false);
});

test('a partial ND-02 restore preserves an edit queued before it and accepts the next edit', async () => {
  disk.clear();
  disk.set(KEYS.notes, '[{"id":"one","title":"synthetic"}]');
  const scope = { ...storage, ...require('../src/services/backupRestore'), ...preferences,
    routines: { runExclusive: op => op({ items: [], setSnapshot() {} }) },
    settings: {}, resyncReminders: async () => ({
      eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [], failures: [],
    }),
  };
  for (const name of ['activities','events','birthdays','notes','habits','expenses']) {
    scope[name] = { items: [], replaceAll() {} };
  }
  const append = id => storage.mutateCollection(KEYS.notes, rows => [...rows, { id, title: 'synthetic' }]);
  const first = append('two');
  const restore = callback('context/AppDataContext.js', 'restoreBackup', scope)({ events: [] });
  const last = append('three');
  await Promise.all([first, restore, last]);
  assert.deepEqual(JSON.parse(disk.get(KEYS.notes)).map(row => row.id), ['one', 'two', 'three']);
});
