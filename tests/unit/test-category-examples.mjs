import assert from 'node:assert/strict';
import { categoryExamples } from '../../src/features/calculator/examples.mjs';
import Pricing from '../../public/approved-pricing.js';
import Engine from '../../public/journey-engine.js';

assert.deepEqual(Object.keys(categoryExamples).sort(), [...Pricing.simplified.activeAreaIds].sort());
const descriptions = new Set();
for (const [area, example] of Object.entries(categoryExamples)) {
  assert.ok(example.description.length > 300, `${area} includes a meaningful description`);
  assert.ok(!descriptions.has(example.description), `${area} has a distinct example`);
  descriptions.add(example.description);
  const requiredContext = ['systems', 'workspace_context', 'ai_account_context', 'documentation_readiness', 'data_information_location', 'data_preparation_level', 'data_preparation_owner'];
  for (const key of requiredContext) assert.ok(example.answers[key], `${area}: ${key}`);
  assert.ok(example.answers.team_time > 0 && example.answers.blended_hourly_cost > 0);
  const result = Engine.calculate({ ...example.answers, area, process_confirmed: true });
  assert.equal(result.commercialReady, true, `${area}: ${JSON.stringify(result.pending)}`);
  assert.deepEqual(result.errors, [], area);
  assert.equal(result.freed, example.answers.team_time * Pricing.simplified.freedFraction);
  assert.equal(result.capacity, result.freed * example.answers.blended_hourly_cost);
  assert.ok(Number.isFinite(result.payback) && result.payback > 0, `${area} has an illustrative ROI`);
  assert.equal(result.cash, null, 'examples do not invent confirmed cash savings');
  assert.equal(example.answers.action_mode, 'draft', 'examples retain human approval');
}
console.log('PASS: six distinct category examples have complete context and valid illustrative pricing/ROI.');
