import { money } from '../../lib/format.js';
import { discoveryDeliverables, discoveryStages, discoveryCreditSummary } from './discovery-copy.mjs';
import { DiscoveryRequirements } from './DiscoveryRequirements.jsx';

export function DiscoveryPlan({ state, service, onPayment }) {
  const result = state.result;
  const ready = result.auditPurchasable && !state.dirty && ['server','example'].includes(state.calculationSource);
  return <section className="discovery-plan" aria-labelledby="discovery-plan-title">
    <div className="discovery-plan__heading">
      <div><p className="eyebrow">OPTIONAL NEXT STEP · SEPARATE PURCHASE</p><h2 id="discovery-plan-title">Discovery &amp; Implementation Plan</h2></div>
      <div className="discovery-plan__price"><strong>{money(result.audit)}</strong><span>USD · one-time discovery fee</span></div>
    </div>
    <p>Before committing to a build, purchase discovery so we can check feasibility, examine your process and provide an actual written plan. The discovery fee is 15% of the preliminary implementation estimate. It is separate from the build price.</p>
    <div className="discovery-deliverables">{discoveryDeliverables.map(([title, description]) => <div key={title}><h3>{title}</h3><p>{description}</p></div>)}</div>
    <DiscoveryRequirements service={service} />
    <p className="discovery-plan__boundary">This purchase covers assessment and planning. It does not authorize a build. Implementation requires a separate quotation, approval and payment.</p>
    <h3>What happens after purchase</h3>
    <ol className="discovery-stages">{discoveryStages.map(([title,description]) => <li key={title}><strong>{title}</strong><p>{description}</p></li>)}</ol>
    <div className="discovery-payments">
      <h3>Your discovery fee can become an implementation credit</h3>
      <p>{service?.credit || discoveryCreditSummary}</p>
      <dl>
        <div><dt>Discovery purchase now</dt><dd>{money(result.audit)}</dd></div>
        <div><dt>Estimated build balance after eligible credit</dt><dd>{money(result.remainingBuild)}</dd></div>
        <div><dt>Estimated combined cost if you qualify for the credit</dt><dd>{money(result.eligibleCombinedTotal ?? result.build)}</dd></div>
      </dl>
      <p>The credit reduces the later implementation payment; it does not make discovery free. If you do not qualify, the discovery fee remains separate. Your final implementation quotation may change these estimates.</p>
    </div>
    <details className="estimate-disclosure"><summary>Delivery and refund terms</summary>
      {service ? <dl className="discovery-terms"><dt>Delivery target</dt><dd>{service.delivery}</dd><dt>Refund</dt><dd>{service.refund}</dd></dl>
        : <p>We aim to deliver within 5 business days after confirming we have everything required, unless another timeline is agreed. Review the applicable refund terms on the payment page before purchase.</p>}
    </details>
    <button type="button" className="primary discovery-payment-cta" disabled={!ready} onClick={onPayment}>Review discovery purchase →</button>
    <p className="helper">{ready ? 'Review the discovery fee, client requirements and terms before payment. Buying discovery does not commit you to implementation.' : 'Resolve the details flagged above before continuing to discovery payment.'}{state.exampleId ? ' This example can preview the payment step but cannot submit a purchase.' : ''}</p>
  </section>;
}
