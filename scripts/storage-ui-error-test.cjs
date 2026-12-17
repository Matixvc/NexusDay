const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src') + path.sep;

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

function jsxPropExpression(file, componentName, propName, scope) {
  const source = fs.readFileSync(path.join(src, file), 'utf8');
  const ast = babel.parseSync(source, { configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
  let expression;
  babel.traverse(ast, {
    JSXElement(p) {
      if (p.node.openingElement.name?.name !== componentName) return;
      const attribute = p.node.openingElement.attributes.find((item) => item.name?.name === propName);
      if (attribute?.value?.expression) expression = attribute.value.expression;
      p.stop();
    },
  });
  assert.ok(expression, `${componentName}.${propName} should exist`);
  return Function(...Object.keys(scope), 'return (' + source.slice(expression.start, expression.end) + ')')(...Object.values(scope));
}

test('ConfirmSheet remains open when onConfirm returns false', async () => {
  const confirmSheetPress = callback('components/ui/Sheet.js', 'confirmSheetPress', {});
  const closed = [];

  await confirmSheetPress(async () => false, () => closed.push('closed'));
  assert.deepEqual(closed, []);

  await confirmSheetPress(async () => true, () => closed.push('closed'));
  assert.deepEqual(closed, ['closed']);
});

test('expense privacy change propagates false without success', async () => {
  const togglePrivate = callback('screens/ExpensesScreen.js', 'togglePrivate', {
    PRIVATE_ACTIONS: { removePrivacy: 'remove-privacy', mutate: 'mutate' },
    runExpenseAction: async (_expense, _action, _prompt, onAuthorized) => onAuthorized(),
    updateExpense: async () => false,
  });

  assert.equal(await togglePrivate({ id: 'expense', private: false }), false);
});

test('ExpensesScreen passes removeExpense false to ConfirmSheet', async () => {
  const onConfirm = jsxPropExpression('screens/ExpensesScreen.js', 'ConfirmSheet', 'onConfirm', {
    confirmId: 'expense',
    removeExpense: async () => false,
  });
  assert.equal(await onConfirm(), false);
});

test('HabitsScreen passes removeHabit false to ConfirmSheet', async () => {
  const onConfirm = jsxPropExpression('screens/HabitsScreen.js', 'ConfirmSheet', 'onConfirm', {
    confirmId: 'habit',
    removeHabit: async () => false,
  });
  assert.equal(await onConfirm(), false);
});

test('habit notification completion requires a confirmed mutation', async () => {
  const reports = [];
  const completeHabit = callback('services/notifications.js', 'completeHabit', {
    todayKey: () => '2099-01-01',
    KEYS: { habits: 'habits' },
    mutateCollection: async () => false,
    report: (code) => reports.push(code),
    STORAGE_ERROR_CODES: { WRITE_FAILED: 'WRITE_FAILED' },
    storageErrorCode: () => 'WRITE_FAILED',
  });

  assert.equal(await completeHabit('habit'), false);
  assert.deepEqual(reports, ['WRITE_FAILED']);
});

test('habit notification completion preserves the successful behavior', async () => {
  const completeHabit = callback('services/notifications.js', 'completeHabit', {
    todayKey: () => '2099-01-01',
    KEYS: { habits: 'habits' },
    mutateCollection: async (_key, transform) => Boolean(transform([
      { id: 'habit', marks: [], notificationId: 'notification' },
    ])),
    report: () => {},
    STORAGE_ERROR_CODES: { WRITE_FAILED: 'WRITE_FAILED' },
    storageErrorCode: () => 'WRITE_FAILED',
  });

  assert.equal(await completeHabit('habit'), true);
});

test('duplicate habit notification responses complete only once', async () => {
  let completions = 0;
  let cancellations = 0;
  const handledResponses = new Set();
  const handleNotificationResponse = callback('services/notifications.js', 'handleNotificationResponse', {
    isSupported: () => true,
    Notifications: { DEFAULT_ACTION_IDENTIFIER: 'default' },
    ACTIONS: { complete: 'complete', snooze: 'snooze' },
    handledResponses,
    completeHabit: async () => { completions += 1; return true; },
    cancel: async () => { cancellations += 1; return true; },
  });
  const response = {
    actionIdentifier: 'complete',
    notification: {
      request: {
        identifier: 'habit-notification',
        content: { data: { source: 'nexusday', kind: 'habit', itemId: 'habit' } },
      },
    },
  };

  await handleNotificationResponse(response);
  await handleNotificationResponse(response);

  assert.equal(completions, 1);
  assert.equal(cancellations, 1);
});

test('routine alarm cleanup failure keeps the editor and does not claim the alarm is disabled', async () => {
  const notices = [];
  const forms = [];
  const save = callback('screens/RoutinesScreen.js', 'save', {
    routinesBusy: false,
    savingRef: { current: false },
    form: {
      id: 'routine', name: 'Rutina', description: '', icon: 'checkCircle', color: 'violet',
      weekdays: [1], startTime: '10:00', endTime: '', enabled: true,
      alarmEnabled: true, alarmLeadMinutes: 15,
    },
    routines: [{ id: 'routine', alarmLeadMinutes: 15 }],
    normalizeAlarmLead: () => 15,
    updateRoutine: async (_id, patch) => patch.alarmLeadMinutes === null
      ? { ok: false }
      : { ok: true, item: { id: 'routine' } },
    createRoutine: async () => ({ ok: true, item: { id: 'routine' } }),
    syncRoutineAlarm: async () => ({ alarmNotificationId: null, notice: null }),
    operationMessage: () => 'falló',
    setNotice: (message) => notices.push(message),
    setForm: (value) => forms.push(value),
  });

  await save();
  assert.deepEqual(notices, ['La rutina se guardó, pero no se pudo actualizar el aviso']);
  assert.deepEqual(forms, []);
});

test('restore routine alarm patch failure does not publish partial snapshot', async () => {
  const published = [];
  const cancelled = [];
  const restoreBackup = callback('context/AppDataContext.js', 'restoreBackup', {
    withPreferenceLock: (operation) => operation(),
    routines: {
      recoveryError: false,
      runExclusive: (operation) => operation({ items: [], setSnapshot: (value) => published.push(value) }),
    },
    withCollectionLock: (operation) => operation(),
    validateRestoreSnapshot: () => null,
    completeBackupCollections: () => ({
      activities: [], events: [], birthdays: [], notes: [], habits: [], expenses: [],
      routines: [{ id: 'routine', alarmNotificationId: null }],
    }),
    loadJSON: async () => [],
    KEYS: {
      activities: 'activities', events: 'events', birthdays: 'birthdays', notes: 'notes',
      habits: 'habits', expenses: 'expenses', routines: 'routines', settings: 'settings',
      userName: 'userName', tabConfig: 'tabConfig',
    },
    preferenceCoordinators: {
      settings: { getSnapshot: () => ({ confirmed: {} }), replaceWithinLock: () => {} },
      userName: { replaceWithinLock: () => {} },
      tabConfig: { replaceWithinLock: () => {} },
    },
    activities: { replaceAll: () => {} },
    events: { replaceAll: () => {} },
    birthdays: { replaceAll: () => {} },
    notes: { replaceAll: () => {} },
    habits: { replaceAll: () => {} },
    expenses: { replaceAll: () => {} },
    persistRestoreSnapshot: async () => {},
    Notif: { cancelAlarm: async () => {}, cancel: async (id) => cancelled.push(id) },
    resyncReminders: async () => ({
      eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [],
      eventAlarmPatches: [], birthdayAlarmPatches: [], noteAlarmPatches: [],
      routinePatches: [{ id: 'routine', alarmNotificationId: 'alarm' }],
      failures: [],
    }),
    mutateLockedCollection: async () => false,
  });

  const result = await restoreBackup({ routines: [] });
  assert.deepEqual(published, [[{ id: 'routine', alarmNotificationId: null }]]);
  assert.deepEqual(cancelled, ['alarm']);
  assert.deepEqual(result, { dataRestored: true, notificationsRecreated: false });
});

test('restore routine alarm patch success publishes the complete snapshot', async () => {
  const published = [];
  const restoreBackup = callback('context/AppDataContext.js', 'restoreBackup', {
    withPreferenceLock: (operation) => operation(),
    routines: {
      recoveryError: false,
      runExclusive: (operation) => operation({ items: [], setSnapshot: (value) => published.push(value) }),
    },
    withCollectionLock: (operation) => operation(),
    validateRestoreSnapshot: () => null,
    completeBackupCollections: () => ({
      activities: [], events: [], birthdays: [], notes: [], habits: [], expenses: [],
      routines: [{ id: 'routine', alarmNotificationId: null }],
    }),
    loadJSON: async () => [],
    KEYS: {
      activities: 'activities', events: 'events', birthdays: 'birthdays', notes: 'notes',
      habits: 'habits', expenses: 'expenses', routines: 'routines', settings: 'settings',
      userName: 'userName', tabConfig: 'tabConfig',
    },
    preferenceCoordinators: {
      settings: { getSnapshot: () => ({ confirmed: {} }), replaceWithinLock: () => {} },
      userName: { replaceWithinLock: () => {} },
      tabConfig: { replaceWithinLock: () => {} },
    },
    activities: { replaceAll: () => {} },
    events: { replaceAll: () => {} },
    birthdays: { replaceAll: () => {} },
    notes: { replaceAll: () => {} },
    habits: { replaceAll: () => {} },
    expenses: { replaceAll: () => {} },
    persistRestoreSnapshot: async () => {},
    Notif: { cancelAlarm: async () => {}, cancel: async () => {} },
    resyncReminders: async () => ({
      eventPatches: [], birthdayPatches: [], habitPatches: [], activityPatches: [],
      eventAlarmPatches: [], birthdayAlarmPatches: [], noteAlarmPatches: [],
      routinePatches: [{ id: 'routine', alarmNotificationId: 'alarm' }],
      failures: [],
    }),
    mutateLockedCollection: async (_key, transform) => Boolean(transform([])),
  });

  const result = await restoreBackup({ routines: [] });
  assert.equal(published.length, 2);
  assert.deepEqual(published[0], [{ id: 'routine', alarmNotificationId: null }]);
  assert.deepEqual(published[1], [{ id: 'routine', alarmNotificationId: 'alarm' }]);
  assert.deepEqual(result, { dataRestored: true, notificationsRecreated: true });
});
