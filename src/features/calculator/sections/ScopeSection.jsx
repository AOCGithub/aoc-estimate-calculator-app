export function ScopeSection({ state, fields }) {
  const hasAnswer = (id) =>
    state.answers[id] !== null && state.answers[id] !== undefined && state.answers[id] !== '';
  const complexityIds = [
    'steps_band',
    'variation_band',
  ];
  const rolloutIds = [
    'people_count',
    'department_count',
  ];
  const answeredCount = (ids) => ids.filter(hasAnswer).length;
  const progress = (ids) => `${answeredCount(ids)} of ${ids.length}`;

  return (
    <>
      <h2>Review the connected process.</h2>
      <p>Review the main pricing factors: process complexity, team size, and approval requirements. Detailed requirements are confirmed during paid discovery.</p>
      {state.analysis ? (
        <div className="subtle">
          <strong>{state.analysis.title}</strong>
          <p>{state.analysis.summary}</p>
          <span className="proposed">
            Initial technical direction: {state.analysis.solution}. AOC confirms the approach during paid discovery.
          </span>
        </div>
      ) : (
        <div className="subtle">
          Your description is preserved. Review the estimate inputs below; detailed requirements are confirmed during paid discovery.
        </div>
      )}

      <details
        className="optional-section required-section estimate-details"
        name="estimate-essentials"
        defaultOpen={answeredCount(complexityIds) < complexityIds.length}
      >
        <summary>
          <span>Process complexity</span>
          <span className="disclosure-meta">{progress(complexityIds)} answered</span>
        </summary>
        <p className="helper">Approximate answers are enough. Missing complexity answers default to Moderate unless a higher known answer applies.</p>
        {state.analysis?.classification?.reason && (
          <p className="proposed">Proposed classification: {state.analysis.classification.reason}</p>
        )}
        {fields.select('steps_band', 'How many stages and handoffs are involved?', [
          [1, 'One straightforward sequence'],
          [2, 'Several stages or handoffs'],
          [3, 'Connected stages across systems'],
          [4, 'Extensive custom process'],
        ])}
        {fields.select('variation_band', 'How much do the rules vary?', [
          [1, 'The same rules throughout'],
          [2, 'A few standard groups'],
          [3, 'Many customer-specific rules'],
          [4, 'Interacting custom rules across operations'],
        ])}
        {state.answers.solution === 'agent' && fields.select('decision_band', 'What decisions should AI help with?', [
          [1, 'Classify information or prepare drafts'],
          [2, 'Several bounded decisions'],
          [3, 'Multiple decisions using tools and knowledge'],
          [4, 'Plan across systems'],
        ])}
      </details>
      <details
        className="optional-section required-section estimate-details"
        name="estimate-essentials"
        defaultOpen={
          answeredCount(complexityIds) === complexityIds.length
          && answeredCount(rolloutIds) < rolloutIds.length
        }
      >
        <summary>
          <span>2. Team and rollout</span>
          <span className="disclosure-meta">{progress(rolloutIds)} required</span>
        </summary>
        <p className="helper">People and departments affect the fixed-price estimate. Unknown workload uses a disclosed planning assumption.</p>
        <div className="grid">
          {fields.input('people_count', 'How many people work on this process?', 'Approximate total people involved.', 'number', { min: '1' })}
          {fields.input('department_count', 'How many teams or departments?', 'Count participating teams once.', 'number', { min: '1' })}
        </div>
        {fields.select('cadence', 'How often should it run?', [
          ['monthly', 'Monthly'],
          ['weekly', 'Weekly'],
          ['daily', 'Daily'],
          ['hourly', 'Hourly'],
          ['realtime', 'As events happen'],
        ], 'Used for a planning estimate only; the actual schedule is confirmed during paid discovery.')}
      </details>
      <details className="optional-section estimate-details" name="estimate-essentials">
        <summary>Action and review approach</summary>
        <p className="helper">If not yet decided, the estimate assumes review-first handling.</p>
        {fields.select('action_mode', 'What should happen before a message is sent or a record changes?', [
          ['draft', 'Prepare a draft for a person to review'],
          ['approved', 'Make the change after a person approves it'],
          ['automatic', 'Allow routine actions within agreed limits'],
        ])}
        {state.answers.action_mode === 'automatic' && fields.select(
          'consequential',
          'Could those automatic actions affect money, stock, orders, or sensitive records?',
          [['yes', 'Yes'], ['no', 'No']],
          'Consequential automatic actions need additional safeguards.',
        )}
      </details>
      {state.analysis?.uncertainties?.length > 0 && (
        <div className="warning">
          {state.analysis.uncertainties.map((uncertainty) => <div key={uncertainty}>{uncertainty}</div>)}
        </div>
      )}
    </>
  );
}
