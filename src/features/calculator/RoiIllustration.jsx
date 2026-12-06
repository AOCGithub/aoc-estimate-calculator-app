import { useState } from 'react';
import { Icon } from '../../components/Icon.jsx';
import { money } from '../../lib/format.js';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { roiIllustration, roiCopy, directExpenseIllustration } from './roi-illustration.mjs';
const number = value => value.toLocaleString('en-US', {maximumFractionDigits:1});
const amount = value => money(Math.round(value * 100) / 100);

export function RoiIllustration({answers, result, onNavigate}) {
  const [math, setMath] = useState(false);
  const savings = directExpenseIllustration(answers);
  const roi = roiIllustration(answers.team_time, answers.blended_hourly_cost, result.build);
  return <EstimateAccordion id="estimate-roi" title="Your Potential Return on Investment" initiallyOpen>
    {roi ? <>
      <h3 className="roi-section-heading">Reclaim Your Team's Time</h3>
      <dl className="roi-metrics roi-metrics--four">
        <div><dt className="sr-only">Monthly hours reclaimed</dt><dd className="roi-metric-value">{number(roi.reclaimed)} hours / month</dd><dd>Reclaimed from {number(roi.hours)} hours of manual work.</dd></div>
        <div><dt className="sr-only">Monthly time value</dt><dd className="roi-metric-value">{amount(roi.monthlyValue)} / month</dd><dd>Equivalent value of reclaimed time.</dd></div>
        <div><dt className="sr-only">Annual time value</dt><dd className="roi-metric-value">{amount(roi.annualValue)} / year</dd><dd>Equivalent annual value of reclaimed time.</dd></div>
        <div><dt className="sr-only">Illustrative payback</dt><dd className="roi-metric-value">{roi.paybackMonths.toFixed(1)} months</dd><dd>Illustrative capacity-based payback period, before ongoing costs.</dd></div>
      </dl>
      <p className="roi-explanation">Reclaiming employee time is not the same as saving cash. It creates capacity for your existing team to focus on higher-value work and grow your business without necessarily increasing headcount.</p>
      <p className="roi-explanation">This illustration assumes an 80% reduction in manual work, leaving 20% for human oversight, approvals and exceptions. Discovery assesses what is achievable.</p>
      <h3 className="roi-section-heading">Potential Direct Expense Savings</h3>
      <p className="roi-explanation"><strong>{savings ? `${amount(savings.total)} / month` : 'N/A'}</strong>{savings && !savings.complete ? ' Based only on the expense provided.' : ''}</p>
      <button type="button" className="roi-math-toggle" aria-expanded={math} aria-controls="roi-math" onClick={()=>setMath(!math)}>How This Is Calculated <Icon name="chevron-down" size={16} /></button>
      <ul id="roi-math" className="roi-math" hidden={!math}>
        <li>{roi.hours} hrs × 80% = {number(roi.reclaimed)} hrs reclaimed; {number(roi.remaining)} hrs stay with your team.</li>
        <li>{number(roi.reclaimed)} hrs × {money(roi.rate)}/hr = {amount(roi.monthlyValue)} of working capacity per month.</li>
        <li>{money(result.build)} implementation ÷ {amount(roi.monthlyValue)} = {roi.paybackMonths.toFixed(1)} months, counted from when the automation is live.</li>
        <li>Investment counts discovery once: it is fully credited when you accept the quotation and make the first required payment within 30 calendar days of the completed, approved plan being sent. Otherwise discovery adds {money(result.audit)} to the investment.</li>
        <li>{roiCopy.exclusions}</li>
      </ul>
    </> : <div className="roi-missing"><p>{roiCopy.missing}</p><button type="button" onClick={()=>onNavigate(3)}>Open ROI Predictor</button></div>}
  </EstimateAccordion>;
}
