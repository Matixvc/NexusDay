const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const settings = fs.readFileSync(path.join(root, 'src/screens/SettingsScreen.js'), 'utf8');

const sections = [
  "section={SETTINGS_SECTIONS[0]}",
  "section={SETTINGS_SECTIONS[1]}",
  "section={SETTINGS_SECTIONS[2]}",
  "section={SETTINGS_SECTIONS[3]}",
  "section={SETTINGS_SECTIONS[4]}",
  "section={SETTINGS_SECTIONS[5]}",
  "section={SETTINGS_SECTIONS[6]}",
];
const positions = sections.map((marker) => settings.indexOf(marker));
assert.ok(positions.every((position) => position >= 0), 'Deben existir los siete grupos NVP-05.');
assert.ok(positions.every((position, index) => index === 0 || position > positions[index - 1]), 'Los grupos deben respetar la jerarquía aprobada.');
assert.doesNotMatch(settings, /<SettingsSection title="Notificaciones y permisos"/);
assert.doesNotMatch(settings, /<SettingsSection title="Tutorial y ayuda"/);
assert.doesNotMatch(settings, /<SettingsSection title="Acerca de NexusDay"/);

// Profile remains local, readable at large text sizes and not a simulated account.
assert.match(settings, /Perfil local · sin cuenta ni sincronización externa/);
assert.doesNotMatch(settings, /name\.trim\(\)[\s\S]{0,100}numberOfLines=\{1\}/);
assert.match(settings, /styles\.profileSummary/);
assert.match(settings, /profileSummary\.upcomingEvents/);
assert.match(settings, /label="Personalizar apariencia"[\s\S]*label="Privacidad"[\s\S]*label="Notificaciones"[\s\S]*label="Respaldos"/);

// Theme choices stay real and accessible across White, Dark and Nex.
assert.match(settings, /SELECTABLE_SURFACE_MODES\.map/);
assert.match(settings, /accessibilityRole="radiogroup"/);
assert.match(settings, /accessibilityRole="radio"/);
assert.match(settings, /ThemePreview/);
assert.doesNotMatch(settings, /appearanceCard:[^\n]*shadowOpacity/);
assert.match(settings, /fieldLabel:\s*\{[^}]*color:\s*colors\.text/s, 'Las etiquetas de apariencia deben usar texto semántico en todos los temas.');

// Android permissions, alarm truthfulness and help remain directly reachable.
assert.match(settings, /section=\{SETTINGS_SECTIONS\[2\]\}[\s\S]*?Notificaciones[\s\S]*?Micrófono[\s\S]*?Alarmas exactas/);
assert.match(settings, /Sonido y vibración dependen del canal/);
assert.match(settings, /Linking\.openSettings\(\)/);
assert.match(settings, /section=\{SETTINGS_SECTIONS\[6\]\}[\s\S]*?label="Ver el tutorial otra vez"/);
assert.doesNotMatch(settings, /necesita una[\s\S]{0,120}versi[oó]n de desarrollo/i, 'La ayuda no debe presentar una limitación de Expo Go como requisito de la APK instalada.');
assert.match(settings, /Estado actual:/, 'La descripción del widget debe distinguir el estado actual del valor inicial.');
assert.match(settings, /headerLeft=[\s\S]*?navigation\.canGoBack\(\)/);

console.log('settings-profile-premium-smoke-test: NVP-05 hierarchy, accessibility and preserved contracts verified');
