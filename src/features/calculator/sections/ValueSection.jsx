import { timeValueIllustration, directExpenseIllustration } from '../roi-illustration.mjs';
import { money } from '../../../lib/format.js';
const number = value => value.toLocaleString('en-US', {maximumFractionDigits:2});

export function ValueSection({ answers, fields }) {
  const capacity = timeValueIllustration(answers.team_time, answers.blended_hourly_cost);
  const savings = directExpenseIllustration(answers);
  return <div className="roi-predictor">
    <header className="roi-predictor-intro">
      <h2>Automate Work. Unlock Your Team's Potential.</h2>
      <p>Reducing manual work doesn't necessarily put money back into your pocket. The real value is what your team can accomplish with that time.</p>
      <details className="roi-intro-example"><summary>Imagine reclaiming 200 hours each month</summary><p>Imagine reclaiming 200 hours of manual work each month across several automations. Your existing team could dedicate that time to attracting new customers, expanding services, improving customer experience and growing your business without increasing headcount.</p></details>
      <p>Our goal isn't simply to automate processes. It's to help you invest in automations that deliver meaningful returns. Your answers help us assess whether this is a worthwhile opportunity or whether another process could deliver greater value.</p>
    </header>
    <section aria-labelledby="capacity-heading">
      <h2 id="capacity-heading">1. Reclaim Your Team's Time</h2>
      <div className="roi-predictor-grid">
        <div className="roi-predictor-fields">
          {fields.input('team_time', 'How many hours does your team spend on this process each month?', '', 'number')}
          {fields.input('blended_hourly_cost', 'What is the approximate hourly cost of that time? (USD)', '', 'number')}
        </div>
        <aside className="roi-predictor-result" aria-labelledby="capacity-result">
          <h3 id="capacity-result">Your Potential Monthly Return</h3>
          <div aria-live="polite" aria-atomic="true">{capacity ? <dl>
            <div><dt>{number(capacity.reclaimed)} hours reclaimed</dt><dd>Time your existing team could redirect toward higher-value work.</dd></div>
            <div><dt>{money(capacity.monthlyValue)} USD</dt><dd>Equivalent monthly value of reclaimed time, not direct cash savings. For this illustration, we assume an 80% reduction in manual work, leaving 20% for human oversight, approvals and exceptions. What is achievable will be assessed during discovery.</dd></div>
          </dl> : <p>Add monthly hours and an hourly cost greater than zero to see your potential return.</p>}</div>
          {!capacity && <p>For this illustration, we assume an 80% reduction in manual work, leaving 20% for human oversight, approvals and exceptions. What is achievable will be assessed during discovery.</p>}
          <details><summary>How this is calculated</summary><p>Monthly hours × 80% = reclaimed hours. Reclaimed hours × hourly cost = equivalent monthly time value.</p>{capacity && <ul><li>{number(capacity.hours)} hours × 0.8 = {number(capacity.reclaimed)} hours reclaimed.</li><li>{number(capacity.reclaimed)} hours × {money(capacity.rate)} = {money(capacity.monthlyValue)} USD / month.</li><li>{number(capacity.remaining)} hours remain for human work.</li></ul>}</details>
        </aside>
      </div>
    </section>
    <section aria-labelledby="expense-heading">
      <h2 id="expense-heading">2. Outside Provider and Software Costs</h2>
      <div className="roi-predictor-grid">
        <div className="roi-predictor-fields">
          {fields.expense('provider', 'Monthly outside provider costs this automation could replace (USD)')}
          {fields.expense('software', 'Monthly software costs this automation could replace (USD)')}
          <p className="helper">Optional. Leave blank if these costs do not apply or are not known.</p>
        </div>
        <aside className="roi-predictor-result" aria-labelledby="expense-result">
          <h3 id="expense-result">Your Potential Direct Savings</h3>
          <div aria-live="polite" aria-atomic="true"><strong className="roi-predictor-amount">{savings ? `${money(savings.total)} USD / month` : 'Not provided'}</strong><p>Estimated reduction in existing operating expenses, based on your answers.</p>{savings && !savings.complete && <p>Based only on the amount provided. The other expense is excluded.</p>}</div>
          <p>Reclaimed staff time is not included in direct financial savings.</p>
          <details><summary>How direct savings are calculated</summary><p>Replaceable outside provider expenses + replaceable software expenses. No payroll or time value is added.</p>{savings && <ul><li>Outside provider: {savings.provider === null ? 'Not provided' : `${money(savings.provider)} USD / month`}.</li><li>Software: {savings.software === null ? 'Not provided' : `${money(savings.software)} USD / month`}.</li></ul>}</details>
        </aside>
      </div>
    </section>
    <details className="roi-investment">
      <summary>Is It Worth the Investment?</summary>
      <p>Once we've estimated your build cost, we'll illustrate the potential return and payback period, distinguishing reclaimed time from direct financial savings.</p>
      <p><strong>Monthly team hours and hourly cost are required. Provider and software savings are optional. These answers do not affect your estimated build price.</strong></p>
      <p className="helper">All figures are preliminary planning estimates, not guaranteed results or final implementation quotations. Do not enter passwords or private customer records.</p>
    </details>
  </div>;
}
