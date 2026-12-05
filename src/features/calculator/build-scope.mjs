// Approved presentation groups. Monetary calibration is intentionally not inferred
// from legacy app counts or from AI-generated descriptions.
export function buildScopeGroups(answers = {}) {
  const value = (key) => answers[key] === undefined || answers[key] === null || answers[key] === ''
    ? 'Not yet provided' : String(answers[key]);
  const apps = Array.isArray(answers.systems) ? answers.systems.join(', ') : value('systems');
  const labels = {
    steps_band: { 1: 'One straightforward sequence', 2: 'Several stages or handoffs', 3: 'Connected stages across systems', 4: 'Extensive custom process' },
    variation_band: { 1: 'Same rules throughout', 2: 'A few standard groups', 3: 'Many customer-specific rules', 4: 'Interacting custom rules' },
    decision_band: { 1: 'Classification or drafts', 2: 'Several bounded decisions', 3: 'Multiple decisions using tools and knowledge', 4: 'Planning across systems' },
    action_mode: { draft: 'Draft for review', approved: 'Act after approval', automatic: 'Routine actions within agreed limits' },
    data_preparation_level: { clean: 'Ready to use', existing: 'Needs review and organizing', partial: 'Some gaps remain', limited: 'Mostly held by staff', unknown: 'Not sure' },
    cadence: { monthly: 'Monthly', weekly: 'Weekly', daily: 'Daily', hourly: 'Hourly', realtime: 'As events happen' },
  };
  const factor = (label, key) => ({ label, value: labels[key]?.[answers[key]] || value(key) });
  return [
    {
      id: 'discovery', title: 'Discovery & Implementation Plan',
      summary: 'Confirm the process, review the apps and sources, and prepare the implementation plan and fixed-price proposal.',
      included: 'Paid first. Fully credited toward the build when proceeding within 30 days; counted once in the eligible project total.',
      factors: [{ label: 'Apps to review', value: apps }, factor('Workspace', 'workspace_context'), factor('AI account', 'ai_account_context')],
    },
    {
      id: 'core', title: 'Initial Setup & Core Build',
      summary: 'Routine onboarding, access coordination, environment setup and the main process build.',
      included: 'Includes standard app configuration, basic testing, documentation, a simple review step and standard handover. Exact base allowances are confirmed during discovery.',
      factors: [factor('Main process stages', 'steps_band'), factor('Run frequency', 'cadence')],
    },
    {
      id: 'complexity', title: 'Additional Implementation Complexity',
      summary: 'Additional work beyond the core build: substantial extra actions, related-record mapping, varying business rules, custom development or multiple entities.',
      included: 'App names and app count do not set the fee. A simple ERP lookup does not imply an enterprise-sized build. Unknown work requires review, not a zero allowance.',
      factors: [{ label: 'Apps involved', value: apps }, factor('Rule variations', 'variation_band'), ...(answers.solution === 'agent' ? [factor('AI decision scope', 'decision_band')] : [])],
    },
    {
      id: 'preparation', title: 'Documents & Data Preparation',
      summary: 'Review and organize source material, identify gaps with the client, and prepare instructions and data for the process.',
      included: 'One combined preparation allowance based on readiness and who does the work. Overlapping document and data answers are not separate charges.',
      factors: [factor('Available instructions', 'documentation_readiness'), factor('Readiness', 'data_preparation_level'), factor('Preparation owner', 'data_preparation_owner'), factor('Source location', 'data_information_location')],
    },
    {
      id: 'handover', title: 'Approvals, Testing & Team Handover',
      summary: 'Additional approval paths, exception handling, expanded acceptance testing and team rollout beyond the core allowance.',
      included: 'Basic testing, a simple review step and standard handover are already included in the core build. Additional safeguards are scoped by the actual work, not a charge for every user or department.',
      factors: [factor('Action and review approach', 'action_mode'), ...(answers.action_mode === 'automatic' ? [factor('Consequential actions', 'consequential')] : []), factor('People involved', 'people_count'), factor('Teams involved', 'department_count')],
    },
  ].map(group => ({ ...group, amount: null, pricingStatus: 'pending-calibration' }));
}

// The discovery payment is an allocation of the eligible total, not an extra
// fee on top of it. Unknown prices must stay unknown throughout this summary.
export function discoveryPaymentSchedule(projectTotal, discoveryFee, creditEligible = true) {
  const valid = amount => Number.isFinite(amount) && amount >= 0;
  if (!valid(projectTotal) || !valid(discoveryFee) || discoveryFee > projectTotal) return null;
  const credit = creditEligible ? discoveryFee : 0;
  const buildBalance = projectTotal - credit;
  return { discoveryDue: discoveryFee, credit, buildBalance, totalPaid: discoveryFee + buildBalance };
}
