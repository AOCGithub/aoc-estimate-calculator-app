// Approved presentation groups. Monetary results come from the shared versioned engine, never from these descriptions.
export function buildScopeGroups(answers = {}) {
  const value = (key) => answers[key] === undefined || answers[key] === null || answers[key] === ''
    ? 'Not yet provided' : String(answers[key]);
  const apps = Array.isArray(answers.systems) ? answers.systems.join(', ') : value('systems');
  const labels = {
    steps_band: { 1: 'One straightforward sequence', 2: 'Several stages or handoffs', 3: 'Connected stages across systems', 4: 'Extensive custom process' },
    variation_band: { 1: 'Same rules throughout', 2: 'A few standard groups', 3: 'Many customer-specific rules', 4: 'Interacting custom rules' },
    decision_band: { 1: 'Classification or drafts', 2: 'Several defined decisions', 3: 'Multiple decisions using tools and knowledge', 4: 'Planning across systems' },
    action_mode: { draft: 'Draft for review', approved: 'Act after approval', automatic: 'Routine actions within agreed limits' },
    data_preparation_level: { clean: 'Ready to use', existing: 'Needs review and organizing', partial: 'Some gaps remain', limited: 'Mostly held by staff', unknown: 'Not sure' },
    cadence: { monthly: 'Monthly', weekly: 'Weekly', daily: 'Daily', hourly: 'Hourly', realtime: 'As events happen' },
  };
  const factor = (label, key) => ({ label, value: labels[key]?.[answers[key]] || value(key) });
  return [
    {
      id: 'foundation', title: 'Initial Setup & Automation Foundation',
      summary: 'Establish the access, information structure and working arrangements needed for your first automation project.',
      included: 'This foundation supports future automation projects. For subsequent builds, we assess what can be reused and charge only for additional setup required. Software subscriptions are paid separately.',
      factors: [],
    },
    {
      id: 'core', title: 'Core Process Build',
      summary: 'Develop the agreed main workflow and its standard app actions.',
      included: 'Covers standard app configuration and build documentation. Testing, source checks and handover have their own allocations in this estimate. The agreed scope and any additional work are confirmed during discovery.',
      factors: [factor('Main process stages', 'steps_band'), factor('Run frequency', 'cadence')],
    },
    {
      id: 'complexity', title: 'Additional Implementation Complexity',
      summary: 'Additional work beyond the core build: substantial extra actions, matching information between apps, varying business rules, custom development or separate companies or business units.',
      included: 'App names and app count do not set the fee. The estimate reflects the actions and rules involved. We confirm uncertain requirements during discovery.',
      factors: [{ label: 'Apps involved', value: apps }, factor('Rule variations', 'variation_band'), factor('Business-rule range', 'rule_count_band'), ...(answers.solution === 'agent' ? [factor('AI decision scope', 'decision_band')] : [])],
    },
    {
      id: 'preparation', title: 'Documents & Data Preparation',
      summary: 'Review and organize source material, identify gaps with the client, and prepare instructions and data for the process.',
      included: 'Includes source validation, plus any preparation allowance based on readiness. Who prepares missing information is planning context, not a separate charge. Overlapping document and data answers are not separate charges.',
      factors: [factor('Available instructions', 'documentation_readiness'), factor('Readiness', 'data_preparation_level'), factor('Preparation owner', 'data_preparation_owner'), factor('Source location', 'data_information_location')],
    },
    {
      id: 'handover', title: 'Approvals, Testing & Team Handover',
      summary: 'Approval setup, testing, safeguards and team handover, with extra work based on your scope.',
      included: 'This price covers basic testing, a simple review step and standard handover, plus any additional safeguards or rollout work. Additional safeguards are scoped by the actual work, not a charge for every user or department.',
      factors: [factor('Action and review approach', 'action_mode'), ...(answers.action_mode === 'automatic' ? [factor('Consequential actions', 'consequential')] : []), factor('People involved', 'people_count'), factor('Teams involved', 'department_count')],
    },
  ];
}

export function scopeInclusions(answers = {}) {
  const ready = answers.data_preparation_level === 'clean';
  return {
    discovery: [
      'Confirm the process, goals and requirements with your team',
      'Review the required apps, account access and source material',
      'Prepare the implementation plan and final fixed-price proposal',
      'Confirm assumptions, exclusions and any discovery credit',
    ],
    foundation: [
      'Kickoff and initial Q&A: clarify responsibilities, answer setup questions and collect the information needed to begin',
      'Account setup guidance: help establish the client-owned accounts and subscriptions required for the approved project',
      'Access and permissions: coordinate invitations, agency access and user roles, then check that access works',
      'Documentation setup: establish where instructions, source documents and business rules will be maintained',
      'Project coordination: setup emails, questions, follow-ups and coordination with your team or existing providers',
      'Working procedures: agree communication, approvals, testing responsibilities and handover arrangements',
    ],
    core: [
      'Develop the agreed sequence of process steps and handoffs',
      'Configure the agreed main workflow and standard app actions',
      'Document the build and agreed operating behavior',
    ],
    complexity: [
      'Review the actual actions required in each app',
      Number(answers.variation_band) > 1 ? 'Scope the different business rules and exceptions described' : 'Confirm the standard business rules and any exceptions',
      'Confirm whether matching information between apps, custom development or separate companies or business units are needed',
      'Identify work beyond the core allowance during discovery',
    ],
    preparation: ready ? [
      'Validate that the supplied instructions and data are ready to use',
      'Confirm the approved sources and who maintains them',
      'Flag any gaps found during discovery before adding preparation work',
    ] : [
      'Review existing documents and source data',
      'Identify missing instructions or conflicting information with your team',
      'Organize and prepare the agreed source material',
      'Confirm business rules and who supplies missing information',
    ],
    handover: [
      answers.action_mode === 'automatic' ? 'Define action limits and exception handling for automatic actions' : 'Confirm who reviews drafts and approves changes',
      ...(answers.action_mode === 'automatic' && answers.consequential === 'yes' ? ['Scope safeguards for actions affecting money, stock, orders or sensitive records'] : []),
      Number(answers.department_count) > 1 ? 'Confirm ownership and handoffs across the participating teams' : 'Confirm the process owner and team handover',
      'Agree checks to confirm the finished process works as agreed and any additional training needs',
      'Provide basic testing, simple review setup and standard team handover',
    ],
  };
}
