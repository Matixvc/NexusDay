const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const theme = read('src/theme/theme.js');
const surfaces = read('src/theme/surfaces.js');
const primitives = read('src/components/ui/primitives.js');
const inputs = read('src/components/ui/inputs.js');
const switches = read('src/components/ui/Switch.js');
const sheets = read('src/components/ui/Sheet.js');

// NVP-01: a documented, shared foundation instead of screen-local magic numbers.
assert.match(theme, /export const interaction = \{[\s\S]*minimumTouchTarget: 48[\s\S]*comfortableControlHeight: 52/, 'Los fundamentos deben declarar objetivos Android de 48 dp y controles cómodos de 52 dp.');
assert.match(surfaces, /id: 'nex'[\s\S]*background: '#[0-9A-F]{6}'[\s\S]*violet: '#[0-9A-F]{6}'/, 'Nex debe conservar una superficie grafito-violeta explícita.');
assert.match(surfaces, /isNex \? surface\.tokens\.violet : accent\.accent/, 'Nex debe conservar violeta estructural sin borrar los acentos históricos.');

// NVP-02: shared visual and accessibility behavior.
assert.match(primitives, /function LoadingState\(/, 'Debe existir un estado de carga compartido.');
assert.match(primitives, /accessibilityRole="progressbar"[\s\S]*accessibilityLiveRegion="polite"/, 'La carga compartida debe anunciarse a TalkBack sin interrumpir agresivamente.');
assert.match(primitives, /emptyTitle[\s\S]*accessibilityRole="header"/, 'Los estados vacíos deben exponer su título como encabezado.');
assert.match(primitives, /tone === 'danger' \? 'alert' : 'status'/, 'Los avisos deben distinguir alertas destructivas de estados informativos.');
assert.match(primitives, /styles\.pillLabel[\s\S]*maxFontSizeMultiplier=\{2\}/, 'Los indicadores compactos deben admitir texto ampliado al 200% sin forzar una sola línea.');
assert.doesNotMatch(primitives, /styles\.pillLabel[^>]*numberOfLines=\{1\}/, 'Los indicadores compactos no deben truncar texto ampliado a una línea.');
for (const source of [primitives, inputs, switches]) {
  assert.match(source, /interaction\.(minimumTouchTarget|comfortableControlHeight)/, 'Los controles compartidos deben consumir los fundamentos Android comunes.');
}

assert.match(inputs, /accessibilityLabel=\{accessibilityLabel \|\| label\}/, 'Los campos deben conservar la etiqueta enviada por la pantalla o usar su etiqueta visible.');
assert.match(inputs, /accessibilityHint=\{accessibilityHint \|\| hint\}/, 'Los campos deben exponer instrucciones a TalkBack.');
assert.match(inputs, /accessibilityState=\{\{ disabled, invalid: Boolean\(error\) \}\}/, 'Los campos deben anunciar errores y deshabilitación.');
assert.match(inputs, /accessibilityRole="alert"[\s\S]*accessibilityLiveRegion="polite"/, 'Los errores de campo deben anunciarse de forma estructural.');

assert.match(switches, /accessibilityHint=\{accessibilityHint\}/, 'Los switches deben reenviar su explicación accesible.');
assert.match(sheets, /accessibilityRole="header"/, 'Los títulos de sheets deben formar parte de la jerarquía de TalkBack.');
assert.match(sheets, /accessibilityRole="radio"[\s\S]*accessibilityState=\{\{ selected \}\}/, 'Las opciones de selección única deben anunciar su estado.');
assert.match(sheets, /accessibilityLabel=\{confirmLabel\}[\s\S]*accessibilityRole="button"/, 'La confirmación destructiva debe tener nombre y rol explícitos.');
assert.match(primitives, /bottom:\s*layout\.fabInset \+ insets\.bottom/, 'El FAB debe respetar el inset inferior real del sistema.');
assert.doesNotMatch(primitives, /styles\.statLabel[^>]*numberOfLines=\{1\}/, 'Las estadísticas deben crecer con texto ampliado.');

console.log('visual-foundations-smoke-test: fundamentos Nex y componentes accesibles verificados');
