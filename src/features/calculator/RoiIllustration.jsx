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
  return <EstimateAccordion id="estimate-roi" title={roiCopy.title} preview={roiCopy.subtitle} initiallyOpen>
    {roi ? <>
      <dl className="roi-metrics">
        <div><dt>Monthly hours reclaimed</dt><dd className="roi-metric-value">{number(roi.reclaimed)} hrs</dd><dd>of {roi.hours.toLocaleString('en-US')} hrs today</dd></div>
        <div><dt>Monthly time value</dt><dd className="roi-metric-value">{amount(roi.monthlyValue)}</dd><dd>{amount(roi.annualValue)} per year</dd></div>
        <div><dt>Illustrative payback</dt><dd className="roi-metric-value">{roi.paybackMonths.toFixed(1)} months</dd><dd>Before ongoing costs</dd></div>
      </dl>
      <p className="roi-explanation">{roiCopy.explanation}</p>
      <p className="roi-explanation"><strong>Potential direct savings: {savings ? `${amount(savings.total)} / month` : 'Not provided'}.</strong> Provider and software expenses are separate from reclaimed time. These savings are not included in the capacity-based payback above.{savings && !savings.complete ? ' Based only on the expense provided.' : ''}</p>
      <button type="button" className="roi-math-toggle" aria-expanded={math} aria-controls="roi-math" onClick={()=>setMath(!math)}>How this is calculated <Icon name="chevron-down" size={16} /></button>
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
