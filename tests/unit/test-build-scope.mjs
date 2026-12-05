import assert from 'node:assert/strict';
import { buildScopeGroups, discoveryPaymentSchedule } from '../../src/features/calculator/build-scope.mjs';
import { categoryExamples } from '../../src/features/calculator/examples.mjs';

for (const example of Object.values(categoryExamples)) {
  const groups = buildScopeGroups(example.answers);
  assert.deepEqual(groups.map(group => group.id), ['discovery', 'core', 'complexity', 'preparation', 'handover']);
  assert.ok(groups.every(group => group.amount === null && group.pricingStatus === 'pending-calibration'));
  assert.ok(groups.every(group => group.factors.length));
  const changedApps = buildScopeGroups({ ...example.answers, systems: 'ERP, Other ERP, Gmail, Slack, Shopify' });
  assert.deepEqual(changedApps.map(group => group.amount), groups.map(group => group.amount));
  assert.match(changedApps[2].factors[0].value, /ERP/);
}
assert.equal(buildScopeGroups({})[2].factors[0].value, 'Not yet provided');
assert.deepEqual(discoveryPaymentSchedule(6000, 900), { discoveryDue: 900, credit: 900, buildBalance: 5100, totalPaid: 6000 });
assert.deepEqual(discoveryPaymentSchedule(6000, 900, false), { discoveryDue: 900, credit: 0, buildBalance: 6000, totalPaid: 6900 });
for (const [total, fee] of [[null, 900], [6000, null], [NaN, 900], [6000, -1], [100, 900]]) {
  assert.equal(discoveryPaymentSchedule(total, fee), null);
}
console.log('Five-group scope: six categories, unknown pricing, no per-app charge and discovery credit checks passed.');
