import { money } from '../../lib/format.js';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { DiscoveryRequirements } from './DiscoveryRequirements.jsx';
import { discoveryPurchaseIntro, discoveryQuotationNotice, discoveryDecisionNotice,
  discoveryNonProceeding, discoveryRefund, discoveryHumanReview, discoveryDelivery, discoveryFeasibilityGuidance } from './discovery-copy.mjs';

export function DiscoveryPlan({ state, service, onPayment }) {
  const result = state.result;
  const ready = result.auditPurchasable && !state.dirty && ['server','example'].includes(state.calculationSource);
  return <div className="discovery-plan discovery-plan--accordions">
    <EstimateAccordion id="discovery-purchase" title="Your next step: Discovery & Implementation Plan" preview={`${money(result.audit)} USD`}>
      <p className="discovery-fee"><strong>One-time discovery fee: {money(result.audit)} USD</strong></p>
      <p>{service?.description || discoveryPurchaseIntro}</p>
      <p>The discovery fee is 20% of the preliminary implementation estimate and is purchased separately.</p>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-requirements" title="What we’ll need from you" preview="After payment">
      <DiscoveryRequirements service={service} showHeading={false} />
      <p>{service?.delivery || discoveryDelivery}</p>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-deliverables" title="What you receive" preview="Written plan + quotation">
      <p>We first review your walkthrough to check feasibility. We then prepare a written <strong>Discovery &amp; Implementation Plan</strong> covering:</p>
      <ul>
        <li>Our findings, risks and recommendations.</li>
        <li>The proposed workflow, including human review and exception handling.</li>
        <li>Implementation scope, responsibilities, dependencies and proposed phases.</li>
      </ul>
      <p>{discoveryQuotationNotice}</p><p>{discoveryDecisionNotice}</p>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-credit" title="Your discovery fee can become an implementation credit" preview="30-day conditions">
      <p>We’ll credit your discovery fee once toward implementation if you <strong>accept the implementation quotation and make its first required payment within 30 calendar days after we send your completed, approved Discovery &amp; Implementation Plan.</strong></p>
      <p>Your quotation will show the credit and its expiry date.</p>
      <div className="discovery-payments">
        <h3>Example: how your payments could work</h3>
        <p>Using your current estimate:</p>
        <dl>
          <div><dt>Discovery purchase now</dt><dd>{money(result.audit)} USD</dd></div>
          <div><dt>Remaining implementation cost after eligible credit</dt><dd>{money(result.remainingBuild)} USD</dd></div>
          <div><dt>Combined discovery and implementation cost if eligible</dt><dd>{money(result.eligibleCombinedTotal ?? result.build)} USD</dd></div>
        </dl>
        <p>These figures assume the final implementation quotation matches this estimate. Your actual quotation may change the implementation price and remaining balance.</p>
      </div>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-no-proceed" title="If you don’t proceed" preview="Credit expiry and refunds">
      {service?.nonProceeding ? <p>{service.nonProceeding}</p> : discoveryNonProceeding.map(item=><p key={item}>{item}</p>)}
    </EstimateAccordion>
    <EstimateAccordion id="discovery-feasibility" title="Feasibility and our refund commitment" preview="Discovery fee less $300 if not feasible">
      <p>{service?.refund || discoveryRefund}</p>
      <p>{service?.feasibilityGuidance || discoveryFeasibilityGuidance}</p>
      <p>{service?.humanReview || discoveryHumanReview}</p>
    </EstimateAccordion>
    <div className="discovery-next-action">
      <button type="button" className="primary discovery-payment-cta" disabled={!ready} onClick={onPayment}>Review and purchase discovery →</button>
      <p className="helper">{ready ? 'You’ll review the discovery fee, requirements and terms before payment. Implementation is a separate decision.' : 'Resolve the details flagged above before continuing to discovery payment.'}{state.exampleId ? ' This example can preview the payment step but cannot submit a purchase.' : ''}</p>
    </div>
  </div>;
}
