import { useId, useState } from 'react';
import { money } from '../../lib/format.js';
import { Icon } from '../../components/Icon.jsx';
import { AuditDetails } from './AuditDetails.jsx';
import { discoveryRequirements, discoveryDeliverables, discoveryCreditSummary, discoveryRefund, discoveryNonProceeding, discoveryHumanReview, discoveryDelivery } from '../../../shared/discovery-content.mjs';

const previewService = {
  included: discoveryDeliverables.map(([title,detail])=>`${title}: ${detail}`),
  requiredFromClient: discoveryRequirements.map(([title,detail])=>`${title}: ${detail}`),
  excluded:'Implementation, software subscriptions and ongoing services are separate.',
  credit:discoveryCreditSummary, refund:discoveryRefund, nonProceeding:discoveryNonProceeding.join(' '), humanReview:discoveryHumanReview, delivery:discoveryDelivery,
};
export function DiscoveryCheckoutView({ amount, service, children, onBack, headingRef, order }) {
  const termsId=useId();
  const [termsOpen,setTermsOpen]=useState(false);
  return <><p className="discovery-purchase-intro">This payment covers the assessment and planning needed to determine how we can implement your proposed solution. It does not purchase the build.</p><div className="discovery-checkout-view">
    <div className="discovery-checkout-information">
    <section className="discovery-checkout-next">
      <h2>What Happens Next?</h2>
      <ol><li>Complete your payment.</li><li>Receive instructions for submitting your video walkthrough and supporting information.</li><li>Receive your written plan and fixed-price quotation, subject to feasibility.</li></ol>
      <div className="discovery-delivery-note"><Icon name="clock" /><div><strong>Delivery within 10 business days</strong><p>From receipt of all required information, recordings and access.</p></div></div>
    </section>
    <details id={termsId} className="discovery-checkout-terms" open={termsOpen} onToggle={event=>setTermsOpen(event.currentTarget.open)}>
      <summary>Discovery Terms<Icon name="chevron-down" size={20} /></summary>
      <AuditDetails service={service || previewService} />
      {service?.purchaseAgreement?.text && <p className="discovery-purchase-wording">{service.purchaseAgreement.text}</p>}
    </details>
    </div>
    <aside className="discovery-checkout-purchase">
    <section className="discovery-order-summary" aria-labelledby={`${termsId}-summary`}>
      <h2 id={`${termsId}-summary`} ref={headingRef} tabIndex={-1}>Order Summary</h2>
      <div className="discovery-order-line"><div><strong>Discovery &amp; Implementation Plan</strong><p>One-time payment</p></div><strong>{amount === null ? 'Not calculated' : money(amount)}</strong></div>
      <div className="discovery-order-total"><strong>Total Due Today</strong><strong>{amount === null ? 'Not calculated' : money(amount)} <small>USD</small></strong></div>
      <p className="discovery-credit-note"><Icon name="check" size={20} /> Eligible for full credit toward implementation, subject to terms.</p>
      {order && <p className="discovery-order-reference">Order {order.reference} · Version {order.version}</p>}
    </section>
    {typeof children === 'function' ? children({termsId,openTerms:()=>setTermsOpen(true)}) : children}
    <p className="discovery-only-note">This payment covers discovery only. There is no obligation to purchase implementation.</p>
    <button type="button" className="quiet discovery-checkout-back" onClick={onBack}><Icon name="arrow-left" size={16} /> Back to Your Estimate</button>
    </aside>
  </div></>;
}
export function ExampleDiscoveryCheckout({ state, onNavigate, onUseExample }) {
  const [agreed,setAgreed]=useState(false);
  return <DiscoveryCheckoutView amount={state.result?.audit ?? null} onBack={()=>onNavigate(7)}>
    {({termsId,openTerms})=><div className="discovery-checkout-controls">
      <label className="g2-purchase__consent"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)} /><span>I have reviewed and agree to the <a href={`#${termsId}`} onClick={openTerms}>Discovery Terms</a>, including the requirements, refund policy and implementation credit conditions.<span className="required-indicator" aria-hidden="true">*</span></span></label>
      <p className="discovery-agreement-status" role="status">{agreed ? 'Agreement confirmed.' : 'Required: confirm you agree to the Discovery Terms.'}</p>
      <button type="button" className="primary discovery-proceed" disabled>Proceed to Payment · {money(state.result?.audit ?? 0)} USD →</button>
      <p className="helper">Example only. Payments are disabled. Use this as your starting point and review your own answers before purchasing.</p>
      <button type="button" className="quiet" onClick={onUseExample}>Use this as my starting point</button>
    </div>}
  </DiscoveryCheckoutView>;
}
