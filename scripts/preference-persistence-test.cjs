const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadCoordinator() {
  const filename = path.join(__dirname, '../src/services/preferences.js');
  const source = fs.readFileSync(filename, 'utf8')
    .replace(/export function /g, 'function ')
    .replace(/export async function /g, 'async function ')
    .concat('\nmodule.exports = { createPreferenceCoordinator, readPreference };');
  const sandbox = { module: { exports: {} }, exports: {}, Promise, Set };
  vm.runInNewContext(source, sandbox, { filename });
  return sandbox.module.exports;
}

const { createPreferenceCoordinator, readPreference } = loadCoordinator();
const plain = (value) => JSON.parse(JSON.stringify(value));
const nextTurn = () => new Promise((resolve) => setImmediate(resolve));

async function main() {
  {
    assert.deepEqual(plain(await readPreference({ read: async () => 'stored', fallback: 'default' })), { ok: true, value: 'stored' });
    assert.deepEqual(plain(await readPreference({ read: async () => null, fallback: 'default' })), { ok: true, value: 'default' });
    assert.deepEqual(plain(await readPreference({ read: async () => { throw new Error('read failed'); }, fallback: 'default' })), {
      ok: false,
      value: 'default',
      error: 'storage-read-failed',
    });
  }

  {
    const published = [];
    const coordinator = createPreferenceCoordinator({
      initialValue: 'old',
      persist: async () => true,
      publish: (value) => published.push(value),
    });
    const result = await coordinator.update('new');
    assert.deepEqual(plain(result), { ok: true, value: 'new' });
    assert.deepEqual(published, ['new']);
    assert.equal(coordinator.getSnapshot().confirmed, 'new');
  }

  {
    const published = [];
    const coordinator = createPreferenceCoordinator({
      initialValue: 'old',
      persist: async () => false,
      publish: (value) => published.push(value),
    });
    const result = await coordinator.update('new');
    assert.equal(result.ok, false);
    assert.equal(result.value, 'old');
    assert.deepEqual(published, []);
    assert.equal(coordinator.getSnapshot().desired, 'old');
  }

  {
    const stored = { value: 'before' };
    const first = createPreferenceCoordinator({
      initialValue: stored.value,
      persist: async (value) => { stored.value = value; return true; },
      publish: () => {},
    });
    await first.update('after');
    const restarted = createPreferenceCoordinator({
      initialValue: stored.value,
      persist: async () => true,
      publish: () => {},
    });
    assert.equal(restarted.getSnapshot().confirmed, 'after');
  }

  {
    const releases = [];
    const persisted = [];
    const published = [];
    const coordinator = createPreferenceCoordinator({
      initialValue: 0,
      persist: (value) => new Promise((resolve) => releases.push(() => { persisted.push(value); resolve(true); })),
      publish: (value) => published.push(value),
    });
    const one = coordinator.update(1);
    const two = coordinator.update((value) => value + 1);
    await nextTurn();
    releases.shift()();
    await nextTurn();
    releases.shift()();
    assert.deepEqual(plain(await Promise.all([one, two])), [{ ok: true, value: 1 }, { ok: true, value: 2 }]);
    assert.deepEqual(persisted, [1, 2]);
    assert.deepEqual(published, [1, 2]);
  }

  {
    let attempts = 0;
    const published = [];
    const coordinator = createPreferenceCoordinator({
      initialValue: 'old',
      persist: async () => ++attempts > 1,
      publish: (value) => published.push(value),
    });
    assert.equal((await coordinator.update('new')).ok, false);
    assert.deepEqual(plain(await coordinator.retry()), { ok: true, value: 'new' });
    assert.deepEqual(published, ['new']);
  }

  {
    let release;
    const published = [];
    const coordinator = createPreferenceCoordinator({
      initialValue: 'old',
      persist: () => new Promise((resolve) => { release = resolve; }),
      publish: (value) => published.push(value),
    });
    const pending = coordinator.update('new');
    await Promise.resolve();
    coordinator.dispose();
    release(true);
    assert.deepEqual(plain(await pending), { ok: true, value: 'new' });
    assert.deepEqual(published, []);
  }

  {
    const coordinator = createPreferenceCoordinator({
      initialValue: 'safe',
      persist: async () => { throw new Error('storage unavailable'); },
      publish: () => assert.fail('failed writes must not publish'),
    });
    assert.equal((await coordinator.update('unsafe')).ok, false);
    assert.equal(coordinator.getSnapshot().confirmed, 'safe');
  }

  console.log('preference-persistence-test: success, failure, queue, retry, restart and disposal verified');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
