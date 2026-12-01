const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const calendar = fs.readFileSync(path.join(root, 'src/screens/CalendarScreen.js'), 'utf8');
const schedule = fs.readFileSync(path.join(root, 'src/screens/ScheduleScreen.js'), 'utf8');
const routines = fs.readFileSync(path.join(root, 'src/screens/RoutinesScreen.js'), 'utf8');

for (const source of [calendar, schedule]) {
  assert.match(source, /initialValues/);
  assert.match(source, /JSON\.stringify\([^\n]*values[^\n]*initialValues/);
  assert.match(source, /title="¿Descartar cambios\?"/);
  assert.match(source, /confirmLabel="Descartar"/);
}
assert.match(calendar, /alarmNotificationId/);
assert.match(schedule, /alarmEnabled/);
assert.match(routines, /usePreventRemove\(formDirty[\s\S]*?pendingNavigationActionRef\.current = data\.action[\s\S]*?setDiscardOpen\(true\)/, 'Atrás debe pedir confirmación si la rutina tiene cambios.');
assert.match(routines, /const confirmDiscard[\s\S]*?setForm\(null\)[\s\S]*?requestAnimationFrame\(\(\) => navigation\.dispatch\(action\)\)/, 'Descartar debe continuar la acción Atrás original después de liberar el bloqueo.');
assert.match(routines, /onClose=\{\(\) => \{ setDiscardOpen\(false\); pendingNavigationActionRef\.current = null; \}\}/, 'Continuar editando debe conservar el borrador y cancelar la navegación pendiente.');
assert.match(routines, /onConfirm=\{confirmDiscard\}/, 'La confirmación debe reutilizar un único flujo de descarte protegido.');
console.log('form-dismiss-smoke-test: protección de borradores verificada');
