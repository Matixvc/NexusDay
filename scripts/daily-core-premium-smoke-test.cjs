const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const home = read('src/screens/HomeScreen.js');
const sections = read('src/screens/home/DaySections.js');
const schedule = read('src/screens/ScheduleScreen.js');
const routines = read('src/screens/RoutinesScreen.js');
const dashboard = read('src/services/dashboard.js');

// Día a Día: same information architecture, clearer hierarchy and semantic color.
assert.match(home, /CurrentActivitySection[\s\S]*TimedAgendaSection[\s\S]*AnytimeSection[\s\S]*Organizar mi día/, 'Debe conservar Ahora, Después, En cualquier momento y Organizar mi día.');
assert.match(home, /<Card variant="tinted" style=\{styles\.organizeCard\}/, 'Organizar mi día debe ser un módulo secundario y no competir con Ahora.');
assert.match(home, /style=\{styles\.permissionCard\}/, 'El aviso de permisos debe usar una superficie semántica contenida.');
assert.match(sections, /nowSurfaceActive: \{[^}]*borderColor: colors\.mint/, 'La actividad en curso debe usar menta semántica.');
assert.match(sections, /index === 0 \? styles\.timelineRowNext/, 'La siguiente actividad debe destacar sin añadir otra tarjeta.');
assert.match(sections, /completionAccent:[^\n]*colors\.mint/, 'Completar rutinas debe usar menta y no depender del acento personal.');
assert.match(sections, /reduceMotion[\s\S]*accentOpacity\.setValue[\s\S]*Animated\.timing/, 'La microinteracción debe seguir respetando movimiento reducido.');
assert.match(dashboard, /safe >= 48 \* 60[\s\S]*días/, 'Los compromisos lejanos deben expresarse en días y no en cientos de horas.');

// Horario: expressive timeline, real states and untruncated content.
assert.match(schedule, /NEX_SCHEDULE_FREE_DAY_ART = require\('[^']*nex-schedule-free-day\.jpg'\)/, 'El estado vacío debe reutilizar el recurso Nex existente.');
assert.match(schedule, /function scheduleStatus\(/, 'El horario debe distinguir estados visuales sin cambiar los registros.');
for (const state of ['current', 'upcoming', 'completed', 'suspended']) {
  assert.ok(schedule.includes(`'${state}'`), `El horario debe contemplar el estado ${state}.`);
}
assert.match(schedule, /styles\.scheduleTimeline/, 'Las clases deben formar una línea temporal común.');
assert.match(schedule, /accessibilityLabel=\{scheduleEntryLabel/, 'Cada entrada debe anunciar estado, título, horario y lugar a TalkBack.');
assert.doesNotMatch(schedule, /style=\{typography\.bodyStrong\} numberOfLines=\{2\}/, 'El título de una clase no debe truncarse a dos líneas.');
assert.doesNotMatch(schedule, /style=\{\[typography\.small, styles\.meta\]\} numberOfLines=\{1\}/, 'La ubicación no debe truncarse a una línea.');

// Rutinas: grouped editor, real loading and semantic progress.
for (const title of ['Identidad', 'Frecuencia', 'Horario', 'Alarma']) {
  assert.ok(routines.includes(`title="${title}"`), `El editor debe incluir la sección ${title}.`);
}
assert.match(routines, /!routinesHydrated \? <LoadingState label="Cargando rutinas…"/, 'LoadingState solo debe aparecer durante la hidratación real.');
assert.match(routines, /completed \? colors\.mint : routine\.color/, 'El progreso completado debe usar menta semántica.');
assert.match(routines, /tone=\{completed \? 'success'/, 'El estado hecho hoy debe usar el pill de éxito.');
assert.match(routines, /editorSection: \{[^}]*gap: spacing\.md/, 'Las secciones del editor deben agrupar controles sin crear pasos adicionales.');
assert.match(routines, /timeRow: \{[^}]*flexWrap: 'wrap'/, 'El horario debe refluír en 320 dp y con texto ampliado.');

console.log('daily-core-premium-smoke-test: jerarquía, estados, accesibilidad y recursos NVP-03 verificados');
