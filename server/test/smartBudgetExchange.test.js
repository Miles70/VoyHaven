import assert from 'node:assert/strict';
import test from 'node:test';
import { parseEcbReference, convertSmartBudget } from '../src/services/smartBudgetExchange.js';

test('ECB reference rates convert discovery caps to USD while leaving the booking currency untouched', async () => {
  const xml = '<Cube time="2026-12-21"><Cube currency="USD" rate="1.2"/><Cube currency="GBP" rate="0.8"/><Cube currency="TRY" rate="48"/></Cube>';
  const source = parseEcbReference(xml, Date.parse('2026-12-22'));
  for (const [currency, amount, expected] of [['EUR', 100, 120], ['GBP', 100, 150], ['TRY', 4800, 120]]) {
    const criteria = { stars: 5, budget: { currency, amount, nightly: true, exclusive: true } };
    const converted = await convertSmartBudget(criteria, 'USD', async () => source);
    assert.equal(converted.criteria.budget.amount, expected);
    assert.equal(converted.criteria.budget.currency, 'USD');
    assert.equal(converted.criteria.budget.nightly, true);
    assert.equal(converted.criteria.budget.exclusive, true);
    assert.equal(converted.budgetReference.currency, currency);
    assert.equal(criteria.budget.currency, currency);
  }
});
test('USD budgets do not touch the network; missing/stale FX fails clearly', async () => {
  const criteria = { budget: { amount: 150, currency: 'USD' } };
  assert.deepEqual(await convertSmartBudget(criteria, 'USD', () => { throw new Error('network'); }), { criteria });
  assert.throws(() => parseEcbReference('<Cube time="2026-11-21"/>', Date.parse('2026-12-22')), /stale/);
  await assert.rejects(convertSmartBudget({ budget: { amount: 150, currency: 'EUR' } }, 'USD', async () => ({ rates: {} })), { statusCode: 503 });
});
