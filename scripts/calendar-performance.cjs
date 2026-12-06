// Synthetic host benchmark of the production selector, never device/app data.
const path = require('node:path');
const babel = require('@babel/core');
const originalLoader = require.extensions['.js'];
const sourceRoot = path.resolve(__dirname, '../src') + path.sep;
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(sourceRoot)) return originalLoader(module, filename);
  module._compile(babel.transformFileSync(filename, {
    babelrc: false, configFile: false, presets: ['babel-preset-expo'],
  }).code, filename);
};
const { buildCalendarWidgetWindow } = require('../src/services/widgetCalendarMonth');
const pad = value => String(value).padStart(2, '0');
const input = {
  now: new Date(2026, 11, 4, 12),
  events: Array.from({ length: 1000 }, (_, i) => ({
    id: `e${i}`, title: 'Fixture', dateKey: `2026-12-${pad(i % 28 + 1)}`, time: '09:00', leadMinutes: -1,
  })),
  birthdays: Array.from({ length: 200 }, (_, i) => ({
    id: `b${i}`, name: 'Fixture', dateKey: `2000-${pad(i % 12 + 1)}-${pad(i % 28 + 1)}`,
  })),
  activities: Array.from({ length: 50 }, (_, i) => ({ id: `a${i}`, day: i % 7, title: 'Fixture', start: '10:00' })),
};
for (let i = 0; i < 5; i++) buildCalendarWidgetWindow(input);
const samples = [];
let snapshot;
for (let i = 0; i < 30; i++) {
  const start = performance.now();
  snapshot = buildCalendarWidgetWindow(input);
  samples.push(performance.now() - start);
}
samples.sort((a, b) => a - b);
console.log(JSON.stringify({
  scenario: '1000 events / 200 birthdays / 50 classes, 3 months', iterations: samples.length,
  medianMs: samples[15], p95Ms: samples[28], snapshotBytes: Buffer.byteLength(JSON.stringify(snapshot)),
}, null, 2));
