import { money } from '../../lib/format.js';
import { EstimateAccordion } from './EstimateAccordion.jsx';
import { discoveryNonProceeding, discoveryRefund } from './discovery-copy.mjs';

export function DiscoveryPlan({ state, service, onPayment }) {
  const result = state.result;
  return <div className="discovery-plan discovery-plan--accordions">
    <EstimateAccordion id="discovery-purchase" title="Your Next Step: Discovery & Implementation Plan" preview={`${money(result.audit)} USD`}>
      <p className="discovery-fee"><strong>One-Time Discovery Fee: {money(result.audit)} USD</strong></p>
      <p>Discovery is a paid planning service that determines how your proposed automation can be implemented.</p>
      <p>The fee is 20% of your preliminary implementation estimate. Purchasing discovery does not commit you to implementation.</p>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-requirements" title="What We Need From You" preview="After purchasing discovery">
      <p>After purchasing discovery, we'll request:</p>
      <ul>
        <li><strong>Complete video walkthrough:</strong> Record your screen and explain the process from start to finish, including applications, files, decisions, approvals and exceptions. Loom or a similar tool works well.</li>
        <li><strong>Supporting information:</strong> Relevant instructions, business rules, sample documents and data.</li>
        <li><strong>Access and clarification:</strong> Limited account access where required, along with answers to follow-up questions.</li>
      </ul>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-deliverables" title="What You Receive" preview="Written plan + quotation">
      <p>A written <strong>Discovery &amp; Implementation Plan</strong> covering:</p>
      <ul><li>Findings, risks and recommendations</li><li>Proposed workflow and human involvement</li><li>Implementation scope, responsibilities and dependencies</li><li>Proposed implementation phases</li><li>Fixed-price implementation quotation</li></ul>
      <p><strong>Delivery: Within 10 business days of receiving all required information, recordings and access.</strong></p>
      <p>You then decide whether to proceed.</p>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-credit" title="Discovery Fee Full Credit" preview="30-day conditions">
      <p>Your discovery fee will be credited once toward implementation if you accept the final quotation and make its first required payment within 30 calendar days of receiving your completed, approved Discovery &amp; Implementation Plan.</p>
      <div className="discovery-payments">
        <h3>Example:</h3>
        <table className="estimate-invoice"><thead><tr><th scope="col">Payment</th><th scope="col">Amount (USD)</th></tr></thead><tbody>
          <tr><th scope="row">Discovery payment now</th><td>{money(result.audit)}</td></tr>
          <tr><th scope="row">Remaining implementation cost after eligible credit</th><td>{money(result.remainingBuild)}</td></tr>
        </tbody><tfoot><tr><th scope="row">Combined project cost</th><td>{money(result.eligibleCombinedTotal ?? result.build)}</td></tr></tfoot></table>
        <p>Your final quotation after discovery will confirm the final price, credit and expiry date.</p>
      </div>
    </EstimateAccordion>
    <EstimateAccordion id="discovery-feasibility" title="Feasibility, Refunds & Implementation Credit" preview="Refund and credit conditions">
      <h3>What if the automation isn't feasible?</h3>
      <p>{service?.refund || discoveryRefund}</p>
      <h3>What if I decide not to proceed?</h3>
      <p>There is no obligation to purchase implementation. The discovery fee is non-refundable if you choose not to proceed, as it covers the assessment and planning service.</p>
      <h3>What if my implementation credit expires?</h3>
      <p>{discoveryNonProceeding[1]}</p>
      <h3>Before Purchasing Discovery</h3>
<p>We recommend using ChatGPT, Claude or your preferred AI assistant to perform an initial feasibility check. Describe the applications and actions involved.</p>
      <p>This can help identify potential limitations, but it does not replace our discovery assessment or guarantee feasibility.</p>
    </EstimateAccordion>

  </div>;
}

export function DiscoveryNextAction({state,onPayment}) {
  const ready=state.result.auditPurchasable && !state.dirty && ['server','example'].includes(state.calculationSource);
  return <div className="discovery-next-action">
      <h2>Ready to Move Forward?</h2>
      <p>Take the next step toward turning your proposed automation into a defined implementation project.</p>
      <button type="button" className="primary discovery-payment-cta" disabled={!ready} onClick={onPayment}>Review &amp; Purchase Discovery →</button>
      <p className="helper">{ready ? "You'll review the requirements, fee and terms before payment. Implementation remains a separate decision." : 'Resolve the details flagged above before continuing to discovery payment.'}{state.exampleId ? ' This example can preview the payment step but cannot submit a purchase.' : ''}</p>
    </div>;
}
