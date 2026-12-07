import { useId, useState } from 'react';
import { ExternalLink, FileSignature, FileText, Wallet, Workflow } from 'lucide-react';
import { money } from '../../lib/format.js';
import { Icon } from '../../components/Icon.jsx';
import { AuditDetails } from './AuditDetails.jsx';
import { discoveryServiceVersion } from '../../../shared/discovery-content.mjs';
import { discoveryExamples, discoveryNextSteps, discoveryCheckoutDeliverables, discoveryCheckoutRequirements, discoveryCheckoutTerms, sampleConfirmationUrl } from './discovery-checkout-copy.mjs';

const documentIcons = { FileSignature, FileText, Wallet, Workflow };

function DiscoveryExamples() {
  return <details className="discovery-checkout-terms discovery-examples">
    <summary><span className="discovery-examples-heading">See What You'll Receive <small>Examples only</small></span><Icon name="chevron-down" /></summary>
    <div className="discovery-examples-content">
      <p><strong>Example Project: Work Summary &amp; Invoice Preparation</strong></p>
      <p>Explore these sample documents to understand what you'll receive. Your plan will be tailored to your business process, tools and requirements.</p>
      <ul>{discoveryExamples.map(([icon, title, description, url]) => {
        const DocumentIcon = documentIcons[icon];
        return <li key={url}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <DocumentIcon size={20} aria-hidden="true" />
            <span><strong>{title}</strong><span>{description}</span></span>
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </li>;
      })}</ul>
    </div>
  </details>;
}

function DiscoveryTerms() {
  return <div className="g2-purchase__service">
    <section><h3>What's Included</h3>
      <ul>{discoveryCheckoutDeliverables.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
    <section><h3>What We Need From You</h3>
      <dl className="g2-purchase__terms">{discoveryCheckoutRequirements.map(([title, detail]) =>
        <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
      )}</dl>
    </section>
    {discoveryCheckoutTerms.map(([title, paragraphs]) => <section key={title}>
      <h3>{title}</h3>
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
  </div>;
}

export function DiscoveryCheckoutView({ amount, service, children, onBack, headingRef, order }) {
  const termsId=useId();
  const [termsOpen,setTermsOpen]=useState(false);
  return <><p className="discovery-purchase-intro">Review everything before deciding whether to proceed with the build.</p><div className="discovery-checkout-view">
    <div className="discovery-checkout-information">
    <section className="discovery-checkout-next">
      <h2>What Happens Next?</h2>
      <ol>{discoveryNextSteps.map(([title, detail]) => <li key={title}><div><strong>{title}</strong><p>{detail}</p></div></li>)}</ol>
      <div className="discovery-delivery-note"><Icon name="clock" /><div><strong>Delivery within 10 business days</strong><p>From receipt of all required information, recordings and access.</p></div></div>
    </section>
    <DiscoveryExamples />
    <details id={termsId} className="discovery-checkout-terms" open={termsOpen} onToggle={event=>setTermsOpen(event.currentTarget.open)}>
      <summary>Discovery Terms<Icon name="chevron-down" size={20} /></summary>
      {service && service.version !== discoveryServiceVersion ? <AuditDetails service={service} /> : <DiscoveryTerms />}
      {service?.purchaseAgreement?.text && <p className="discovery-purchase-wording">{service.purchaseAgreement.text}</p>}
    </details>
    </div>
    <aside className="discovery-checkout-purchase">
    <section className="discovery-order-summary" aria-labelledby={`${termsId}-summary`}>
      <h2 id={`${termsId}-summary`} ref={headingRef} tabIndex={-1}>Order Summary</h2>
      <div className="discovery-order-line"><div><strong>Discovery &amp; Implementation Plan</strong><p>One-time payment</p></div><strong>{amount === null ? 'Not calculated' : money(amount)}</strong></div>
      <div className="discovery-order-total"><strong>Total Due Today</strong><strong>{amount === null ? 'Not calculated' : money(amount)} <small>USD</small></strong></div>
      <div className="discovery-credit-note"><Icon name="check" /><div><strong>Fully Credited Toward Implementation</strong><p>Move forward within 30 days to qualify for full credit, subject to the Discovery Terms.</p></div></div>
      {order && <p className="discovery-order-reference">Order {order.reference} · Version {order.version}</p>}
    </section>
    <a className="discovery-sample-confirmation" href={sampleConfirmationUrl} target="_blank" rel="noopener noreferrer">
      <Icon name="receipt" size={16} /> View a Sample Purchase Confirmation <ExternalLink size={14} aria-hidden="true" />
    </a>
    {typeof children === 'function' ? children({termsId,openTerms:()=>setTermsOpen(true)}) : children}
    <p className="discovery-only-note">This payment covers your Discovery &amp; Implementation Plan only. There is no obligation to purchase implementation.</p>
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
      <button type="button" className="primary discovery-proceed" disabled>Proceed to Payment</button>
      <p className="helper">Example only. Payments are disabled. Use this as your starting point and review your own answers before purchasing.</p>
      <button type="button" className="quiet" onClick={onUseExample}>Use this as my starting point</button>
    </div>}
  </DiscoveryCheckoutView>;
}
