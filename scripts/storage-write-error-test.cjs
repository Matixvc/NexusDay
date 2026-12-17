const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Module = require('node:module');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src') + path.sep;

function loadStorageErrors() {
  const filename = path.join(src, 'services/storageErrors.js');
  const source = fs.readFileSync(filename, 'utf8')
    .replace(/export const /g, 'const ')
    .replace(/export function /g, 'function ')
    .concat('\nmodule.exports = { STORAGE_ERROR_CODES, createStorageErrorBus, report, subscribe, acknowledge, storageErrorCode };');
  const sandbox = { module: { exports: {} }, exports: {}, Date, Infinity, Object, String, Set, Map };
  vm.runInNewContext(source, sandbox, { filename });
  return sandbox.module.exports;
}

function callback(file, binding, scope) {
  const source = fs.readFileSync(path.join(src, file), 'utf8');
  const ast = babel.parseSync(source, { configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
  let fn;
  babel.traverse(ast, {
    FunctionDeclaration(p) {
      if (p.node.id?.name === binding) fn = p.node;
    },
    VariableDeclarator(p) {
      if (p.node.id.name !== binding) return;
      const init = p.node.init;
      fn = init.type === 'CallExpression' ? init.arguments[0] : init;
    },
  });
  return Function(...Object.keys(scope), 'return (' + source.slice(fn.start, fn.end) + ')')(...Object.values(scope));
}

test('storage error bus reports codes, deduplicates and acknowledges', () => {
  const { STORAGE_ERROR_CODES, createStorageErrorBus } = loadStorageErrors();
  let now = 100;
  const bus = createStorageErrorBus({ now: () => now, dedupWindowMs: 1000 });
  const reports = [];
  const unsubscribe = bus.subscribe((report) => reports.push(report));

  assert.equal(bus.report(STORAGE_ERROR_CODES.STORAGE_FULL), 1);
  assert.equal(bus.report(STORAGE_ERROR_CODES.STORAGE_FULL), null);
  assert.deepEqual(JSON.parse(JSON.stringify(reports)), [{ id: 1, code: 'STORAGE_FULL' }]);
  assert.equal(bus.acknowledge(1), true);
  assert.equal(bus.report(STORAGE_ERROR_CODES.STORAGE_FULL), null);

  now = 1101;
  assert.equal(bus.report(STORAGE_ERROR_CODES.STORAGE_FULL), 2);
  assert.equal(bus.acknowledge(2), true);
  assert.equal(bus.report('not-a-code'), 3);
  assert.deepEqual(JSON.parse(JSON.stringify(reports.map(({ code }) => code))), [
    'STORAGE_FULL', 'STORAGE_FULL', 'UNKNOWN',
  ]);

  unsubscribe();
  assert.equal(bus.report(STORAGE_ERROR_CODES.WRITE_FAILED), 4);
  assert.equal(reports.length, 3);
});

test('storage errors classify ENOSPC, generic writes, corrupt JSON and unknowns', () => {
  const { STORAGE_ERROR_CODES, storageErrorCode } = loadStorageErrors();
  assert.equal(storageErrorCode(Object.assign(new Error('disk full'), { code: 'ENOSPC' })), STORAGE_ERROR_CODES.STORAGE_FULL);
  assert.equal(storageErrorCode(new Error('write failed')), STORAGE_ERROR_CODES.WRITE_FAILED);
  assert.equal(storageErrorCode(new Error('Unexpected token in JSON')), STORAGE_ERROR_CODES.CORRUPT_DATA);
  assert.equal(storageErrorCode(new Error('anything'), STORAGE_ERROR_CODES.UNKNOWN), STORAGE_ERROR_CODES.UNKNOWN);
});

test('storage.js reports ENOSPC and generic write failures while keeping false', async () => {
  const disk = new Map();
  const backend = {
    getItem: async (key) => disk.get(key) ?? null,
    setItem: async (key, value) => { disk.set(key, value); },
    removeItem: async (key) => { disk.delete(key); },
  };
  const originalLoad = Module._load;
  Module._load = function (id, ...args) {
    return id === '@react-native-async-storage/async-storage' ? backend : originalLoad.call(this, id, ...args);
  };
  const loader = require.extensions['.js'];
  require.extensions['.js'] = (mod, file) => {
    if (!file.startsWith(src)) return loader(mod, file);
    mod._compile(babel.transformFileSync(file, {
      babelrc: false, configFile: false, presets: ['babel-preset-expo'],
    }).code, file);
  };

  try {
    delete require.cache[require.resolve('../src/services/storageErrors')];
    delete require.cache[require.resolve('../src/services/storage')];
    const storageErrors = require('../src/services/storageErrors');
    const storage = require('../src/services/storage');
    const reports = [];
    const unsubscribe = storageErrors.subscribe((report) => reports.push(report));

    backend.setItem = async () => { throw Object.assign(new Error('disk full'), { code: 'ENOSPC' }); };
    assert.equal(await storage.saveValue('settings', {}), false);
    assert.equal(reports.at(-1).code, 'STORAGE_FULL');
    storageErrors.acknowledge(reports.at(-1).id);

    backend.setItem = async () => { throw new Error('generic write failure'); };
    assert.equal(await storage.saveValue('settings', {}), false);
    assert.equal(reports.at(-1).code, 'WRITE_FAILED');
    storageErrors.acknowledge(reports.at(-1).id);

    unsubscribe();
  } finally {
    Module._load = originalLoad;
    require.extensions['.js'] = loader;
  }
});

test('commit reports a mutateCollection failure and keeps false', async () => {
  const { report, storageErrorCode } = loadStorageErrors();
  const reports = [];
  const commit = callback('hooks/usePersistentCollection.js', 'commit', {
    hydrated: true,
    recoveryError: null,
    key: 'events',
    mutateCollection: async () => { throw new Error('generic write failure'); },
    report: (code) => reports.push(code),
    storageErrorCode,
  });

  assert.equal(await commit(() => []), false);
  assert.deepEqual(reports, ['WRITE_FAILED']);
});

test('loadValue reports corrupt JSON and keeps the fallback', async () => {
  const disk = new Map();
  const backend = {
    getItem: async (key) => disk.get(key) ?? null,
    setItem: async (key, value) => { disk.set(key, value); },
    removeItem: async (key) => { disk.delete(key); },
  };
  const originalLoad = Module._load;
  Module._load = function (id, ...args) {
    return id === '@react-native-async-storage/async-storage' ? backend : originalLoad.call(this, id, ...args);
  };
  const loader = require.extensions['.js'];
  require.extensions['.js'] = (mod, file) => {
    if (!file.startsWith(src)) return loader(mod, file);
    mod._compile(babel.transformFileSync(file, {
      babelrc: false, configFile: false, presets: ['babel-preset-expo'],
    }).code, file);
  };

  try {
    delete require.cache[require.resolve('../src/services/storageErrors')];
    delete require.cache[require.resolve('../src/services/storage')];
    const storageErrors = require('../src/services/storageErrors');
    const storage = require('../src/services/storage');
    const reports = [];
    const unsubscribe = storageErrors.subscribe((report) => reports.push(report));
    disk.set('settings', '{');

    assert.deepEqual(await storage.loadValue('settings', { safe: true }), { safe: true });
    assert.equal(reports.at(-1).code, 'CORRUPT_DATA');
    storageErrors.acknowledge(reports.at(-1).id);
    unsubscribe();
  } finally {
    Module._load = originalLoad;
    require.extensions['.js'] = loader;
  }
});
