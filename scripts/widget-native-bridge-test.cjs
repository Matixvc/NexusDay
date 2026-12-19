const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const plugin = require('../plugins/withNexusWidgetHeadlessActions');

const provider = `package com.matix03.nexusday

import expo.modules.widgets.ExpoWidgetsAppWidgetProvider

class RoutinesWidgetProvider : ExpoWidgetsAppWidgetProvider("RoutinesWidget")
`;
const patched = plugin.patchProvider(provider);
assert.match(patched, /NexusWidgetActionService::class\.java/);
assert.match(patched, /target\?\.startsWith\("nex1\|"\)/);
assert.match(patched, /HeadlessJsTaskService\.acquireWakeLockNow/);
assert.match(patched, /super\.onReceive\(context, intent\)/);
assert.equal(plugin.patchProvider(patched), patched);

const service = plugin.serviceSource('com.matix03.nexusday');
assert.match(service, /class NexusWidgetActionService : HeadlessJsTaskService/);
assert.match(service, /HeadlessJsTaskConfig/);
assert.match(service, /LinearCountingRetryPolicy\(2, 1000\)/);
assert.match(service, /putString\("source", source\)/);
assert.match(service, /putString\("target", target\)/);
assert.match(service, /20000/);
assert.match(fs.readFileSync(path.join(root, 'index.js'), 'utf8'), /registerHeadlessTask\('NexusWidgetAction'/);
const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
assert.ok(app.expo.plugins.includes('./plugins/withNexusWidgetHeadlessActions'));
const bridgeIndex = app.expo.plugins.indexOf('./plugins/withNexusWidgetHeadlessActions');
const widgetsIndex = app.expo.plugins.findIndex((item) => Array.isArray(item) && item[0] === 'expo-widgets');
assert.ok(bridgeIndex < widgetsIndex, 'CNG mods execute in reverse order; bridge must be declared before expo-widgets');
assert.doesNotMatch(fs.readFileSync(path.join(root, 'App.js'), 'utf8'), /<WidgetInteractionSync/);
const generatedProvider = path.join(root, 'android/app/src/main/java/com/matix03/nexusday/RoutinesWidgetProvider.kt');
if (fs.existsSync(generatedProvider)) assert.match(fs.readFileSync(generatedProvider, 'utf8'), /NexusWidgetActionService::class\.java/);
console.log('widget-native-bridge-test: CNG provider, headless service, task registration and single writer verified');
