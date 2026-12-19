const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
const { test } = require('node:test');

const projectRoot = path.resolve(__dirname, '..');
const expoBabelPreset = require(path.join(projectRoot, 'node_modules/expo/node_modules/babel-preset-expo'));

// Execute the actual Expo-serialized function without module closures, as the
// native widget runtime does. This verifies JS execution, not Android layout.
function loadWidget(name) {
  let widget;
  const filename = path.join(__dirname, '../src/widgets', `${name}.js`);
  const { code } = babel.transformFileSync(filename, { babelrc: false, configFile: false, presets: [expoBabelPreset] });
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

test('widget serialized source does not reference Babel runtime helpers', () => {
  const helperPattern = /@babel\/runtime\/helpers\/|_(?:slicedToArray|toConsumableArray|objectSpread(?:[0-9]+)?|objectWithoutProperties|defineProperty|asyncToGenerator|classCallCheck|createClass|inherits|possibleConstructorReturn|unsupportedIterableToArray|arrayLikeToArray)\b/;
  for (const name of ['CalendarWidget', 'StickyNoteWidget', 'DayWidget', 'RoutinesWidget', 'NextClassWidget', 'NotesWidget', 'QuickNoteWidget', 'ScheduleWidget']) {
    assert.doesNotMatch(loadWidget(name).source, helperPattern, `${name} must not depend on Babel runtime helpers`);
  }
});

module.exports = { loadWidget };

test('routines: primary action confirms save and error permits retry', () => {
  const widget = loadWidget('RoutinesWidget');
  const env = { colorScheme: 'light' };
  const props = { ...widget.initial, status: 'ready', progress: 0.5, total: 2, items: [
    { id: 'one', name: 'Routine one', target: 'routine-one', completed: false },
    { id: 'two', name: 'Routine two', target: 'routine-two', completed: true },
  ] };
  const tree = nodes(widget.render(props, env));
  assert.equal(tree.find(n => n.type === 'LinearProgressIndicator').progress, 0.5);
  const action = tree.find(n => n.type === 'TextButton' && n.target === 'routine-one');
  assert.ok(action);
  assert.equal(action.onClick().actionStatus, 'pending');
  const retry = nodes(widget.render({ ...props, actionError: 'storage-write-failed' }, env));
  assert.ok(retry.find(n => n.type === 'TextButton' && n.target === 'routine-one'));
  const invalid = nodes(widget.render({ ...props, progress: 'invalid' }, env));
  assert.equal(invalid.find(n => n.type === 'LinearProgressIndicator').progress, 0);
});

test('sticky private state never renders even a supplied private title', () => {
  const widget = loadWidget('StickyNoteWidget');
  assert.doesNotMatch(JSON.stringify(widget.render({ ...widget.initial, status: 'private', title: 'PRIVATE_TITLE', text: 'PRIVATE_BODY' }, {})), /PRIVATE_TITLE|PRIVATE_BODY/);
});

test('Notes and Sticky fixed layouts use no widgetSize and keep minimum text', () => {
  for (const name of ['NotesWidget', 'StickyNoteWidget']) {
    const source = fs.readFileSync(path.join(__dirname, '../src/widgets', `${name}.js`), 'utf8');
    assert.doesNotMatch(source, /environment\?\.widgetSize|environment\.widgetSize/, `${name} must not read widgetSize`);
  }

  const notes = loadWidget('NotesWidget');
  for (const props of [
    { ...notes.initial, status: 'empty', pages: [], items: [] },
    { ...notes.initial, status: 'ready', pages: [[{ id: 'one', title: 'Fixture', excerpt: 'Texto visible' }]], page: 0 },
  ]) {
    const tree = nodes(notes.render(props, { colorScheme: 'light' }));
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  }

  const sticky = loadWidget('StickyNoteWidget');
  for (const props of [
    { ...sticky.initial, status: 'empty', source: 'independent' },
    { ...sticky.initial, status: 'ready', source: 'note', noteId: 'note', title: 'Fixture', text: 'Texto visible' },
  ]) {
    const tree = nodes(sticky.render(props, { colorScheme: 'dark' }));
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  }
});

test('notes tolerates malformed pages and calendar provides an empty agenda', () => {
  const notes = loadWidget('NotesWidget');
  assert.ok(notes.render({ ...notes.initial, pages: [{ invalid: true }], page: -4 }, {}).type);
  assert.ok(notes.render({ ...notes.initial, pages: [[null, { id: 'long', title: 'Long title '.repeat(50) }]], page: Infinity }, {}).type);
  const calendar = loadWidget('CalendarWidget');
  assert.match(JSON.stringify(calendar.render(calendar.initial, { colorScheme: 'dark' })), /Sin eventos/);
});

test('day shows the next activity and pending summary', () => {
  const widget = loadWidget('DayWidget');
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const tree = nodes(widget.render({ ...widget.initial, dateKey, status: 'ready', items: [
    { id: 'event', kind: 'event', title: 'Fixture', time: '10:00', finished: false },
  ], pendingCount: 3 }, { colorScheme: 'light' }));
  assert.ok(tree.some(n => n.type === 'Text' && n.children === 'Fixture'));
  assert.ok(tree.some(n => n.type === 'Text' && n.children === '10:00'));
  assert.ok(tree.some(n => n.type === 'Text' && n.children === '3 pendientes'));
});

test('fixed Day and Routines layouts use no widgetSize and keep minimum text', () => {
  for (const name of ['DayWidget', 'RoutinesWidget']) {
    const source = fs.readFileSync(path.join(__dirname, '../src/widgets', `${name}.js`), 'utf8');
    assert.doesNotMatch(source, /environment\?\.widgetSize|environment\.widgetSize/, `${name} must not read widgetSize`);
  }

  const day = loadWidget('DayWidget');
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  for (const props of [
    { ...day.initial, dateKey, status: 'empty' },
    { ...day.initial, dateKey, status: 'error' },
    { ...day.initial, dateKey, status: 'ready', items: [{ id: 'one', kind: 'event', title: 'Fixture', time: '10:00', finished: false }], pendingCount: 1 },
  ]) {
    const tree = nodes(day.render(props, { colorScheme: 'light' }));
    assert.ok(tree.length);
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  }

  const widget = loadWidget('RoutinesWidget');
  for (const props of [
    { ...widget.initial, status: 'empty' },
    { ...widget.initial, status: 'error', actionError: 'storage-write-failed' },
    { ...widget.initial, status: 'ready', progress: 0.5, items: [{ id: 'one', name: 'Fixture', target: 'routine-one', completed: false }] },
  ]) {
    const tree = nodes(widget.render(props, { colorScheme: 'dark' }));
    assert.ok(tree.length);
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  }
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
const environment = { colorScheme: 'light' };
test('calendar: day navigation, agenda, today and create action', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/widgets/CalendarWidget.js'), 'utf8');
  assert.doesNotMatch(source, /environment\?\.widgetSize|environment\.widgetSize/, 'CalendarWidget must not read widgetSize');
  const widget = loadWidget('CalendarWidget');
  const months = [0, 1, 2].map(index => ({
    monthLabel: `Month ${index}`,
    selectedDateKey: `2026-12-0${index + 1}`,
    todayDateKey: '2026-12-02',
    cells: [
      { dateKey: '2026-12-01', day: 1, inMonth: true, agenda: [] },
      { dateKey: '2026-12-02', day: 2, inMonth: true, agenda: [] },
      { dateKey: '2026-12-03', day: 3, inMonth: true, agenda: [{ id: 'event', kind: 'event', time: '10:00', title: 'Fixture' }] },
      { dateKey: '2026-12-04', day: 4, inMonth: true, agenda: [] },
    ],
    agenda: [],
  }));
  let props = { ...widget.initial, ...months[1], months, selectedDateKey: '2026-12-02', todayDateKey: '2026-12-02' };
  let tree = nodes(widget.render(props, environment));
  const previous = tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '‹'));
  const next = tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '›'));
  assert.equal(previous.onClick().selectedDateKey, '2026-12-01');
  props = next.onClick();
  assert.equal(props.selectedDateKey, '2026-12-03');
  assert.equal(props.agenda[0].id, 'event');
  tree = nodes(widget.render(props, environment));
  assert.ok(tree.some(node => node.target === 'nexopen|calendar|2026-12-03'));
  assert.ok(tree.some(node => node.target === 'nexopen|calendar|create-2026-12-03'));
  const today = tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === 'Hoy')).onClick();
  assert.equal(today.selectedDateKey, '2026-12-02');

  const stale = nodes(widget.render({ ...props, selectedDateKey: '2026-11-30' }, environment));
  assert.ok(stale.some(node => node.target === 'nexopen|calendar|2026-12-02'));
  assert.ok(stale.some(node => node.type === 'Text' && node.children?.includes?.('Sin eventos')));

  const error = nodes(widget.render({ ...props, status: 'error' }, environment));
  assert.ok(error.some(node => node.type === 'Text' && node.children === 'Error · No se pudo actualizar'));
  const empty = nodes(widget.render({ ...props, status: 'empty', selectedDateKey: '2026-12-02', agenda: [] }, environment));
  assert.ok(empty.some(node => node.type === 'Text' && node.children?.includes?.('Sin eventos')));
  for (const tree of [nodes(widget.render(props, environment)), error, empty]) {
    for (const text of tree.filter(node => node.type === 'Text')) assert.ok(text.fontSize >= 11);
  }
});

test('notes: group pagination and private rendering never shows a supplied private excerpt', () => {
  const widget = loadWidget('NotesWidget');
  const props = { ...widget.initial, pages: [
    [{ id: 'one', title: 'First' }],
    [{ id: 'public', title: 'Public', excerpt: 'Visible' }, { id: 'two', title: 'Private', private: true, excerpt: 'SECRET' }],
  ], page: 0, pageCount: 2 };
  const tree = nodes(widget.render(props, environment));
  const next = tree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '›')).onClick();
  assert.equal(next.page, 1);
  const nextTree = nodes(widget.render(next, environment));
  assert.doesNotMatch(JSON.stringify(nextTree), /SECRET/);
  const previous = nextTree.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '‹')).onClick();
  assert.equal(previous.page, 0);
  const first = nodes(widget.render({ ...props, page: 0 }, environment));
  assert.equal(first.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '‹')).enabled, false);
  const last = nodes(widget.render({ ...props, page: 1 }, environment));
  assert.equal(last.find(node => node.type === 'TextButton' && nodes(node).some(child => child.children === '›')).enabled, false);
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
