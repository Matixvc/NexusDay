const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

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
for (const role of ['canvasSurface', 'raisedSurface', 'interactiveSurface', 'selectedSurface', 'warningSurface', 'destructiveSurface']) {
  assert.match(surfaces, new RegExp(`${role}:`), `La jerarquía semántica debe declarar ${role}.`);
}

// Contrast is computed from production tokens, never from copied palette fixtures.
const surfaceSandbox = {};
vm.runInNewContext(`${surfaces.replace(/export /g, '')}\n;globalThis.__surfaceModes = SURFACE_MODES;`, surfaceSandbox);
const luminance = (hex) => {
  const linear = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return (0.2126 * linear[0]) + (0.7152 * linear[1]) + (0.0722 * linear[2]);
};
const contrast = (foreground, background) => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};
for (const mode of surfaceSandbox.__surfaceModes) {
  const pairs = [
    ['text/background', mode.tokens.text, mode.tokens.background],
    ['textSecondary/elevated', mode.tokens.textSecondary, mode.tokens.elevated],
    ['onVioletContainer/violetContainer', mode.tokens.onVioletContainer, mode.tokens.violetContainer],
    ['onMintContainer/mintContainer', mode.tokens.onMintContainer, mode.tokens.mintContainer],
    ['onCoralContainer/coralContainer', mode.tokens.onCoralContainer, mode.tokens.coralContainer],
    ['onAmberContainer/amberContainer', mode.tokens.onAmberContainer, mode.tokens.amberContainer],
    ['onBlueContainer/blueContainer', mode.tokens.onBlueContainer, mode.tokens.blueContainer],
  ];
  for (const [name, foreground, background] of pairs) {
    assert.ok(contrast(foreground, background) >= 4.5, `${mode.id}: ${name} debe alcanzar contraste 4.5:1.`);
  }
}

for (const mode of surfaceSandbox.__surfaceModes) {
  for (const token of ['violet', 'mint', 'amber', 'coral', 'blue', 'danger']) {
    assert.ok(mode.tokens[token], `${mode.id}: debe declarar la familia semÃ¡ntica ${token}.`);
  }
}

const fonts = read('src/hooks/useFonts.js');
assert.match(fonts, /Manrope-SemiBold\.ttf'[\s\S]*weight: 600/, 'El peso 600 debe usar la cara SemiBold real y no sÃ­ntesis de Android.');
assert.match(theme, /body: \{[^\n]*fontWeight: '400'/, 'El cuerpo debe usar Regular para diferenciarse del énfasis editorial.');
assert.match(theme, /bodyStrong: \{[^\n]*fontWeight: '600'/, 'El cuerpo destacado debe usar SemiBold real.');
assert.match(primitives, /info: \{ backgroundColor: colors\.blueSoft, color: colors\.blue \}/, 'Los estados informativos deben usar azul semántico y no el acento personal.');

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
assert.match(primitives, /card:[\s\S]*?borderWidth: 0/, 'Las tarjetas ordinarias deben evitar borde, sombra y relleno simultáneos.');
assert.match(primitives, /minHeight: interaction\.comfortableControlHeight/, 'Los botones principales deben usar la altura cómoda compartida.');

console.log('visual-foundations-smoke-test: fundamentos Nex y componentes accesibles verificados');
