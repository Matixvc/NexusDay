const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const notes = fs.readFileSync(path.join(root, 'src/screens/NotesScreen.js'), 'utf8');
const calendar = fs.readFileSync(path.join(root, 'src/screens/CalendarScreen.js'), 'utf8');

// S4.1 remains the rendering contract: one virtualized list and stable row types.
assert.match(notes, /<FlatList[\s\S]*?data=\{rows\}[\s\S]*?numColumns=\{1\}/);
assert.match(notes, /type:\s*'section'[\s\S]*?type:\s*'note'[\s\S]*?type:\s*'gridRow'/);
assert.match(notes, /const NoteRow = memo/);
assert.doesNotMatch(notes, /filterLabel:\s*\{[^}]*marginBottom:\s*-/s, 'Las etiquetas de filtros no deben superponerse a los chips.');

// Premium notes distinguish content without images per row or private disclosure.
assert.match(notes, /NEX_NOTES_EMPTY_IMAGE.*nex-notes-empty\.jpg/);
assert.match(notes, /const noteKindLabel = exposed[\s\S]*?isChecklist/);
assert.match(notes, /styles\.noteKind[\s\S]*?styles\.noteKindChecklist/);
assert.match(notes, /accessibilityLabel=\{exposed \? noteAccessibilityLabel/);
assert.match(notes, /noteCardPinned:[^\n]*colors\.amber/);
assert.ok(!/NoteRow[\s\S]*?<Image/.test(notes), 'Las tarjetas virtualizadas no deben cargar imágenes.');

// Calendar makes month, selection and agenda one hierarchy and reuses dedicated art.
assert.match(calendar, /NEX_CALENDAR_EMPTY_IMAGE.*nex-calendar-empty\.jpg/);
assert.match(calendar, /styles\.selectedDateSummary/);
assert.match(calendar, /accessibilityRole="header"[^>]*>Agenda del día/);
assert.match(calendar, /event:\s*colors\.violet[\s\S]*class:\s*colors\.mint[\s\S]*birthday:\s*colors\.amber/);
assert.match(calendar, /timelinePressable:\s*\{[^}]*minHeight:\s*72/);
assert.match(calendar, /monthButton:\s*\{[^}]*width:\s*48[^}]*height:\s*48/);

console.log('notes-calendar-premium-smoke-test: NVP-04 visual, privacy and accessibility contracts verified');
