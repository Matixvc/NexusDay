const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const babel = require('@babel/core');

const defaultLoader = require.extensions['.js'];
const projectSource = `${path.resolve(__dirname, '..', 'src')}${path.sep}`;
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(projectSource)) return defaultLoader(module, filename);
  const result = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false, presets: [require.resolve('babel-preset-expo')],
  });
  module._compile(result.code, filename);
};

const remindersPath = require.resolve('../src/services/reminders');
const notificationsPath = require.resolve('../src/services/notifications');
const dropped = [];
const cancelled = [];
const reminderStub = new Module(remindersPath);
reminderStub.filename = remindersPath;
reminderStub.loaded = true;
reminderStub.exports = {
  BIRTHDAY_LEADS: [{ value: 0, label: 'El mismo día' }],
  syncBirthdayReminder: async () => ({ status: 'scheduled', notificationId: 'new-reminder', notice: null }),
  syncBirthdayAlarm: async () => ({ status: 'scheduled', alarmNotificationId: 'new-alarm', notice: null }),
  dropReminder: async (item) => { dropped.push(item.notificationId); return true; },
};
require.cache[remindersPath] = reminderStub;
const notificationsStub = new Module(notificationsPath);
notificationsStub.filename = notificationsPath;
notificationsStub.loaded = true;
notificationsStub.exports = { cancelAlarm: async (id) => { cancelled.push(id); return true; } };
require.cache[notificationsPath] = notificationsStub;

const { saveBirthdayRecord } = require('../src/services/birthdays');
const calendarSource = fs.readFileSync(path.join(projectSource, 'screens', 'CalendarScreen.js'), 'utf8');
const notesSource = fs.readFileSync(path.join(projectSource, 'screens', 'NotesScreen.js'), 'utf8');
const values = {
  name: 'Prueba', emoji: '🎂', dateKey: '2000-06-15', time: '09:00', daysBefore: 0,
  color: '#7755ff', notificationId: 'old-reminder', alarmLeadMinutes: 15,
  alarmNotificationId: 'old-alarm', alarmTime: '08:45',
};

(async () => {
  const created = await saveBirthdayRecord({
    mode: 'create', values,
    addBirthday: async (record) => ({ ...record, id: 'birthday-1' }),
    updateBirthday: async () => false,
  });
  assert.equal(created.status, 'link-failed');
  assert.equal(created.savedId, 'birthday-1');
  assert.deepEqual(dropped, ['new-reminder'], 'Un recordatorio no vinculado debe cancelarse.');
  assert.deepEqual(cancelled, ['new-alarm'], 'Una alarma no vinculada debe cancelarse.');

  dropped.length = 0;
  cancelled.length = 0;
  const edited = await saveBirthdayRecord({
    mode: 'edit', id: 'birthday-1', values,
    addBirthday: async () => null,
    updateBirthday: async () => false,
  });
  assert.equal(edited.status, 'write-failed');
  assert.deepEqual(dropped, ['new-reminder']);
  assert.deepEqual(cancelled, ['new-alarm']);
  assert.match(calendarSource, /if \(alarmId && !alarmLinked\)[\s\S]*?cancelAlarm\(alarmId\)/, 'Calendario debe cancelar una alarma que no logra vincular.');
  assert.match(calendarSource, /result\.status === 'link-failed'[\s\S]*?mode: 'edit'[\s\S]*?id: result\.savedId/, 'Un cumpleaños parcialmente guardado debe continuar como edición.');
  assert.match(notesSource, /if \(alarm\.alarmNotificationId && !alarmLinked\)[\s\S]*?cancelAlarm\(alarm\.alarmNotificationId\)/, 'Notas debe cancelar una alarma que no logra vincular.');
  assert.match(notesSource, /mode === 'create' && savedId[\s\S]*?mode: 'edit'[\s\S]*?id: savedId/, 'Una nota parcialmente guardada debe continuar como edición.');
  console.log('mvp-integration-smoke-test: fallos de vinculación limpian avisos huérfanos');
})().catch((error) => { console.error(error); process.exitCode = 1; });
