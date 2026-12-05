import assert from 'node:assert/strict';
import { buildScopeGroups, scopeInclusions } from '../../src/features/calculator/build-scope.mjs';
import { categoryExamples } from '../../src/features/calculator/examples.mjs';
for (const example of Object.values(categoryExamples)) {
  const groups = buildScopeGroups(example.answers);
  const bullets = scopeInclusions(example.answers);
  assert.deepEqual(groups.map(group => group.id), ['foundation', 'core', 'complexity', 'preparation', 'handover']);
  for (const group of groups) {
    assert.equal(group.amount, undefined, 'Scope groups must not invent prices');
    assert.ok(bullets[group.id].length >= 3 && bullets[group.id].length <= 6);
  }
}
const ready = scopeInclusions({ data_preparation_level: 'clean' });
assert.ok(!ready.preparation.some(line => line.startsWith('Organize')));
const automatic = scopeInclusions({ action_mode: 'automatic', consequential: 'yes', department_count: 3 });
assert.ok(automatic.handover.some(line => line.includes('safeguards')));
assert.ok(automatic.handover.some(line => line.includes('across')));
const draft = scopeInclusions({ action_mode: 'draft', department_count: 1 });
assert.ok(draft.handover.some(line => line.includes('reviews drafts')));
assert.ok(!draft.handover.some(line => line.includes('safeguards')));
assert.ok(buildScopeGroups({})[2].factors.some(factor => factor.value === 'Not yet provided'));
console.log('PASS: five build groups and separate discovery across six examples, tailored inclusions and no invented prices.');
