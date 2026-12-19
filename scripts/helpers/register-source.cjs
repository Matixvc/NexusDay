// Scoped to application source; Node and dependency loaders remain unchanged.
const path = require('node:path');
const babel = require('@babel/core');
const original = require.extensions['.js'];
const sourceRoot = path.resolve(__dirname, '../../src') + path.sep;
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(sourceRoot)) return original(module, filename);
  module._compile(babel.transformFileSync(filename, {
    babelrc: false, configFile: false, presets: [require.resolve('babel-preset-expo')],
  }).code, filename);
};
