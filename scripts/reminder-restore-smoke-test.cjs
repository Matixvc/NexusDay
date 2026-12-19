const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const Module = require('node:module');

const defaultLoader = require.extensions['.js'];
const projectSource = `${path.resolve(__dirname, '..', 'src')}${path.sep}`;
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(projectSource)) return defaultLoader(module, filename);
  const source = fs.readFileSync(filename, 'utf8');
  const result = babel.transformSync(source, {
    filename,
    babelrc: false,
    configFile: false,
    presets: [require.resolve('babel-preset-expo')],
  });
  module._compile(result.code, filename);
};

const notificationsPath = require.resolve('../src/services/notifications');
const cancelled = [];
let alarmResult = { status: 'denied', canAskAgain: false, precision: 'approximate' };
let reminderResult = { status: 'denied', canAskAgain: false };
let scheduledReminders = [];
let scheduledAlarms = [];
let inventoryAvailable = true;
require.cache[notificationsPath] = new Module(notificationsPath);
require.cache[notificationsPath].filename = notificationsPath;
require.cache[notificationsPath].loaded = true;
require.cache[notificationsPath].exports = {
  cancel: async (id) => { if (id) cancelled.push(id); return true; },
  scheduleAt: async () => typeof reminderResult === 'function' ? reminderResult() : reminderResult,
  scheduleAlarm: async () => typeof alarmResult === 'function' ? alarmResult() : alarmResult,
  getScheduledNotifications: async () => inventoryAvailable ? [...scheduledReminders, ...scheduledAlarms] : null,
  getScheduledAlarms: async () => scheduledAlarms,
  scheduleYearly: async () => typeof reminderResult === 'function' ? reminderResult() : reminderResult,
};

const { nextClassAlarmOccurrence, nextRoutineAlarmOccurrence, syncRoutineAlarm, resyncReminders } = require('../src/services/reminders');

(async () => {
  const monday = new Date(2099, 0, 5, 8, 50, 0, 0);
  const nextAlarmClass = nextClassAlarmOccurrence({ day: 0, start: '09:00', suspended: {} }, 15, monday);
  assert.equal(nextAlarmClass.getDate(), 12, 'A passed lead point targets the following weekly class.');
  const suspendedKey = `${nextAlarmClass.getFullYear()}-${String(nextAlarmClass.getMonth() + 1).padStart(2, '0')}-${String(nextAlarmClass.getDate()).padStart(2, '0')}`;
  const afterSuspension = nextClassAlarmOccurrence({ day: 0, start: '09:00', suspended: { [suspendedKey]: true } }, 15, monday);
  assert.equal(afterSuspension.getDate(), 19, 'A suspended occurrence is skipped without duplicating alarms.');
  const routineOccurrence = nextRoutineAlarmOccurrence({ weekdays: [0, 2], startTime: '09:00', enabled: true }, 30, monday);
  assert.equal(routineOccurrence.getDate(), 7, 'Routine alarms choose the next configured weekday.');
  const afterCompleted = nextRoutineAlarmOccurrence({ weekdays: [0, 2], startTime: '09:00', enabled: true, completedDates: ['2099-01-07'] }, 30, monday);
  assert.equal(afterCompleted.getDate(), 12, 'Completed routine dates are skipped when finding the next alarm.');
  const paused = await syncRoutineAlarm({ id: 'paused', enabled: false, alarmLeadMinutes: 30 }, 'paused-alarm-id');
  assert.equal(paused.status, 'disabled');
  assert.ok(cancelled.includes('paused-alarm-id'), 'Pausing a routine cancels its scheduled alarm.');

  const result = await resyncReminders({
    events: [{ id: 'fixture-event', title: 'Evento de prueba', dateKey: '2099-06-15', time: '09:00', leadMinutes: 15 }],
    birthdays: [{ id: 'fixture-birthday', name: 'Cumple de prueba', dateKey: '2000-06-15', time: '09:00', daysBefore: 1 }],
    activities: [{ id: 'fixture-class', title: 'Clase de prueba', day: (new Date().getDay() + 6) % 7, start: '23:59', leadMinutes: 15 }],
    routines: [{ id: 'fixture-routine', name: 'Rutina de prueba', weekdays: [0, 1, 2, 3, 4, 5, 6], startTime: '23:59', enabled: true, alarmLeadMinutes: 15, alarmNotificationId: 'foreign-id' }],
  });
  assert.deepEqual(result.eventPatches, [], 'A denied schedule does not invent a notification ID.');
  assert.deepEqual(result.failures, [
    { domain: 'events', id: 'fixture-event', status: 'denied' },
    { domain: 'birthdays', id: 'fixture-birthday', status: 'denied' },
    { domain: 'activities', id: 'fixture-class', status: 'denied' },
    { domain: 'routines', id: 'fixture-routine', status: 'denied' },
  ]);

  alarmResult = { status: 'scheduled', id: 'new-local-routine-alarm', precision: 'exact' };
  const reconciled = await resyncReminders({
    routines: [{ id: 'restored-routine', name: 'Restaurada', weekdays: [0, 1, 2, 3, 4, 5, 6], startTime: '23:59', enabled: true, alarmLeadMinutes: 30, alarmNotificationId: null }],
  });
  assert.deepEqual(reconciled.routinePatches, [{ id: 'restored-routine', alarmNotificationId: 'new-local-routine-alarm' }], 'Restore reconciliation produces a fresh local alarm ID.');

  const noReminders = await resyncReminders({
    events: [{ id: 'fixture-no-reminder', title: 'Sin aviso', dateKey: '2099-06-15', time: '09:00', leadMinutes: -1 }],
    routines: [{ id: 'paused-routine', enabled: false, alarmLeadMinutes: 30, alarmNotificationId: 'paused-stale-id' }],
  });
  assert.deepEqual(noReminders.failures, [], 'Intentionally disabled reminders are not reported as restore failures.');
  assert.deepEqual(noReminders.routinePatches, [{ id: 'paused-routine', alarmNotificationId: null }], 'Paused routine alarm IDs are cleared during reconciliation.');

  let reminderSequence = 0;
  reminderResult = () => ({ status: 'scheduled', id: `replacement-reminder-${++reminderSequence}` });
  alarmResult = { status: 'scheduled', id: 'replacement-alarm', precision: 'exact' };
  scheduledReminders = [
    { identifier: 'event-present', content: { data: { source: 'nexusday', kind: 'event', itemId: 'present-event' } } },
    { identifier: 'birthday-present', content: { data: { source: 'nexusday', kind: 'birthday', itemId: 'present-birthday' } } },
    { identifier: 'habit-present', content: { data: { source: 'nexusday', kind: 'habit', itemId: 'present-habit' } } },
    { identifier: 'orphan-normal', content: { data: { source: 'nexusday', kind: 'event', itemId: 'removed-event' } } },
  ];
  scheduledAlarms = [
    { identifier: 'class-present', content: { data: { source: 'nexusday', alarm: true, kind: 'class', itemId: 'present-class' } } },
    { identifier: 'orphan-alarm', content: { data: { source: 'nexusday', alarm: true, kind: 'event-alarm', itemId: 'removed-event' } } },
  ];
  const inventoryReconciliation = await resyncReminders({
    events: [
      { id: 'present-event', title: 'Existe', dateKey: '2099-06-15', time: '09:00', leadMinutes: 15, notificationId: 'event-present' },
      { id: 'missing-event', title: 'Entregado', dateKey: '2099-06-15', time: '10:00', leadMinutes: 15, notificationId: 'event-missing' },
    ],
    birthdays: [
      { id: 'present-birthday', name: 'Existe', dateKey: '2000-06-15', time: '09:00', daysBefore: 1, notificationId: 'birthday-present' },
      { id: 'missing-birthday', name: 'Cancelado', dateKey: '2000-06-16', time: '09:00', daysBefore: 1, notificationId: 'birthday-missing' },
    ],
    habits: [
      { id: 'present-habit', name: 'Existe', remindAt: '23:59', marks: [], notificationId: 'habit-present' },
      { id: 'missing-habit', name: 'Ausente', remindAt: '23:59', marks: [], notificationId: 'habit-missing' },
    ],
    activities: [
      { id: 'present-class', title: 'Clase existente', day: 0, start: '23:59', leadMinutes: 15, notificationId: 'class-present', alarmNotificationId: 'independent-explicit-alarm' },
    ],
  });
  assert.deepEqual(inventoryReconciliation.eventPatches, [{ id: 'missing-event', notificationId: 'replacement-reminder-1' }], 'A delivered event reminder is recreated from the Android inventory.');
  assert.deepEqual(inventoryReconciliation.birthdayPatches, [{ id: 'missing-birthday', notificationId: 'replacement-reminder-2' }], 'A cancelled birthday reminder is recreated from the Android inventory.');
  assert.deepEqual(inventoryReconciliation.habitPatches, [{ id: 'missing-habit', notificationId: 'replacement-reminder-3' }], 'A missing habit reminder is recreated from the Android inventory.');
  assert.deepEqual(inventoryReconciliation.activityPatches, [], 'An existing class alarm is not duplicated.');
  assert.equal(inventoryReconciliation.eventAlarmPatches.length, 0, 'Normal reminder reconciliation never mutates alarmNotificationId.');
  assert.ok(cancelled.includes('orphan-normal'), 'An unlinked normal NexusDay request is cancelled.');
  assert.ok(cancelled.includes('orphan-alarm'), 'An unlinked explicit NexusDay alarm is cancelled.');
  assert.ok(!cancelled.includes('class-present'), 'A linked class alarm is preserved.');

  scheduledReminders = [
    ...scheduledReminders.filter((request) => request.identifier !== 'orphan-normal'),
    { identifier: 'replacement-reminder-1', content: { data: { source: 'nexusday', kind: 'event', itemId: 'missing-event' } } },
    { identifier: 'replacement-reminder-2', content: { data: { source: 'nexusday', kind: 'birthday', itemId: 'missing-birthday' } } },
    { identifier: 'replacement-reminder-3', content: { data: { source: 'nexusday', kind: 'habit', itemId: 'missing-habit' } } },
  ];
  scheduledAlarms = scheduledAlarms.filter((request) => request.identifier !== 'orphan-alarm');
  const secondStart = await resyncReminders({
    events: [
      { id: 'present-event', title: 'Existe', dateKey: '2099-06-15', time: '09:00', leadMinutes: 15, notificationId: 'event-present' },
      { id: 'missing-event', title: 'Entregado', dateKey: '2099-06-15', time: '10:00', leadMinutes: 15, notificationId: 'replacement-reminder-1' },
    ],
    birthdays: [
      { id: 'present-birthday', name: 'Existe', dateKey: '2000-06-15', time: '09:00', daysBefore: 1, notificationId: 'birthday-present' },
      { id: 'missing-birthday', name: 'Cancelado', dateKey: '2000-06-16', time: '09:00', daysBefore: 1, notificationId: 'replacement-reminder-2' },
    ],
    habits: [
      { id: 'present-habit', name: 'Existe', remindAt: '23:59', marks: [], notificationId: 'habit-present' },
      { id: 'missing-habit', name: 'Ausente', remindAt: '23:59', marks: [], notificationId: 'replacement-reminder-3' },
    ],
    activities: [{ id: 'present-class', title: 'Clase existente', day: 0, start: '23:59', leadMinutes: 15, notificationId: 'class-present' }],
  });
  assert.deepEqual(secondStart.eventPatches, [], 'A second startup is idempotent for events.');
  assert.deepEqual(secondStart.birthdayPatches, [], 'A second startup is idempotent for birthdays.');
  assert.deepEqual(secondStart.habitPatches, [], 'A second startup is idempotent for habits.');
  assert.deepEqual(secondStart.activityPatches, [], 'A second startup is idempotent for classes.');

  scheduledReminders = [];
  scheduledAlarms = [];
  reminderResult = { status: 'denied', canAskAgain: false };
  const revoked = await resyncReminders({
    events: [{ id: 'revoked-event', title: 'Permiso revocado', dateKey: '2099-06-15', time: '09:00', leadMinutes: 15, notificationId: 'stale-event' }],
  });
  assert.deepEqual(revoked.eventPatches, [{ id: 'revoked-event', notificationId: null }], 'A stale ID is cleared when permission prevents recreation.');
  assert.deepEqual(revoked.failures, [{ domain: 'events', id: 'revoked-event', status: 'denied' }]);

  inventoryAvailable = false;
  const cancelledBeforeInventoryFailure = cancelled.length;
  const inventoryFailure = await resyncReminders({
    events: [{ id: 'uncertain-event', title: 'Inventario desconocido', dateKey: '2099-06-15', time: '09:00', leadMinutes: 15, notificationId: 'uncertain-id' }],
  });
  assert.deepEqual(inventoryFailure.eventPatches, [], 'An unreadable native inventory never triggers speculative recreation.');
  assert.deepEqual(inventoryFailure.failures, [{ domain: 'notifications', id: null, status: 'inventory-error' }]);
  assert.equal(cancelled.length, cancelledBeforeInventoryFailure, 'An unreadable inventory never triggers cleanup.');
  console.log('reminder-restore-smoke-test: notification outcome cases passed');
})().catch((error) => { console.error(error); process.exitCode = 1; });
