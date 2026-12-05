import { money } from '../../lib/format.js';
import { discoveryDeliverables, discoveryStages } from './discovery-copy.mjs';

export function DiscoveryPlan({ state, service, onPayment }) {
  const result = state.result;
  const ready = result.build !== null && !result.errors.length && !state.dirty;
  return <section className="discovery-plan" aria-labelledby="discovery-plan-title">
    <div className="discovery-plan__heading">
      <div><p className="eyebrow">YOUR FIRST PAID STEP</p><h2 id="discovery-plan-title">Discovery &amp; Implementation Plan</h2></div>
      <div className="discovery-plan__price"><strong>{money(result.audit)}</strong><span>USD · paid first</span></div>
    </div>
    <p>Before we build, we examine how your process works, confirm the requirements and design the proposed solution. You receive a defined plan and an implementation quotation when the scope is feasible.</p>
    <div className="discovery-deliverables">{discoveryDeliverables.map(([title, description]) => <div key={title}><h3>{title}</h3><p>{description}</p></div>)}</div>
    <p className="discovery-plan__boundary">This purchase covers discovery and planning. Building and activating the solution starts after you approve a separate implementation quotation.</p>
    <h3>How the process works</h3>
    <ol className="discovery-stages">{discoveryStages.map(([title,description]) => <li key={title}><strong>{title}</strong><p>{description}</p></li>)}</ol>
    <div className="discovery-payments">
      <h3>How your payment is applied</h3>
      <dl>
        <div><dt>Preliminary project estimate</dt><dd>{money(result.build)}</dd></div>
        <div><dt>Discovery payment first</dt><dd>{money(result.audit)}</dd></div>
        <div><dt>Illustrative remaining implementation payment</dt><dd>{money(result.remainingBuild)}</dd></div>
      </dl>
      <p>The discovery payment is counted once. An eligible payment is credited against your accepted implementation quotation. The final implementation price and balance may change after discovery confirms the work.</p>
    </div>
    <details className="estimate-disclosure"><summary>Delivery, build credit and refund terms</summary>
      {service ? <dl className="discovery-terms">
        <dt>Delivery target</dt><dd>{service.delivery}</dd>
        <dt>Credit toward implementation</dt><dd>{service.credit}</dd>
        <dt>Refund</dt><dd>{service.refund}</dd>
      </dl> : <p>The applicable delivery, credit and refund terms are provided for review on the discovery payment page before purchase. The current credit window is 30 days after we send the approved report, subject to acceptance and the first required implementation payment.</p>}
    </details>
    <button type="button" className="primary discovery-payment-cta" disabled={!ready} onClick={onPayment}>Review Discovery &amp; Implementation Plan →</button>
    <p className="helper">You’ll review the discovery fee and purchase terms on Step 8 before continuing to payment.{state.exampleId ? ' Sample estimates can preview this page, but cannot submit payment.' : ''}</p>
  </section>;
}
