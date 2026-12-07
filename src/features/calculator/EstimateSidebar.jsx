import { useState } from 'react';
import { TechnicalReviewNotice } from './TechnicalReviewNotice.jsx';
import { simplifiedRules } from '../../lib/domain.js';
import { ScopeBreakdown } from './ScopeBreakdown.jsx';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { DiscoveryPlan, DiscoveryNextAction } from './DiscoveryPlan.jsx';
import { summarizeAnswers } from './answer-summary.mjs';
import { RoiIllustration } from './RoiIllustration.jsx';
import { Icon } from '../../components/Icon.jsx';
import { discoveryHumanReview } from '../../../shared/discovery-content.mjs';
import { money } from '../../lib/format.js';

export function EstimateSidebar({ state, area, service, onNavigate, onRecalculate }) {
  const [downloadError,setDownloadError] = useState('');
  const [downloading,setDownloading] = useState(false);
  const result=state.result;
  if (!result) return <section className="estimate-page"><h2>Your estimate</h2><p role="status">{state.calculating ? 'Preparing your estimate…' : 'Your estimate could not be prepared. Your answers are preserved.'}</p>{!state.calculating && <button type="button" className="primary" onClick={onRecalculate}>Try again</button>}</section>;
  const issues=[...result.errors,...result.pending];
  const issueStep = item => /monthly team hours|hourly cost|team_time|blended_hourly/i.test(item) ? 3 : /apps involved|workspace|AI account|system access|system that needs|actions needed in that system/i.test(item) ? 5 : /instructions|information|preparation|readiness/i.test(item) ? 6 : 4;
  async function download() {
    setDownloading(true); setDownloadError('');
    try { const {downloadEstimatePdf}=await import('./estimate-pdf.js'); await downloadEstimatePdf(state,area,service); }
    catch { setDownloadError('The PDF could not be downloaded. Your estimate is preserved; please try again.'); }
    finally { setDownloading(false); }
  }
  return <section id="estimate" className="estimate-page" aria-label="Your estimate">
    <EstimateAccordion id="estimate-preview" title="Estimate Summary" initiallyOpen>
      <div className="estimate-preview-layout">
        <div className="estimate-preview-primary">
          <span>Estimated Implementation Price</span>
          <strong><span className="estimate-preview-amount">{money(result.build)}</span> <small>USD</small></strong>
          <p>This is an estimated build price, not a final quote. Paid discovery checks feasibility and provides a written implementation plan and a separate build quotation. You then decide whether to proceed.</p>
        </div>
        <div className="estimate-hero-actions"><button type="button" className="primary" disabled={!result.auditPurchasable || state.dirty} onClick={()=>onNavigate(8)}>Review &amp; Purchase Discovery <Icon name="arrow-right" size={16} /></button>
          <button type="button" onClick={download} disabled={downloading || state.dirty || result.build === null || result.errors.length > 0}>{downloading ? 'Preparing PDF…' : <><Icon name="file-down" size={16} />Download PDF</>}</button></div>
      </div>
      <div className="estimate-preview-cards">
        <div><span>Separate one-time service</span><strong>Discovery &amp; Implementation Plan: {money(result.audit)} USD</strong><p>20% of the implementation estimate. Not part of the build price.</p></div>
        <div><span>If the full credit conditions are met</span><strong>Remaining implementation: {money(result.build - result.audit)} USD</strong><p>Credit applies once, only toward this implementation.</p></div>
      </div>
      <p className="estimate-human-review">{discoveryHumanReview}</p>
    </EstimateAccordion>
    <RoiIllustration answers={state.answers} result={result} onNavigate={onNavigate} />
    <TechnicalReviewNotice answers={state.answers} fee={simplifiedRules.technicalReviewFee} onNavigate={onNavigate} />
    {state.dirty && <div className="estimate-alert" role="status">Your answers changed. <button type="button" onClick={onRecalculate} disabled={state.calculating}>Update estimate</button></div>}
    {state.calculationSource === 'local-preview' && <p className="estimate-alert" role="status">The calculation service is unavailable. This preview must be verified before payment.</p>}
    <EstimateAccordion id="estimate-breakdown" title="Your Project Breakdown" preview={`${result.lines.length} estimated build items`} initiallyOpen>
      <p>Select a row to see what it includes. App names and app count do not set the fee.</p>
      <ScopeBreakdown answers={state.answers} result={result} />
    </EstimateAccordion>
    {issues.length>0 && <section className="estimate-alert" aria-labelledby="estimate-missing-title"><h3 id="estimate-missing-title">Details to review</h3><ul>{issues.map(item=><li key={item}>{item} <button type="button" className="quiet" onClick={()=>onNavigate(issueStep(item))}>Review details</button></li>)}</ul></section>}
    <DiscoveryPlan state={state} service={service} onPayment={()=>onNavigate(8)} />
    <div className="estimate-supporting">
      <EstimateAccordion id="estimate-answers" title="Your Process and Answers" preview="Description and key answers"><p className="estimate-process-description">{state.description}</p><dl className="estimate-answer-summary">{summarizeAnswers(state.answers).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><button type="button" onClick={()=>onNavigate(2)}>Edit my description</button><button type="button" onClick={()=>onNavigate(4)}>Edit My Answers</button></EstimateAccordion>
      <EstimateAccordion id="estimate-assumptions" title="Assumptions & Separate Running Costs" preview="Software, subscriptions and ongoing services"><p>Unknown requirements include an allowance. The final scope and build price may differ once we confirm the details during discovery.</p><ul>{[...result.warnings,...result.assumptions].map(item=><li key={item}>{item}</li>)}</ul><h3>Separate Software &amp; Running Costs</h3><p>Make subscriptions, AI usage, other software and optional ongoing management are separate from the one-time project estimate. You own and pay for your platform accounts.</p>{result.makeBudget && <p>Illustrative Make usage budget: {money(result.makeBudget.low)}–{money(result.makeBudget.high)} per month. This is a planning allowance, not a provider quotation; AI-provider costs are additional.</p>}</EstimateAccordion>
    </div>
    <DiscoveryNextAction state={state} onPayment={()=>onNavigate(8)} />
    <div className="estimate-page__actions"><button type="button" onClick={()=>onNavigate(4)}>Edit My Answers</button></div>
    {downloadError && <p role="alert">{downloadError}</p>}
  </section>;
}
