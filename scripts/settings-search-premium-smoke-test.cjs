const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/services/settingsSearch.js'), 'utf8');
const executable = `${source.replace(/export /g, '')}\nmodule.exports = { SETTINGS_SECTIONS, SETTINGS_INDEX, normalizeSettingsQuery, searchSettings };`;
const sandbox = { module: { exports: {} }, exports: {}, Object, String };
vm.runInNewContext(executable, sandbox);
const { SETTINGS_SECTIONS, SETTINGS_INDEX, normalizeSettingsQuery, searchSettings } = sandbox.module.exports;
const screen = fs.readFileSync(path.join(root, 'src/screens/SettingsScreen.js'), 'utf8');
const accordion = fs.readFileSync(path.join(root, 'src/components/ui/Accordion.js'), 'utf8');

assert.equal(SETTINGS_SECTIONS.length, 7, 'Ajustes debe conservar exactamente siete categorías principales.');
assert.equal(normalizeSettingsQuery('  BIOMETRÍA  '), 'biometria');
assert.equal(normalizeSettingsQuery('Color de ACENTO'), 'color de acento');
assert.deepEqual(Array.from(searchSettings('tema'), (item) => item.id), ['theme']);
assert.deepEqual(Array.from(searchSettings('huella'), (item) => item.id), ['biometrics']);
assert.deepEqual(Array.from(searchSettings('restaurar'), (item) => item.id), ['backup-import']);
assert.ok(searchSettings('sonido').some((item) => item.id === 'notifications'));
assert.equal(searchSettings('resultado inexistente').length, 0);
assert.equal(searchSettings('').length, 0);
assert.ok(SETTINGS_INDEX.every((item) => SETTINGS_SECTIONS.some((section) => section.id === item.sectionId)));
assert.ok(SETTINGS_INDEX.every((item) => !/nota privada|gasto privado/i.test(item.detail)), 'El índice no debe incorporar contenido privado del usuario.');
assert.match(screen, /placeholder="Buscar en Ajustes"/);
assert.match(screen, /setOpenSection\(sectionId\)/);
assert.match(screen, /scrollRef\.current\?\.scrollTo/);
assert.match(screen, /Keyboard\.dismiss\(\)/);
assert.match(screen, /accessibilityLiveRegion="polite"/);
assert.match(screen, /openSection === 'profile'/);
assert.match(screen, /onToggle=\{\(open\) => setOpenSection\(open \? 'profile' : null\)\}/);
assert.match(accordion, /accessibilityState=\{\{ expanded: open \}\}/);
assert.match(accordion, /reduceMotion \? 0 : 180/);

console.log('settings-search-premium-smoke-test: normalización, aliases, resultados y privacidad verificados');
