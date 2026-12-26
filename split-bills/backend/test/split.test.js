import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitEqually, calculateBalances, suggestPayments } from '../split.js';

test('uneven split adds up exactly', () => {
  assert.deepEqual(splitEqually(10000, ['a', 'b', 'c']), { a: 3334, b: 3333, c: 3333 });
});

test('balances, settlements and suggestions', () => {
  const expenses = [{ amount: 90000, paidBy: 'a', shares: splitEqually(90000, ['a', 'b', 'c']) }];
  const balances = calculateBalances(['a', 'b', 'c'], expenses, [{ from: 'b', to: 'a', amount: 30000 }]);
  assert.deepEqual(balances, { a: 30000, b: 0, c: -30000 });
  assert.deepEqual(suggestPayments(balances), [{ from: 'c', to: 'a', amount: 30000 }]);
});
