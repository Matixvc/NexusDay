const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');

function readConstExport(file, name, nextExport) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const pattern = new RegExp(`export const ${name} = ([\\s\\S]*?);\\r?\\n\\r?\\nexport const ${nextExport}`);
  const match = source.match(pattern);
  if (!match) throw new Error(`No se pudo leer ${name} desde ${file}`);
  return vm.runInNewContext(`(${match[1]})`, Object.create(null));
}

function loadPureModule(file, exportNames) {
  const source = fs.readFileSync(path.join(root, file), 'utf8').replace(/\bexport\s+/g, '');
  return vm.runInNewContext(`${source}\n;({ ${exportNames.join(', ')} })`, Object.create(null));
}

function channel(value) {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const bytes = hex.match(/[0-9a-f]{2}/gi).map((part) => Number.parseInt(part, 16));
  return 0.2126 * channel(bytes[0]) + 0.7152 * channel(bytes[1]) + 0.0722 * channel(bytes[2]);
}

function contrast(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertContrast(label, foreground, background, minimum = 4.5) {
  const ratio = contrast(foreground, background);
  assert(ratio >= minimum, `${label}: ${foreground} sobre ${background} da ${ratio.toFixed(2)}:1 (< ${minimum}:1)`);
}

const surfaceModule = loadPureModule('src/theme/surfaces.js', [
  'SURFACE_MODES',
  'SELECTABLE_SURFACE_MODES',
  'DEFAULT_SURFACE_ID',
  'getSurfaceMode',
  'isSurfaceId',
  'normalizeSurfaceId',
  'resolveSurfacePreference',
  'findTokenCollisions',
  'resolveComponentRoles',
]);
const accentModule = loadPureModule('src/theme/accents.js', [
  'ACCENT_THEMES',
  'DEFAULT_ACCENT_ID',
  'getAccentTheme',
  'isAccentId',
  'resolveAccent',
]);
const themeSource = fs.readFileSync(path.join(root, 'src/theme/theme.js'), 'utf8');
const brand = readConstExport('src/theme/theme.js', 'brand', 'spacing');
const overlay = themeSource.match(/Object\.assign\(\{ overlay: '([^']+)'/)?.[1];
const surfaces = surfaceModule.SURFACE_MODES;
const accents = accentModule.ACCENT_THEMES;
const expectedIds = ['light', 'dark', 'mono', 'nex'];
const selectableIds = ['light', 'dark', 'nex'];
const historicalAccentIds = ['verde', 'cian', 'azul', 'rojo', 'amarillo', 'purpura'];
const tokenKeys = Object.keys(surfaces[0].tokens).sort();
const colorfulRoleKeys = ['violet', 'violetSoft', 'violetInk', 'blue', 'blueSoft', 'blueInk', 'editorialSurface', 'editorialInk', 'selectedSurface', 'progressTrack', 'violetContainer', 'onVioletContainer', 'mintContainer', 'onMintContainer', 'coralContainer', 'onCoralContainer', 'amberContainer', 'onAmberContainer', 'blueContainer', 'onBlueContainer'];
const visual04ExtensionKeys = new Set(['blue', 'blueSoft', 'blueInk', 'blueContainer', 'onBlueContainer']);
const stableSurfaceHashes = {
  light: 'ca4f584ec9517390d52528443bc8073e0ea988e5450898727f2686ac192aeeb1',
  dark: 'e74a6b5f9ae1abacaa47cb569bc7c599494ef3b4395bc3f87e9cdff441675f63',
};

assert(JSON.stringify(surfaces.map((mode) => mode.id)) === JSON.stringify(expectedIds), 'Deben existir exactamente Claro, Oscuro, Blanco y negro y Nex.');
assert(JSON.stringify(surfaceModule.SELECTABLE_SURFACE_MODES.map((mode) => mode.id)) === JSON.stringify(selectableIds), 'Solo Blanco, Oscuro y Nex deben ofrecerse como temas seleccionables.');
assert(JSON.stringify(surfaceModule.SELECTABLE_SURFACE_MODES.map((mode) => mode.label)) === JSON.stringify(['Blanco', 'Oscuro', 'Nex']), 'Los nombres visibles de los temas deben ser Blanco, Oscuro y Nex.');
assert(surfaceModule.DEFAULT_SURFACE_ID === 'nex', 'Nex debe ser la identidad visual por defecto.');
assert(surfaceModule.getSurfaceMode('desconocido').id === 'nex', 'Una superficie desconocida debe caer en Nex.');
assert(surfaceModule.normalizeSurfaceId('amoled') === 'mono', 'El identificador histórico amoled debe resolver a Blanco y negro.');
assert(surfaceModule.isSurfaceId('amoled'), 'El identificador histórico amoled debe seguir siendo aceptado.');
assert(
  JSON.stringify(surfaceModule.resolveSurfacePreference('amoled')) === JSON.stringify({ surfaceId: 'mono', shouldPersist: true }),
  'La preferencia amoled debe solicitar persistencia explícita de su migración.',
);
assert(
  JSON.stringify(surfaceModule.resolveSurfacePreference('dark')) === JSON.stringify({ surfaceId: 'dark', shouldPersist: false }),
  'Una preferencia vigente no debe reescribirse.',
);
assert(JSON.stringify(accents.map((accent) => accent.id)) === JSON.stringify(historicalAccentIds), 'Deben conservarse exactamente los seis acentos históricos.');
assert(overlay, 'No se pudo leer el overlay real del runtime.');
for (const [id, expectedHash] of Object.entries(stableSurfaceHashes)) {
  const mode = surfaces.find((surface) => surface.id === id);
  const stableMode = { ...mode, tokens: Object.fromEntries(Object.entries(mode.tokens).filter(([key]) => !visual04ExtensionKeys.has(key))) };
  const actualHash = crypto.createHash('sha256').update(JSON.stringify(stableMode)).digest('hex');
  assert(actualHash === expectedHash, `${id}: la identidad visual de Blanco/Oscuro no debe cambiar durante NEX-PRO-S2.`);
}

for (const surface of surfaces) {
  assert(colorfulRoleKeys.every((key) => key in surface.tokens), `${surface.id}: faltan roles cromáticos reutilizables.`);
  assert(JSON.stringify(Object.keys(surface.tokens).sort()) === JSON.stringify(tokenKeys), `${surface.id}: conjunto de tokens distinto.`);

  const tokens = surface.tokens;
  for (const background of [tokens.background, tokens.elevated, tokens.surface, tokens.surfaceAlt]) {
    assertContrast(`${surface.id}.text`, tokens.text, background);
    assertContrast(`${surface.id}.textSecondary`, tokens.textSecondary, background);
    assertContrast(`${surface.id}.textMuted`, tokens.textMuted, background);
    assertContrast(`${surface.id}.mint`, tokens.mint, background);
    assertContrast(`${surface.id}.amber`, tokens.amber, background);
    assertContrast(`${surface.id}.coral`, tokens.coral, background);
    assertContrast(`${surface.id}.blue`, tokens.blue, background);
  }
  assertContrast(`${surface.id}.mintInk`, tokens.mintInk, tokens.mint);
  assertContrast(`${surface.id}.amberInk`, tokens.amberInk, tokens.amber);
  assertContrast(`${surface.id}.coralInk`, tokens.coralInk, tokens.coral);
  assertContrast(`${surface.id}.blueInk`, tokens.blueInk, tokens.blue);
  assertContrast(`${surface.id}.editorialInk`, tokens.editorialInk, tokens.editorialSurface);
  for (const tone of ['Violet', 'Mint', 'Coral', 'Amber', 'Blue']) {
    assertContrast(`${surface.id}.on${tone}Container`, tokens[`on${tone}Container`], tokens[`${tone.toLowerCase()}Container`]);
  }

  for (const accent of accents) {
    const resolved = accentModule.resolveAccent(accent, surface.id);
    const roles = surfaceModule.resolveComponentRoles(surface, resolved);
    if (surface.id === 'nex') {
      assert(roles.identity === tokens.violet, `nex/${accent.id}: la estructura debe permanecer violeta.`);
      assert(roles.identityInk === tokens.violetInk, `nex/${accent.id}: la tinta estructural debe permanecer violeta.`);
      assert(roles.cardSurface === tokens.surface, `nex/${accent.id}: las tarjetas deben usar la superficie Nex simplificada.`);
      assert(roles.featuredSurface === tokens.violetContainer, `nex/${accent.id}: los destacados deben usar el contenedor violeta.`);
    } else {
      assert(roles.identity === resolved.accent, `${surface.id}/${accent.id}: el tema existente debe conservar su identidad por acento.`);
      assert(roles.identityInk === resolved.accentInk, `${surface.id}/${accent.id}: el tema existente debe conservar su tinta por acento.`);
      assert(roles.cardSurface === tokens.editorialSurface, `${surface.id}/${accent.id}: las tarjetas existentes no deben cambiar.`);
      assert(roles.featuredSurface === tokens.selectedSurface, `${surface.id}/${accent.id}: los destacados existentes no deben cambiar.`);
    }
    assertContrast(`${surface.id}/${accent.id}.componentIdentity`, roles.identityInk, roles.identity);
    assertContrast(`${surface.id}/${accent.id}.componentFeatured`, roles.featuredInk, roles.featuredSurface);
    if (surface.id === 'mono') {
      const values = [resolved.accent, resolved.accentInk];
      assert(values.every((value) => /^#([0-9a-f]{2})\1\1$/i.test(value)), 'Blanco y negro no puede mostrar cromas del acento.');
      assert(resolved.accentSoft.startsWith('rgba(239, 239, 239,'), 'El relleno de acento monocromático debe usar gris neutro.');
    }
    const combined = { overlay, ...tokens, accent: resolved.accent, accentSoft: resolved.accentSoft, accentInk: resolved.accentInk, ...brand };
    const seen = new Map();
    for (const [key, value] of Object.entries(combined)) {
      const previous = seen.get(value);
      assert(!previous, `${surface.id}/${accent.id}: ${previous} y ${key} comparten ${value}`);
      seen.set(value, key);
    }
    for (const background of [tokens.background, tokens.elevated, tokens.surface, tokens.surfaceAlt]) {
      assertContrast(`${surface.id}/${accent.id}.accent`, resolved.accent, background);
    }
    assertContrast(`${surface.id}/${accent.id}.accentInk`, resolved.accentInk, resolved.accent);
  }
}

assertContrast('primaryAction', brand.onPrimaryAction, brand.primaryAction);
console.log(`OK: ${surfaces.length} superficies, ${accents.length} acentos y ${surfaces.length * accents.length} combinaciones válidas.`);
