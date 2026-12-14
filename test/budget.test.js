const { test } = require('node:test');
const assert = require('node:assert/strict');
const { budgetPlan, budgetFilter } = require('../lib/budget');
test('rounds down to cents so a multi-night stay cannot exceed budget', () => {
  const plan = budgetPlan({ market: 'Porto', budget: '100', nights: '3' });
  assert.equal(plan.maxNightly, 33.33);
  assert.equal(plan.currency, 'EUR');
  assert.equal(budgetFilter(plan).price.$lte.toString(), '33.33');
  assert.equal(budgetFilter(plan)['address.market'], 'Porto');
  assert.equal(budgetFilter(plan)['address.country_code'], 'PT');
});
test('rejects invalid, incomplete and operator-shaped budget requests', () => {
  for (const change of [{budget:'0'}, {budget:'-5'}, {budget:'1e3'}, {budget:'1.001'}, {budget:'1000001'}, {budget:{$gt:0}}, {nights:'0'}, {nights:'2.5'}, {nights:'366'}, {nights:undefined}, {market:'unknown'}, {market:{$ne:null}}, {budget:'0.01',nights:'2'}]) {
    assert.throws(() => budgetPlan({ market: 'Porto', budget: '500', nights: '5', ...change }));
  }
  assert.equal(budgetPlan({market:'Montreal',budget:'0.01',nights:'1'}).maxNightly,0.01);
});
