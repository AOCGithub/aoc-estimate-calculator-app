import { simplifiedRules } from '../../../lib/domain.js';
export function ScopeSection({ state, fields }) {
  const hasAnswer = (id) =>
    state.answers[id] !== null && state.answers[id] !== undefined && state.answers[id] !== '';
  const complexityIds = [
    'steps_band',
  ];
  const rolloutIds = [
    'people_count',
    'department_count',
  ];
  const answeredCount = (ids) => ids.filter(hasAnswer).length;
  const progress = (ids) => `${answeredCount(ids)} of ${ids.length}`;

  return (
    <>
      <h2>Review your process.</h2>
      <p>Review the suggested answers and correct anything that does not match your process. Approximate answers are enough; we confirm the details during discovery.</p>
      {state.analysis ? (
        <div className="subtle">
          <strong>{state.analysis.title}</strong>
          <p>{state.analysis.summary}</p>
          <span className="proposed">
            Suggested approach: {state.analysis.solution === 'agent' ? 'AI-assisted process' : 'Automated workflow'}. We confirm the design during discovery.
          </span>
        </div>
      ) : (
        <div className="subtle">
          Your description is preserved. Review the estimate inputs below; detailed requirements are confirmed during paid discovery.
        </div>
      )}

      <section
        className="optional-section required-section estimate-details"
      >
        <h3>
          <span>Process complexity</span>
          <span className="disclosure-meta">{progress(complexityIds)} answered</span>
        </h3>
        <p className="helper">Approximate answers are enough. If you are unsure, we include a reasonable allowance and confirm it during discovery.</p>
        {state.analysis?.classification?.reason && (
          <p className="proposed">Why these answers were suggested: {state.analysis.classification.reason}</p>
        )}
        {fields.select('steps_band', 'How many stages and handoffs are involved?', [
          [1, 'One straightforward sequence'],
          [2, 'Several stages or handoffs'],
          [3, 'Connected stages across systems'],
          [4, 'A large process with many stages and handoffs'],
          ['', 'Not sure yet'],
        ])}
        {state.answers.solution === 'agent' && fields.select('decision_band', 'What decisions should AI help with?', [
          [1, 'Classify information or prepare drafts'],
          [2, 'Several defined decisions'],
          [3, 'Decisions that use information from several sources'],
          [4, 'Choose and coordinate several steps across apps'],
          ['', 'Not sure yet'],
        ])}
      </section>
      <h3>Business rules and exceptions</h3>
      <p className="helper">The number of rules and how much they vary help estimate the work. We use the higher allowance once, rather than adding both together.</p>
        {fields.select('variation_band', 'How much do the rules vary?', [
          [1, 'The same rules throughout'],
          [2, 'A few standard groups'],
          [3, 'Many customer-specific rules'],
          [4, 'Rules depend on several related conditions'],
          ['', 'Not sure yet'],
        ])}
      {simplifiedRules.pricingInputs.filter(field => field.id === 'rule_count_band').map(field => <div key={field.id}>{fields.select(field.id, field.question, field.options, 'Think of different rates, approval conditions, customer requirements or exceptions, not technical steps. An approximate range is enough. If you are unsure, we include a reasonable allowance and confirm it during discovery.')}</div>)}
      <section
        className="optional-section required-section estimate-details"
      >
        <h3>
          <span>Team and handover</span>
          <span className="disclosure-meta">{progress(rolloutIds)} required</span>
        </h3>
        <p className="helper">People and departments affect the fixed-price estimate. Use approximate whole numbers. These counts are needed to complete the estimate.</p>
        <div className="grid">
          {fields.input('people_count', 'How many people work on this process?', 'Approximate total people involved.', 'number', { min: '1', step: '1', placeholder: 'For example, 3' })}
          {fields.input('department_count', 'How many teams or departments?', 'Count participating teams once.', 'number', { min: '1', step: '1', placeholder: 'For example, 3' })}
        </div>
        {fields.select('cadence', 'How often should it run?', [
          ['monthly', 'Monthly'],
          ['weekly', 'Weekly'],
          ['daily', 'Daily'],
          ['hourly', 'Hourly'],
          ['realtime', 'As events happen'],
          ['unknown', 'Not sure yet'],
        ], 'Used for a planning estimate only; the actual schedule is confirmed during paid discovery.')}
      </section>
      <section className="optional-section estimate-details">
        <h3>Action and review approach</h3>
        <p className="helper">If you are unsure, we plan for human review and include an allowance for the checks needed.</p>
        {fields.select('action_mode', 'What should happen before a message is sent or a record changes?', [
          ['draft', 'Prepare a draft for a person to review'],
          ['approved', 'Make the change after a person approves it'],
          ['automatic', 'Allow routine actions within agreed limits'],
          ['unknown', 'Not sure yet'],
        ])}
        {fields.select(
          'consequential',
          'Could an incorrect result affect money, stock, orders, or sensitive records?',
          [['yes', 'Yes'], ['no', 'No'], ['unknown', 'Not sure yet']],
          'Sensitive drafts and recommendations also need additional checks and acceptance testing.',
        )}
      </section>
      {simplifiedRules.pricingInputs.filter(field => field.id === 'approval_depth').map(field => <div key={field.id}>{fields.select(field.id, field.question, field.options, 'One simple review is included in the core build; additional paths add implementation and testing work.')}</div>)}
      {state.analysis?.uncertainties?.length > 0 && (
        <div className="warning">
          {state.analysis.uncertainties.map((uncertainty) => <div key={uncertainty}>{uncertainty}</div>)}
        </div>
      )}
    </>
  );
}
