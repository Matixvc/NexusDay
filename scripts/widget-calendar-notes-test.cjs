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
console.log('widget-calendar-notes-test: month math, agenda and private-note redaction verified');
