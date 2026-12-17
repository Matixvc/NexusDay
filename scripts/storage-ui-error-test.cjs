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
