import { timeValueIllustration } from '../roi-illustration.mjs';
import { money } from '../../../lib/format.js';

export function ValueSection({ answers, fields }) {
  const illustration = timeValueIllustration(answers.team_time, answers.blended_hourly_cost);
  return (
    <>
      <h2>Start with a process worth improving</h2>
      <p>Before we estimate the build, let’s understand what this work costs your business today.</p>
      <p>Your answers help us illustrate the value of reducing manual work and assess whether this is a sensible first automation project. Sometimes a different process offers a stronger return.</p>
      <div className="grid">
        {fields.input('team_time', 'Combined team hours each month', 'Across everyone doing this work.', 'number')}
        {fields.input('blended_hourly_cost', 'Approximate internal hourly cost (USD)', 'Use a reasonable blended estimate, not individual salaries.', 'number')}
      </div>
<p className="helper">We’ll illustrate an 80% reduction in manual time, with 20% remaining for review, approvals and exceptions. Discovery assesses what is achievable. This is a planning illustration, not guaranteed savings.</p>
      {illustration && <div className="roi-predictor-preview" aria-live="polite">
        <span>Potential monthly time value</span>
        <strong>{money(illustration.monthlyValue)} USD</strong>
        <p>{Number(illustration.reclaimed.toFixed(1))} {Number(illustration.reclaimed.toFixed(1)) === 1 ? 'hour' : 'hours'} reclaimed each month, with {Number(illustration.remaining.toFixed(1))} {Number(illustration.remaining.toFixed(1)) === 1 ? 'hour' : 'hours'} remaining for your team.</p>
        <p>We’ll show illustrative payback on Your estimate, once we’ve estimated the build price.</p>
      </div>}
      <p className="helper">These answers are optional and do not change the build price.</p>
      <h3>Other costs this could replace</h3>

      {fields.input('replacement_provider_cost', 'Current monthly provider cost for comparable work (USD)', 'Optional; do not include media or advertising spend.', 'number')}
      {answers.replacement_provider_cost && fields.select('provider_replaced_portion', 'How much of that provider cost would be eliminated?', [
        ['none', 'None'],
        ['all', 'All of it'],
        ['part', 'Part of it'],
        ['unknown', 'Not sure'],
      ])}
      {answers.provider_replaced_portion === 'part' && fields.input('provider_removed_amount', 'Confirmed monthly provider savings (USD)', '', 'number')}
      {fields.input('software_replaced_cost', 'Current monthly cost of software this process would replace (USD)', 'Only include subscriptions that would actually be cancelled or reduced.', 'number')}
      {answers.software_replaced_cost && fields.select('software_replaced_portion', 'How much of that software cost would be eliminated?', [
        ['none', 'None'],
        ['all', 'All of it'],
        ['part', 'Part of it'],
        ['unknown', 'Not sure'],
      ])}
      {answers.software_replaced_portion === 'part' && fields.input('software_removed_amount', 'Confirmed monthly software savings (USD)', '', 'number')}

    </>
  );
}
