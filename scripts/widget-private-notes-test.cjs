const assert = require('node:assert/strict');
require('./helpers/register-source.cjs');
const { buildNotesWidgetSnapshot, buildStickyNoteSnapshot } = require('../src/services/widgetNotesSnapshots');
const { normalizeWidgetConfiguration } = require('../src/services/widgetSystem');

const privateNote = {
  id: 'private',
  title: 'Título secreto',
  body: 'Contenido secreto',
  private: true,
};
const publicNote = {
  id: 'public',
  title: 'Pública',
  body: 'Contenido visible',
  private: false,
};

const all = buildNotesWidgetSnapshot({ notes: [privateNote, publicNote], filter: 'all' });
assert.equal(all.total, 1);
assert.deepEqual(all.items.map((note) => note.id), ['public']);
assert.equal(JSON.stringify(all).includes('Título secreto'), false);
assert.equal(JSON.stringify(all).includes('Contenido secreto'), false);

const legacyPrivateFilter = buildNotesWidgetSnapshot({ notes: [privateNote, publicNote], filter: 'private' });
assert.equal(legacyPrivateFilter.filter, 'all');
assert.equal(legacyPrivateFilter.total, 1);
assert.deepEqual(legacyPrivateFilter.items.map((note) => note.id), ['public']);

const privateSelection = buildStickyNoteSnapshot({
  notes: [privateNote],
  configuration: { selectedEntityId: 'private', style: 'classic-sticky' },
});
assert.deepEqual(privateSelection, {
  status: 'empty',
  source: 'note',
  noteId: null,
  title: '',
  text: '',
  style: 'classic-sticky',
  updatedAt: privateSelection.updatedAt,
});

const deletedSelection = buildStickyNoteSnapshot({
  notes: [],
  configuration: { selectedEntityId: 'deleted', independentText: 'Texto independiente', style: 'classic-sticky' },
});
assert.equal(deletedSelection.status, 'empty');
assert.equal(deletedSelection.noteId, null);
assert.equal(deletedSelection.text, '');

const migrated = normalizeWidgetConfiguration({
  type: 'notes',
  instanceId: 'studio:notes',
  filter: 'private',
  presentation: 'small-3',
  categories: ['events', 'events', 'bad'],
});
assert.equal(migrated.filter, 'all');
assert.equal(migrated.presentation, 'small-3');
assert.deepEqual(migrated.categories, ['events']);

console.log('widget-private-notes-test: private notes excluded and legacy filter migrated');
