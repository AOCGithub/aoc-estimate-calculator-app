import { useState } from 'react';
import { TechnicalReviewNotice } from './TechnicalReviewNotice.jsx';
import { simplifiedRules } from '../../lib/domain.js';
import { ScopeBreakdown } from './ScopeBreakdown.jsx';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { discoveryEstimateNotice } from './discovery-copy.mjs';
import { DiscoveryPlan } from './DiscoveryPlan.jsx';
import { summarizeAnswers } from './answer-summary.mjs';
import { hours, money } from '../../lib/format.js';

export function EstimateSidebar({ state, area, service, onNavigate, onRecalculate }) {
  const [downloadError,setDownloadError] = useState('');
  const [downloading,setDownloading] = useState(false);
  const result=state.result;
  if (!result) return <section className="estimate-page"><h2>Your estimate</h2><p role="status">{state.calculating ? 'Preparing your estimate…' : 'Your estimate could not be prepared. Your answers are preserved.'}</p>{!state.calculating && <button type="button" className="primary" onClick={onRecalculate}>Try again</button>}</section>;
  const issues=[...result.errors,...result.pending];
  const issueStep = item => /monthly team hours|hourly cost|team_time|blended_hourly/i.test(item) ? 6 : /apps involved|workspace|AI account|system access|system that needs|actions needed in that system/i.test(item) ? 4 : /instructions|information|preparation|readiness/i.test(item) ? 5 : 3;
  async function download() {
    setDownloading(true); setDownloadError('');
    try { const {downloadEstimatePdf}=await import('./estimate-pdf.js'); await downloadEstimatePdf(state,area,service); }
    catch { setDownloadError('The PDF could not be downloaded. Your estimate is preserved; please try again.'); }
    finally { setDownloading(false); }
  }
  return <section id="estimate" className="estimate-page" aria-label="Your estimate">
    <EstimateAccordion id="estimate-preview" title="Estimate preview" initiallyOpen>
      <div className="estimate-preview-prices">
        <div><span>Estimated build price</span><strong>{money(result.build)} <small>USD</small></strong><div className="estimate-accent" /></div>
        <div><span>Separate discovery fee</span><p className="estimate-discovery-title">Discovery &amp; Implementation Plan</p><strong>{money(result.audit)} <small>USD</small></strong></div>
      </div>
      <p>This is an estimated build price, not a final quote. Optional paid discovery checks feasibility and provides a written implementation plan and a separate build quotation. You then decide whether to proceed.</p>
      <div className="estimate-hero-actions"><button type="button" className="primary" disabled={!result.auditPurchasable || state.dirty} onClick={()=>onNavigate(8)}>Review discovery</button>
        <button type="button" onClick={download} disabled={downloading || state.dirty || result.build === null || result.errors.length > 0}>{downloading ? 'Preparing PDF…' : 'Download estimate PDF'}</button></div>
    </EstimateAccordion>
    <TechnicalReviewNotice answers={state.answers} fee={simplifiedRules.technicalReviewFee} onNavigate={onNavigate} />
    {state.dirty && <div className="estimate-alert" role="status">Your answers changed. <button type="button" onClick={onRecalculate} disabled={state.calculating}>Update estimate</button></div>}
    {state.calculationSource === 'local-preview' && <p className="estimate-alert" role="status">The calculation service is unavailable. This preview must be verified before payment.</p>}
    <EstimateAccordion id="estimate-breakdown" title="Project breakdown" preview={`${result.lines.length} estimated build items`} initiallyOpen>
      <ScopeBreakdown answers={state.answers} result={result} />
    </EstimateAccordion>
    {issues.length>0 && <section className="estimate-alert" aria-labelledby="estimate-missing-title"><h3 id="estimate-missing-title">Details to review</h3><ul>{issues.map(item=><li key={item}>{item} <button type="button" className="quiet" onClick={()=>onNavigate(issueStep(item))}>Review details</button></li>)}</ul></section>}
    <DiscoveryPlan state={state} service={service} onPayment={()=>onNavigate(8)} />
    <div className="estimate-supporting">
      <EstimateAccordion id="estimate-answers" title="Your process and answers"><p className="estimate-process-description">{state.description}</p><dl className="estimate-answer-summary">{summarizeAnswers(state.answers).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><button type="button" onClick={()=>onNavigate(2)}>Edit my description</button><button type="button" onClick={()=>onNavigate(3)}>Edit my answers</button></EstimateAccordion>
      <EstimateAccordion id="estimate-assumptions" title="Assumptions used in this estimate"><p>Unknown requirements include an allowance. The final scope and build price may differ once we confirm the details during discovery.</p><ul>{[...result.warnings,...result.assumptions].map(item=><li key={item}>{item}</li>)}</ul></EstimateAccordion>
      <EstimateAccordion id="estimate-running-costs" title="Separate software and running costs"><p>Make subscriptions, AI usage, other software and optional ongoing management are separate from the one-time project estimate. You own and pay for your platform accounts.</p>{result.makeBudget && <p>Illustrative Make usage budget: {money(result.makeBudget.low)}–{money(result.makeBudget.high)} per month. This is a planning allowance, not a provider quotation; AI-provider costs are additional.</p>}</EstimateAccordion>
      <EstimateAccordion id="estimate-value" title="Current workload and potential value"><p>Current monthly team time: <strong>{state.answers.team_time ? hours(Number(state.answers.team_time)) : 'Not provided'}</strong>.</p><p>Current provider cost: {state.answers.replacement_provider_cost != null ? money(Number(state.answers.replacement_provider_cost)) + ' per month' : 'Not provided'}. Current replaceable software cost: {state.answers.software_replaced_cost != null ? money(Number(state.answers.software_replaced_cost)) + ' per month' : 'Not provided'}.</p>{result.cash != null && <p>Costs you indicated could be eliminated: {money(result.cash)} per month. This is your input, not a verified savings forecast.</p>}<p>Potential time savings, remaining human work and realistic return on investment are assessed during discovery. This estimate does not assume a fixed percentage of work will be automated.</p></EstimateAccordion>
    </div>
    <div className="estimate-page__actions"><button type="button" onClick={()=>onNavigate(3)}>Edit my answers</button></div>
    {downloadError && <p role="alert">{downloadError}</p>}
  </section>;
}
