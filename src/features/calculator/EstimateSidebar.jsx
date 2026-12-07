import { useState } from 'react';
import { TechnicalReviewNotice } from './TechnicalReviewNotice.jsx';
import { simplifiedRules } from '../../lib/domain.js';
import { ScopeBreakdown } from './ScopeBreakdown.jsx';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { DiscoveryPlan } from './DiscoveryPlan.jsx';
import { summarizeAnswers } from './answer-summary.mjs';
import { RoiIllustration } from './RoiIllustration.jsx';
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
          <p>This is a preliminary estimate. Discovery confirms feasibility, defines the scope and determines your final implementation quotation.</p>
        </div>
        <div className="estimate-hero-actions"><button type="button" className="primary" disabled={!result.auditPurchasable || state.dirty} onClick={()=>onNavigate(8)}>Review &amp; Purchase Discovery</button>
          <button type="button" onClick={download} disabled={downloading || state.dirty || result.build === null || result.errors.length > 0}>{downloading ? 'Preparing PDF…' : 'Download Estimate PDF'}</button></div>
      </div>
      <div className="estimate-preview-cards">
        <div><span>Separate one-time service</span><strong>Discovery &amp; Implementation Plan: {money(result.audit)} USD</strong><p>20% of the implementation estimate. Not part of the build price.</p></div>
        <div><span>If the full credit conditions are met</span><strong>Remaining implementation: {money(result.build - result.audit)} USD</strong><p>Credit applies once, only toward this implementation.</p></div>
      </div>
    </EstimateAccordion>
    <RoiIllustration answers={state.answers} result={result} onNavigate={onNavigate} />
    <TechnicalReviewNotice answers={state.answers} fee={simplifiedRules.technicalReviewFee} onNavigate={onNavigate} />
    {state.dirty && <div className="estimate-alert" role="status">Your answers changed. <button type="button" onClick={onRecalculate} disabled={state.calculating}>Update estimate</button></div>}
    {state.calculationSource === 'local-preview' && <p className="estimate-alert" role="status">The calculation service is unavailable. This preview must be verified before payment.</p>}
    <EstimateAccordion id="estimate-breakdown" title="Your Project Breakdown" preview={`${result.lines.length} estimated build items`} initiallyOpen>
      <p>Your estimate is based on five implementation categories. Expand each item to see what’s included.</p>
      <ScopeBreakdown answers={state.answers} result={result} />
    </EstimateAccordion>
    {issues.length>0 && <section className="estimate-alert" aria-labelledby="estimate-missing-title"><h3 id="estimate-missing-title">Details to review</h3><ul>{issues.map(item=><li key={item}>{item} <button type="button" className="quiet" onClick={()=>onNavigate(issueStep(item))}>Review details</button></li>)}</ul></section>}
    <DiscoveryPlan state={state} service={service} onPayment={()=>onNavigate(8)} />
    <div className="estimate-supporting">
      <EstimateAccordion id="estimate-answers" title="Your Process & Answers"><p className="estimate-process-description">{state.description}</p><dl className="estimate-answer-summary">{summarizeAnswers(state.answers).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><button type="button" onClick={()=>onNavigate(2)}>Edit my description</button><button type="button" onClick={()=>onNavigate(4)}>Edit My Answers</button></EstimateAccordion>
      <EstimateAccordion id="estimate-assumptions" title="Assumptions Used in This Estimate"><p>Unknown requirements include an allowance. The final scope and build price may differ once we confirm the details during discovery.</p><ul>{[...result.warnings,...result.assumptions].map(item=><li key={item}>{item}</li>)}</ul></EstimateAccordion>
      <EstimateAccordion id="estimate-running-costs" title="Separate Software & Running Costs"><p>Make subscriptions, AI usage, other software and optional ongoing management are separate from the one-time project estimate. You own and pay for your platform accounts.</p>{result.makeBudget && <p>Illustrative Make usage budget: {money(result.makeBudget.low)}–{money(result.makeBudget.high)} per month. This is a planning allowance, not a provider quotation; AI-provider costs are additional.</p>}</EstimateAccordion>
    </div>
    <div className="estimate-page__actions"><button type="button" onClick={()=>onNavigate(4)}>Edit My Answers</button></div>
    {downloadError && <p role="alert">{downloadError}</p>}
  </section>;
}
