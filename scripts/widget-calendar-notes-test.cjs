const assert = require('node:assert/strict');
require('./helpers/register-source.cjs');
const { buildMonthGrid, shiftWidgetMonth, buildMonthlyCalendarSnapshot } = require('../src/services/widgetCalendarMonth');
const { buildNotesWidgetSnapshot, buildStickyNoteSnapshot } = require('../src/services/widgetNotesSnapshots');

assert.deepEqual(shiftWidgetMonth(2026, 0, -1), { year: 2025, month: 11 });
assert.equal(buildMonthGrid(2026, 1).length, 42);
assert.equal(buildMonthGrid(2028, 1).find((cell) => cell.dateKey === '2028-02-29').inMonth, true);
const calendar = buildMonthlyCalendarSnapshot({ now: new Date(2026, 11, 1, 10), visibleYear: 2026, visibleMonth: 11, selectedDateKey: '2026-12-01', events: [{ id: 'e1', dateKey: '2026-12-01', time: '09:00', title: 'Evento' }], birthdays: [{ id: 'b1', dateKey: '2000-12-01', name: 'Cumple' }] });
assert.deepEqual(calendar.agenda.map((item) => item.kind), ['birthday', 'event']);
assert.ok(calendar.cells.find((cell) => cell.dateKey === '2026-12-01').markers.includes('events'));

const privateNote = { id: 'private-1', title: 'Título autorizado', body: 'SECRETO', private: true, attachment: { uri: 'sensitive' } };
const publicNote = { id: 'public-1', title: 'Pública', body: 'Contenido visible', private: false };
const all = buildNotesWidgetSnapshot({ notes: [privateNote, publicNote], filter: 'all' });
assert.equal(all.total, 1);
assert.equal(JSON.stringify(all).includes('SECRETO'), false);
assert.equal(JSON.stringify(all).includes('sensitive'), false);
const privateList = buildNotesWidgetSnapshot({ notes: [privateNote], filter: 'private', exposePrivateTitles: true });
assert.equal(privateList.items[0].title, 'Título autorizado');
assert.equal(privateList.items[0].excerpt, '');
const sticky = buildStickyNoteSnapshot({ notes: [privateNote], configuration: { selectedEntityId: 'private-1' } });
assert.equal(sticky.status, 'private');
assert.equal(sticky.text, '');
assert.equal(sticky.title, 'Nota privada');
const weekly = buildMonthlyCalendarSnapshot({ now: new Date(2026, 11, 1), activities: [{ id: 'tuesday', day: 1, title: 'Fixture', start: '09:00', suspended: { '2026-12-08': true } }] });
assert.equal(weekly.cells.find(cell => cell.dateKey === '2026-12-01').agenda[0].id, 'tuesday');
assert.equal(weekly.cells.find(cell => cell.dateKey === '2026-12-02').agenda.length, 0);
assert.equal(weekly.cells.find(cell => cell.dateKey === '2026-12-08').agenda.length, 0);
const reminderMarkers = buildMonthlyCalendarSnapshot({ now: new Date(2026, 11, 4), categories: ['reminders'], events: [
  { id: 'disabled', dateKey: '2026-12-04', leadMinutes: -1, alarmLeadMinutes: null },
  { id: 'enabled', dateKey: '2026-12-05', leadMinutes: 0 },
] });
assert.deepEqual(reminderMarkers.cells.find(cell => cell.dateKey === '2026-12-04').markers, []);
assert.deepEqual(reminderMarkers.cells.find(cell => cell.dateKey === '2026-12-05').markers, ['reminders']);
const leapBirthdays = [{ id: 'leap', name: 'Fixture', dateKey: '2000-02-29' }];
for (const [year, dateKey] of [[2027, '2027-03-01'], [2028, '2028-02-29']]) {
  const month = buildMonthlyCalendarSnapshot({ now: new Date(year, 1, 20), birthdays: leapBirthdays, selectedDateKey: dateKey });
  assert.deepEqual(month.agenda.map(item => item.id), ['leap']);
  assert.deepEqual(month.cells.find(cell => cell.dateKey === dateKey).markers, ['birthdays']);
}
const yearBoundary = buildMonthlyCalendarSnapshot({ now: new Date(2026, 11, 4), birthdays: [{ id: 'new-year', name: 'Fixture', dateKey: '2000-01-01' }] });
assert.deepEqual(yearBoundary.cells.find(cell => cell.dateKey === '2027-01-01').agenda.map(item => item.id), ['new-year']);
console.log('widget-calendar-notes-test: month math, agenda and private-note redaction verified');
