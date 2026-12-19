const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const calendar = read('src/screens/CalendarScreen.js');
const notes = read('src/screens/NotesScreen.js');
const schedule = read('src/screens/ScheduleScreen.js');
const routines = read('src/screens/RoutinesScreen.js');
const home = read('src/screens/HomeScreen.js');
const daySections = read('src/screens/home/DaySections.js');

for (const heading of ['Información principal', 'Fecha y hora', 'Categoría', 'Recordatorios y alarmas', 'Notas', 'Personalización']) {
  assert.match(calendar, new RegExp(`title=["']${heading}["']`), `El editor de eventos debe mostrar la sección ${heading}.`);
}
assert.match(calendar, /monthFocus:\s*\{[^}]*minHeight:\s*68/, 'El resumen de fecha debe ser compacto.');
assert.match(notes, /<FlatList[\s\S]*initialNumToRender=\{10\}[\s\S]*windowSize=\{9\}/, 'Notas debe conservar y ajustar su lista virtualizada.');
assert.match(notes, /const NoteRow = memo/, 'Las tarjetas de notas deben seguir memoizadas.');
assert.match(schedule, /const scheduledDays = new Set\(activities\.map/, 'El resumen semanal debe calcular días programados reales.');
assert.match(schedule, /label=\{`Semana · \$\{scheduledDays\}/, 'La métrica semanal debe explicar sus días.');
assert.match(schedule, /accessibilityLabel=\{`\$\{option\.long\}/, 'El selector semanal debe anunciar nombres completos.');
assert.match(routines, /Organiza hábitos recurrentes y marca el progreso de cada día\./, 'Rutinas debe usar una introducción breve.');
assert.match(home, /data\.dayState === 'free' \? FREE_DAY_ART/, 'Día a Día debe distinguir visualmente un día libre.');
assert.match(daySections, /nowSurface:\s*\{[^}]*minHeight:\s*112/, 'La tarjeta Ahora debe ser compacta.');

console.log('daily-experience-qa03-smoke-test: densidad, jerarquía, accesibilidad y virtualización verificadas');
