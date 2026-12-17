const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
const { test } = require('node:test');

// Execute the actual Expo-serialized function without module closures, as the
// native widget runtime does. This verifies JS execution, not Android layout.
function loadWidget(name) {
  let widget;
  const filename = path.join(__dirname, '../src/widgets', `${name}.js`);
  const { code } = babel.transformFileSync(filename, { babelrc: false, configFile: false, presets: ['babel-preset-expo'] });
  vm.runInNewContext(code, { exports: {}, require: (id) => id === 'expo-widgets'
    ? { createWidget: (name, source, initial) => { widget = { name, source, initial }; return widget; } } : {} });
  const source = fs.readFileSync(filename, 'utf8');
  const globals = { _jsx: (type, props) => ({ type, ...props }), _jsxs: (type, props) => ({ type, ...props }) };
  for (const match of source.matchAll(/import \{([^}]+)\} from '@expo\/ui\/jetpack-compose([^']*)'/g)) {
    for (const name of match[1].split(',').map((v) => v.trim())) globals[name] = match[2] ? (...args) => ({ name, args }) : name;
  }
  return { ...widget, render: vm.runInNewContext(`(${widget.source})`, globals) };
}

for (const name of ['CalendarWidget', 'StickyNoteWidget', 'DayWidget', 'RoutinesWidget', 'NextClassWidget', 'NotesWidget', 'QuickNoteWidget', 'ScheduleWidget']) {
  test(`${name}: isolated initial render, light/dark, compact/medium/large`, () => {
    const widget = loadWidget(name);
    for (const colorScheme of ['light', 'dark']) for (const [width, height] of [[160, 120], [280, 240], [360, 480]]) {
      const tree = widget.render(widget.initial, { colorScheme, widgetSize: { width, height } });
      assert.ok(tree.type);
      assert.doesNotMatch(JSON.stringify(tree), /NEXUSDAY|NEX ·|NEX NOTE/);
    }
  });
}

module.exports = { loadWidget };

test('routines: every item is reachable, completed last, and progress is finite', () => {
  const widget = loadWidget('RoutinesWidget');
  const env = { colorScheme: 'light', widgetSize: { width: 280, height: 240 } };
  let props = { ...widget.initial, status: 'ready', progress: 7, total: 7, items: Array.from({ length: 7 }, (_, i) => ({ id: String(i), name: `Routine ${i}`, target: `routine-${i}`, completed: i === 0 })) };
  const seen = new Set();
  for (let i = 0; i < 7; i++) {
    const tree = nodes(widget.render(props, env));
    assert.equal(tree.find(n => n.type === 'LinearProgressIndicator').progress, 1);
    const actions = tree.filter(n => n.type === 'TextButton' && n.target?.startsWith('routine-'));
    if (i === 0) assert.equal(actions[0].target, 'routine-1');
    actions.forEach(n => seen.add(n.target));
    const next = tree.find(n => n.type === 'TextButton' && nodes(n).some(c => (Array.isArray(c.children) ? c.children : [c.children]).some(text => typeof text === 'string' && text.startsWith('Siguiente'))));
    assert.ok(next, 'Pagination must reach hidden routines');
    props = next.onClick();
  }
  assert.equal(seen.size, 7);
  const invalid = nodes(widget.render({ ...props, progress: 'invalid', page: NaN }, env));
  assert.equal(invalid.find(n => n.type === 'LinearProgressIndicator').progress, 0);
});

test('sticky private state never renders even a supplied private title', () => {
  const widget = loadWidget('StickyNoteWidget');
  assert.doesNotMatch(JSON.stringify(widget.render({ ...widget.initial, status: 'private', title: 'PRIVATE_TITLE', text: 'PRIVATE_BODY' }, {})), /PRIVATE_TITLE|PRIVATE_BODY/);
});

test('notes tolerates malformed pages and calendar provides an empty agenda', () => {
  const notes = loadWidget('NotesWidget');
  assert.ok(notes.render({ ...notes.initial, pages: [{ invalid: true }], page: -4 }, {}).type);
  assert.ok(notes.render({ ...notes.initial, pages: [[null, { id: 'long', title: 'Long title '.repeat(50) }]], page: Infinity }, {}).type);
  const calendar = loadWidget('CalendarWidget');
  assert.match(JSON.stringify(calendar.render(calendar.initial, { widgetSize: { width: 280, height: 240 } })), /Sin actividades este día/);
});

test('day distinguishes elapsed activities from completed routines', () => {
  const widget = loadWidget('DayWidget');
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const tree = nodes(widget.render({ ...widget.initial, dateKey, status: 'ready', items: [
    { id: 'class', kind: 'class', title: 'Class', finished: true },
    { id: 'routine', kind: 'routine', title: 'Routine', finished: true },
  ] }, { widgetSize: { width: 360, height: 480 } }));
  const text = tree.filter(n => n.type === 'Text' && n.textDecoration);
  assert.equal(text[0].textDecoration, 'none');
  assert.equal(text[1].textDecoration, 'lineThrough');
});

test('routines pagination works with the actual Android environment without dimensions', () => {
  const widget = loadWidget('RoutinesWidget');
  const tree = nodes(widget.render({ ...widget.initial, status: 'ready', items: Array.from({ length: 6 }, (_, i) => ({ id: String(i), name: 'Fixture', target: `routine-${i}` })) }, { colorScheme: 'dark' }));
  assert.ok(tree.some(n => n.type === 'TextButton' && n.onClick && !n.target));
});

test('fixed Schedule, NextClass and QuickNote layouts use no widgetSize and keep minimum text', () => {
  const names = ['ScheduleWidget', 'NextClassWidget', 'QuickNoteWidget'];
  for (const name of names) {
    const source = fs.readFileSync(path.join(__dirname, '../src/widgets', `${name}.js`), 'utf8');
    assert.doesNotMatch(source, /environment\?\.widgetSize|environment\.widgetSize/, `${name} must not read widgetSize`);
  }

  const schedule = loadWidget('ScheduleWidget');
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const scheduleStates = [
    { status: 'empty' },
    { status: 'free' },
    { status: 'suspended' },
    { status: 'error' },
  ];
  for (const state of scheduleStates) {
    const tree = nodes(schedule.render({ ...schedule.initial, dateKey: todayKey, ...state }, { colorScheme: 'light' }));
    assert.ok(tree.length);
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
    assert.ok(tree.some(node => node.type === 'Text' && node.children?.includes?.(' · ')));
  }

  const nextClass = loadWidget('NextClassWidget');
  const nextStates = [
    { status: 'empty', state: 'empty', classItem: null },
    { status: 'ready', state: 'suspended', classItem: { title: 'Clase', start: '10:00', end: '11:00', location: 'Sala que no debe verse', target: 'nex1|fixture' } },
    { status: 'ready', state: 'pending', classItem: { title: 'Clase', start: '10:00', end: '11:00', target: 'nex1|fixture' }, actionError: 'storage-write-failed' },
  ];
  for (const state of nextStates) {
    const tree = nodes(nextClass.render({ ...nextClass.initial, ...state }, { colorScheme: 'dark' }));
    assert.ok(tree.length);
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
    assert.doesNotMatch(JSON.stringify(tree), /Sala que no debe verse/);
  }

  const quickNote = loadWidget('QuickNoteWidget');
  const quickTree = nodes(quickNote.render({ ...quickNote.initial, status: 'error' }, { colorScheme: 'light' }));
  assert.ok(quickTree.length);
  for (const text of quickTree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  assert.doesNotMatch(JSON.stringify(quickTree), /Captura rápida/);
});

function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.children)];
}
const environment = { colorScheme: 'light', widgetSize: { width: 360, height: 480 } };
test('calendar: month navigation, selected-day agenda, today and create action', () => {
  const widget = loadWidget('CalendarWidget');
  const months = [0, 1, 2].map(index => ({ monthLabel: `Month ${index}`, selectedDateKey: `2026-12-0${index + 1}`, todayDateKey: '2026-12-02', cells: [{ dateKey: '2026-12-04', day: 4, inMonth: true, markers: ['events'], agenda: [{ id: 'event', kind: 'event', time: '10:00', title: 'Fixture' }] }], agenda: [] }));
  let props = { ...widget.initial, ...months[1], months, monthIndex: 1 };
  let tree = nodes(widget.render(props, environment));
  const buttons = tree.filter(node => node.type === 'TextButton');
  props = buttons[1].onClick();
  assert.equal(props.monthIndex, 2);
  tree = nodes(widget.render(props, environment));
  assert.equal(tree.filter(node => node.type === 'TextButton')[1].enabled, false);
  props = tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children?.includes?.(4))).onClick();
  assert.equal(props.selectedDateKey, '2026-12-04');
  assert.equal(props.agenda[0].id, 'event');
  tree = nodes(widget.render(props, environment));
  assert.ok(tree.some(node => node.target === 'nexopen|calendar|create-2026-12-04'));
  assert.equal(tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === 'Hoy')).onClick().monthIndex, 1);
});

test('notes: group pagination and private rendering never shows a supplied private excerpt', () => {
  const widget = loadWidget('NotesWidget');
  const props = { ...widget.initial, pages: [[{ id: 'one', title: 'First' }], [{ id: 'two', title: 'Private', private: true, excerpt: 'SECRET' }]], pageCount: 2 };
  const tree = nodes(widget.render(props, environment));
  const next = tree.find(node => node.type === 'TextButton' && node.onClick).onClick();
  assert.equal(next.page, 1);
  assert.doesNotMatch(JSON.stringify(widget.render(next, environment)), /SECRET/);
});

test('class suspension requires confirmation and does not optimistically complete', () => {
  const widget = loadWidget('NextClassWidget');
  const props = { ...widget.initial, status: 'ready', state: 'pending', classItem: { title: 'Fixture', start: '10:00', end: '11:00', target: 'nex1|fixture' } };
  const tree = nodes(widget.render(props, environment));
  const confirmed = tree.find(node => node.target === 'confirm-suspension').onClick();
  assert.equal(confirmed.confirmationTarget, props.classItem.target);
  const pending = nodes(widget.render(confirmed, environment)).find(node => node.target === props.classItem.target).onClick();
  assert.equal(pending.actionStatus, 'pending');
  assert.equal(pending.state, 'pending');
  const retry = nodes(widget.render({ ...props, state: 'suspended', actionError: 'reminder-reconciliation-failed' }, environment));
  assert.ok(retry.some(node => node.target === 'confirm-suspension'));
});
