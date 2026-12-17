const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
require('./helpers/register-source.cjs');

const { SELECTABLE_SURFACE_MODES } = require('../src/theme/surfaces');
const { ACCENT_THEMES } = require('../src/theme/accents');
const { buildWidgetPalette, contrastRatio } = require('../src/services/widgetPalette');

const keys = ['background', 'surface', 'text', 'textMuted', 'accent', 'accentText', 'border', 'success', 'danger'];
for (const surface of SELECTABLE_SURFACE_MODES) {
  for (const accent of ACCENT_THEMES) {
    const palette = buildWidgetPalette(surface.id, accent.id);
    assert.deepEqual(Object.keys(palette).sort(), [...keys].sort());
    assert.ok(contrastRatio(palette.text, palette.background) >= 4.5, `${surface.id}/${accent.id}: text/background`);
    assert.ok(contrastRatio(palette.accentText, palette.accent) >= 4.5, `${surface.id}/${accent.id}: accentText/accent`);
    assert.ok(['#FFFFFF', '#0A0A0A'].includes(palette.accentText));
  }
}

function loadWidget(name) {
  let widget;
  const filename = path.join(__dirname, '../src/widgets', `${name}.js`);
  const { code } = babel.transformFileSync(filename, { babelrc: false, configFile: false, presets: ['babel-preset-expo'] });
  vm.runInNewContext(code, { exports: {}, require: (id) => id === 'expo-widgets'
    ? { createWidget: (_name, source, initial) => { widget = { source, initial }; return widget; } } : {} });
  const source = fs.readFileSync(filename, 'utf8');
  const globals = { _jsx: (type, props) => ({ type, ...props }), _jsxs: (type, props) => ({ type, ...props }) };
  for (const match of source.matchAll(/import \{([^}]+)\} from '@expo\/ui\/jetpack-compose([^']*)'/g)) {
    for (const component of match[1].split(',').map((value) => value.trim())) {
      globals[component] = match[2] ? (...args) => ({ name: component, args }) : component;
    }
  }
  return { ...widget, render: vm.runInNewContext(`(${widget.source})`, globals) };
}

const sticky = loadWidget('StickyNoteWidget');
assert.ok(sticky.render(sticky.initial, { colorScheme: 'light' }).type);

for (const name of ['ScheduleWidget', 'DayWidget', 'CalendarWidget', 'RoutinesWidget', 'NextClassWidget', 'QuickNoteWidget', 'NotesWidget', 'StickyNoteWidget']) {
  const source = fs.readFileSync(path.join(__dirname, '../src/widgets', `${name}.js`), 'utf8');
  assert.match(source, /props\?\.palette/, `${name} must read props.palette`);
}

const syncSource = fs.readFileSync(path.join(__dirname, '../src/components/ScheduleWidgetSync.js'), 'utf8');
assert.match(syncSource, /useAccentTheme/);
assert.match(syncSource, /buildWidgetPalette\(surfaceId, accentId\)/);
assert.match(syncSource, /registry\.instances, palette/);

const ast = babel.parseSync(syncSource, { babelrc: false, configFile: false, parserOpts: { plugins: ['jsx'] } });
let signatureDeclaration;
babel.traverse(ast, {
  FunctionDeclaration(p) {
    if (p.node.id.name === 'getWidgetContentSignature') signatureDeclaration = p.node;
  },
});
const signature = Function(`return (${syncSource.slice(signatureDeclaration.start, signatureDeclaration.end)})`)();
assert.notEqual(signature({ palette: buildWidgetPalette('light', 'verde') }), signature({ palette: buildWidgetPalette('dark', 'verde') }));

console.log('widget-palette-test: 18 combinations, contrast, fallback and theme republication verified');
