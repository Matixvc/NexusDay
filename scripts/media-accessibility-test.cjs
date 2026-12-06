// Executes the real component with native boundaries stubbed; not a TalkBack/device test.
const vm = require('vm');
const babel = require('@babel/core');
const assert = require('assert/strict');
const code = babel.transformFileSync(require('node:path').join(__dirname, '../src/components/ui/media.js'), {
  babelrc: false,
  configFile: false,
  presets: ['babel-preset-expo']
}).code;
let recorder = {
  recording: false,
  busy: false
};
const moduleExports = {};
const jsx = (type, props) => ({
  type,
  ...props
});
const theme = {
  themedStyles: x => x,
  colors: {},
  radius: {},
  spacing: {},
  typography: {
    body: {}
  }
};
vm.runInNewContext(code, {
  exports: moduleExports,
  require: id => {
    if (id.startsWith('@babel/runtime/')) return require(id);
    if (id.includes('jsx-runtime')) return {
      jsx,
      jsxs: jsx
    };
    if (id === 'react') return {
      useEffect() {}
    };
    if (id === 'react-native') return {
      Pressable: 'Pressable',
      Text: 'Text',
      View: 'View'
    };
    if (id.includes('/theme')) return theme;
    if (id.includes('useRecorder')) return {
      useRecorder: () => recorder
    };
    if (id.includes('services/audio')) return {
      isAvailable: () => true,
      formatSeconds: String
    };
    return {};
  }
});
const nodes = t => !t || typeof t !== 'object' ? [] : Array.isArray(t) ? t.flatMap(nodes) : [t, ...nodes(t.children)];
for (const [recording, busy] of [[false, false], [true, false], [true, true]]) {
  recorder = {
    recording,
    busy
  };
  const outer = moduleExports.VoiceRecorder({});
  const tree = outer.type(outer);
  const button = nodes(tree).find(n => n.type === 'Pressable');
  assert.equal(button.accessibilityRole, 'button');
  assert.equal(button.accessibilityLabel, recording ? 'Detener grabación' : 'Grabar nota de voz');
  assert.equal(button.accessibilityState.disabled, busy);
  assert.equal(button.accessibilityState.busy, busy);
  assert.equal(button.disabled, busy);
}
console.log('Audio accessibility: idle, recording and busy passed (JS component tree).');
