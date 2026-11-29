const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

/** Carga un módulo ESM simplificado: elimina `export` e `import`, define globals y devuelve un objeto con las funciones nombradas. */
function loadModule(relativePath, globals = {}) {
  let source = fs.readFileSync(path.join(root, relativePath), 'utf8')
    .replace(/\bexport\s+/g, '')
    .replace(/import\s*\{[^}]*\}\s*from\s*['"].*['"];\s*/g, '');
  // `const` de nivel superior no se expone al sandbox de `vm`; `var` sí. Solo afecta
  // a declaraciones al inicio de línea (nivel de módulo), no a las de bloque dentro de funciones.
  source = source.replace(/^const\s+/gm, 'var ');
  const sandbox = Object.create(null);
  Object.assign(sandbox, globals);
  vm.runInNewContext(source, sandbox);
  const result = {};
  for (const key of Object.keys(sandbox)) {
    if (!(key in globals)) result[key] = sandbox[key];
  }
  return result;
}

/** uid del módulo de fechas (se inyecta en notes.js). */
const dates = loadModule('src/utils/dates.js');
const globals = { uid: dates.uid };

console.log('notes-performance-test: cargando módulos...');

const notesService = loadModule('src/services/notes.js', globals);
const privacyPolicy = loadModule('src/services/privacyPolicy.js');

const { collectTags, NOTE_KINDS, blankNote } = notesService;
const { canExposeInList, filterDiscoverableRecords, redactPrivateRecord } = privacyPolicy;

function selectNoteGroups(notes = [], { filter = 'all', tag = null, query = '' } = {}) {
  const publicNotes = filterDiscoverableRecords(notes).slice().sort(
    (a, b) => Number(b.pinned === true) - Number(a.pinned === true) || (b.updatedAt || 0) - (a.updatedAt || 0),
  );
  const normalizedQuery = String(query).trim().toLowerCase();
  const filteredPublic = publicNotes.filter((note) => {
    if (filter === 'private' || (filter === 'pinned' && !note.pinned)) return false;
    if (tag && !(Array.isArray(note.tags) && note.tags.includes(tag))) return false;
    if (!normalizedQuery) return true;
    return (
      String(note.title || '').toLowerCase().includes(normalizedQuery) ||
      String(note.body || '').toLowerCase().includes(normalizedQuery) ||
      (Array.isArray(note.items) && note.items.some((item) => String(item.text || '').toLowerCase().includes(normalizedQuery))) ||
      (Array.isArray(note.tags) && note.tags.some((value) => String(value).toLowerCase().includes(normalizedQuery)))
    );
  });
  const visiblePrivate = filter === 'private' || (filter === 'all' && !normalizedQuery && !tag)
    ? notes.filter((note) => !canExposeInList(note))
    : [];
  return { publicNotes, filteredPublic, pinnedNotes: filteredPublic.filter((n) => n.pinned), restNotes: filteredPublic.filter((n) => !n.pinned), visiblePrivate };
}

function makeNotes(count) {
  const tags = ['#Estudio', '#Ideas', '#Importante', '#Personal', '#Trabajo', '#Compras', '#Salud', '#Viaje'];
  const notes = [];
  for (let i = 0; i < count; i++) {
    const privateNote = i % 10 === 0;
    const pinned = i % 7 === 0;
    const kind = i % 2 === 0 ? NOTE_KINDS.text : NOTE_KINDS.checklist;
    const note = {
      id: `note-${i}`,
      title: `Nota ${i}`,
      body: `Contenido de la nota número ${i} con información de ejemplo.`,
      items: kind === NOTE_KINDS.checklist ? [{ id: `i${i}-1`, text: `Tarea ${i}`, done: i % 3 === 0 }] : [],
      tags: [tags[i % tags.length]],
      color: null,
      pinned,
      private: privateNote,
      audio: null,
      attachment: null,
      updatedAt: Date.now() - i * 1000,
      createdAt: Date.now() - i * 1000,
    };
    notes.push(note);
  }
  return notes;
}

function measure(name, fn) {
  const start = process.hrtime.bigint();
  const result = fn();
  const end = process.hrtime.bigint();
  const ms = Number(end - start) / 1_000_000;
  console.log(`  ${name}: ${ms.toFixed(2)} ms`);
  return result;
}

for (const count of [100, 500, 1000]) {
  console.log(`\n--- ${count} notas ---`);
  const notes = makeNotes(count);

  const privateCount = Math.floor(count / 10);
  const groups = measure('selectNoteGroups (all)', () => selectNoteGroups(notes));
  assert.equal(groups.publicNotes.length, count - privateCount);
  assert.equal(groups.visiblePrivate.length, privateCount);
  assert.ok(groups.pinnedNotes.length > 0);

  const searchResult = measure('selectNoteGroups (search "Contenido")', () => selectNoteGroups(notes, { query: 'Contenido' }));
  assert.equal(searchResult.filteredPublic.length, count - privateCount);

  const emptySearch = measure('selectNoteGroups (search "zzznada")', () => selectNoteGroups(notes, { query: 'zzznada' }));
  assert.equal(emptySearch.filteredPublic.length, 0);

  const pinnedFilter = measure('selectNoteGroups (pinned)', () => selectNoteGroups(notes, { filter: 'pinned' }));
  assert.ok(pinnedFilter.filteredPublic.every((n) => n.pinned));

  const privateFilter = measure('selectNoteGroups (private)', () => selectNoteGroups(notes, { filter: 'private' }));
  assert.ok(privateFilter.visiblePrivate.length > 0);
  assert.equal(privateFilter.visiblePrivate.length, Math.floor(count / 10));

  const tagFilter = measure('selectNoteGroups (tag #Estudio)', () => selectNoteGroups(notes, { tag: '#Estudio' }));
  assert.ok(tagFilter.filteredPublic.every((n) => Array.isArray(n.tags) && n.tags.includes('#Estudio')));
}

console.log('\n--- Etiquetas (cientos de notas con tags repetidos) ---');
const manyNotes = makeNotes(1000);
const tags = measure('collectTags (1000 notas)', () => collectTags(manyNotes));
assert.ok(Array.isArray(tags));
assert.ok(tags.length > 0);
assert.ok(tags.includes('#Estudio'));
assert.ok(tags.includes('#Ideas'));

console.log('\n--- Notas privadas y ND-01 ---');
const privateNotes = manyNotes.filter((n) => n.private);
const exposedPrivate = privateNotes.filter((n) => canExposeInList(n));
assert.equal(exposedPrivate.length, 0, 'Una nota privada nunca debe exponerse en lista pública.');
const redacted = redactPrivateRecord(privateNotes[0], { title: 'Nota privada', body: 'Desbloquea para ver el contenido', kind: NOTE_KINDS.text, items: [], tags: [], color: null, pinned: false, audio: null, attachment: null, updatedAt: null });
assert.equal(redacted.title, 'Nota privada');
assert.equal(redacted.body, 'Desbloquea para ver el contenido');

console.log('\nnotes-performance-test: todas las verificaciones pasaron (100, 500, 1000 notas, filtros, búsqueda, fijadas, privadas, etiquetas).');

console.log('\n--- Regresiones de virtualización (NotesScreen.js) ---');
const notesSource = fs.readFileSync(path.join(root, 'src/screens/NotesScreen.js'), 'utf8');

// 1. FlatList (no SectionList) con numColumns fijo en 1
assert.match(notesSource, /import\s*\{\s*[^}]*\bFlatList\b[^}]*\}\s*from\s*['"]react-native['"]/, 'FlatList debe estar importado desde react-native.');
assert.ok(!notesSource.includes('SectionList'), 'SectionList no debe estar presente en NotesScreen.');
assert.match(notesSource, /numColumns=\{1\}/, 'FlatList debe tener numColumns fijo en 1.');

// 2. Modelo de filas: section, note, gridRow
assert.match(notesSource, /type:\s*'section'/, 'El modelo de filas debe incluir tipo section.');
assert.match(notesSource, /type:\s*'note'/, 'El modelo de filas debe incluir tipo note.');
assert.match(notesSource, /type:\s*'gridRow'/, 'El modelo de filas debe incluir tipo gridRow.');
assert.match(notesSource, /const rows\s*=\s*useMemo/, 'Debe existir un modelo de filas memoizado.');

// 3. Encabezados de ancho completo: nunca comparten fila con notas
assert.match(notesSource, /style=\{styles\.sectionFullWidth\}/, 'Los encabezados de sección deben envolverse en sectionFullWidth.');
assert.match(notesSource, /sectionFullWidth:\s*\{[^}]*width:\s*'100%'[^}]*\}/, 'sectionFullWidth debe definir width 100%.');
assert.match(notesSource, /item\.type\s*===\s*'section'/, 'renderItem debe distinguir filas de tipo section.');
assert.match(notesSource, /item\.type\s*===\s*'gridRow'/, 'renderItem debe distinguir filas de tipo gridRow.');

// 4. gridRow: pareja de notas sin mezclar secciones
assert.match(notesSource, /item\.left\s*&&\s*item\.right|item\.right\s*&&\s*item\.left|item\.right\s*\?/, 'gridRow debe renderizar pareja de notas.');
assert.match(notesSource, /pushGridRow/, 'El modelo de filas debe generar filas gridRow.');

// 5. Ausencia de ScrollView vertical anidado: Screen con scrollEnabled=false y View wrapper sin scroll
assert.match(notesSource, /scrollEnabled=\{false\}/, 'Screen debe tener scrollEnabled={false} para anular el ScrollView exterior.');
assert.match(notesSource, /<View\s+style=\{\{\s*flex:\s*1\s*\}\}>/, 'FlatList debe envolverse en un View sin scroll (flex: 1).');

// 6. Claves estables por nota y fila
assert.match(notesSource, /keyExtractor/, 'FlatList debe tener keyExtractor.');
assert.match(notesSource, /section-\$\{item\.title\}|row-section-/, 'Las filas de sección deben tener clave estable.');
assert.match(notesSource, /row-\$\{item\.type\}/, 'Las filas deben tener clave estable por tipo (note/gridRow).');

// 7. Apertura de notas después de cambiar vista
assert.match(notesSource, /<NoteRow\s+[^>]*grid=\{/, 'NoteRow debe recibir prop grid.');
assert.match(notesSource, /onOpen=\{openNote\}/, 'NoteRow debe usar onOpen para abrir notas.');
assert.match(notesSource, /\[openNote,\s*togglePin,\s*requestDelete,\s*toggleItemFromCard,\s*openCreate\]/, 'renderItem debe depender de openNote y handlers de acción.');

// 8. ND-01 y notas privadas: canExposeInList y redactPrivateRecord preservados
assert.match(notesSource, /canExposeInList\(note\)/, 'canExposeInList debe usarse para filtrar notas privadas.');
assert.match(notesSource, /redactPrivateRecord\(note,\s*PRIVATE_NOTE_PLACEHOLDER\)/, 'redactPrivateRecord debe usarse para notas privadas.');
assert.match(notesSource, /visiblePrivate/, 'visiblePrivate debe mantenerse para notas privadas.');

// 9. Búsqueda y filtros: headerContent y emptyContent
assert.match(notesSource, /ListHeaderComponent=\{headerContent\}/, 'ListHeaderComponent debe usarse para búsqueda y filtros.');
assert.match(notesSource, /ListEmptyComponent=\{emptyContent\}/, 'ListEmptyComponent debe usarse para estado vacío.');

// 10. Encabezados y notas nunca comparten misma fila: tipo section renderiza solo SectionTitle
assert.match(notesSource, /item\.type\s*===\s*'section'\)\s*\{/, 'Las filas de sección deben renderizar solo encabezados.');
assert.match(notesSource, /const note = item\.note;/, 'Las notas deben extraerse solo en la rama final de renderItem (nunca en filas de sección).');

console.log('notes-performance-test: regresiones de virtualización verificadas.');