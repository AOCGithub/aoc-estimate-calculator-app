import { useEffect, useId, useRef, useState } from 'react';
import { estimatorBank, simplifiedRules } from '../../lib/domain.js';
import { money, normalizeAnswers } from '../../lib/format.js';
import { TechnicalReviewNotice } from '../calculator/TechnicalReviewNotice.jsx';
import { DiscoveryCheckoutView } from './DiscoveryCheckoutView.jsx';
import { paymentStatusUrl, readAuditQuote, readPaymentStatus, requestAuditQuote, startAuditCheckout, stripeLink } from './payment-client.js';
import { sandboxNotice } from './payment-copy.js';
import './test-purchase.css';

export function AuditCheckout({ state, profile, onNavigate, initialReview = false }) {
  const [configuration, setConfiguration] = useState(null);
  const [quoteRequest, setQuoteRequest] = useState(null);
  const [reviewing, setReviewing] = useState(initialReview);
  const [consent, setConsent] = useState(false);
  const [purchaseAgreement, setPurchaseAgreement] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const requestReference = useRef(null);
  const reviewHeading = useRef(null);
  const reviewButton = useRef(null);
  const checkoutHintId = useId();

  useEffect(() => {
    const controller = new AbortController();
    readPaymentStatus({ signal: controller.signal }).then(setConfiguration).catch(reason => { if(reason.name !== 'AbortError') setConfiguration({enabled:false,configured:false}); });
    const savedReference = new URLSearchParams(window.location.search).get('audit_request');
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(savedReference || '')) {
      readAuditQuote(savedReference, { signal: controller.signal }).then(setQuoteRequest).catch(() => {});
    }
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (reviewing) reviewHeading.current?.focus();
  }, [reviewing]);

  if (!configuration) return <p role="status">Loading discovery payment details…</p>;
  if (!configuration.enabled) return <p role="status">Online payment is unavailable right now. You can return to your estimate.</p>;
  const service = quoteRequest?.scope?.service || configuration.service;
  const auditAmount = quoteRequest?.status === 'quoted' && Number.isSafeInteger(quoteRequest.amount)
    ? quoteRequest.amount : null;
  const quotedAudit = auditAmount > 0 && auditAmount <= 99999999 && quoteRequest?.currency === 'usd';
  const calculatedAudit = Number.isFinite(state.result?.audit) && state.result.audit > 0
    && state.result?.auditRate === 0.20 && state.result?.auditPurchasable === true;
  const displayedAudit = quotedAudit ? auditAmount / 100 : calculatedAudit ? state.result.audit : null;
  const savedScope = quoteRequest?.scope || null;
  const blockers = [];
  if (!state.description?.trim()) blockers.push('Add your work description.');
  if (!state.confirmed) blockers.push('Return to your estimate and update the required details.');
  if (state.result?.build === null) blockers.push('Complete the scope details needed for the project estimate.');
  else if (!calculatedAudit) blockers.push('Recalculate the 20% discovery fee from the completed project estimate.');
  if (!state.result) blockers.push('Calculate your estimate.');
  else if (state.dirty) blockers.push('Recalculate after your latest changes.');
  else if (state.calculationSource !== 'server') blockers.push('Recalculate while connected to the estimator service.');
  const estimateReady = Boolean(state.result && !state.dirty && state.confirmed && state.calculationSource === 'server'
    && state.description?.trim() && state.result.build !== null && calculatedAudit);
  const order = quoteRequest?.order || null;
  const ready = quotedAudit && Boolean(savedScope) && Boolean(order?.reference && order?.version && order?.fingerprint);
  const displayedBlockers = quoteRequest ? [] : blockers;
  const reviewStep = !state.description?.trim() ? 2
    : state.result?.build === null || !calculatedAudit ? 4 : 7;

  function goToMissingDetails() {
    onNavigate(reviewStep);
  }

  async function submitForReview() {
    if (busy || !estimateReady || !consent) return;
    setBusy(true);
    setError('');
    try {
      requestReference.current ||= crypto.randomUUID();
      const submitted = await requestAuditQuote({
        requestReference: requestReference.current,
        consent,
        description: state.description,
        calculation: { area: state.area, routes: state.routes,
          answers: normalizeAnswers(state.answers), confirmed: state.confirmed },
        ...(profile ? { profile } : {}),
      });
      setQuoteRequest(submitted);
      const url = new URL(window.location.href);
      url.searchParams.set('audit_request', submitted.submissionReference);
      window.history.replaceState(null, '', url);
      const quoteReady = submitted.status === 'quoted' && Number.isSafeInteger(submitted.amount)
        && submitted.amount > 0 && submitted.currency === 'usd';
      setReviewing(quoteReady);
      if (!quoteReady) setConsent(false);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  function startNewReview() {
    if (busy || !estimateReady) return;
    requestReference.current = null;
    setQuoteRequest(null); setConsent(false); setPurchaseAgreement(false); setError(''); setReviewing(true);
    const url = new URL(window.location.href); url.searchParams.delete('audit_request');
    window.history.replaceState(null, '', url);
  }

  async function refreshQuote() {
    if (!quoteRequest?.submissionReference || busy) return;
    setBusy(true);
    setError('');
    try {
      setQuoteRequest(await readAuditQuote(quoteRequest.submissionReference));
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    if (busy || !ready || !consent || !purchaseAgreement) return;
    setBusy(true);
    setError('');
    try {
      const data = await startAuditCheckout({ consent, purchaseAgreement,
        submissionReference: quoteRequest.submissionReference,
        orderReference: order.reference, orderVersion: order.version, orderFingerprint: order.fingerprint });
      const destination = stripeLink(data.checkoutUrl, ['checkout.stripe.com']);
      window.dispatchEvent(new Event('aoc:checkout-navigation'));
      window.location.assign(destination || paymentStatusUrl(data.purchase.purchaseReference, quoteRequest.submissionReference));
    } catch (reason) {
      setError(reason.message);
      setBusy(false);
    }
  }

  function beginReview() {
    if (!quoteRequest) requestReference.current = null;
    setConsent(false);
    setPurchaseAgreement(false);
    setError('');
    setReviewing(true);
  }

  function closeReview() {
    if (initialReview) { onNavigate(7); return; }
    setReviewing(false);
    setError('');
    requestAnimationFrame(() => reviewButton.current?.focus());
  }

  const checkoutHint = quotedAudit && (!consent || !purchaseAgreement) ? 'Select both checkboxes to continue to Stripe.'
    : !quotedAudit && !estimateReady ? 'Update your estimate before continuing.'
      : !consent ? 'Check the box above to continue.'
      : quotedAudit ? 'You’ll review the total and pay on Stripe.'
        : 'Save the reviewed scope and its 20% discovery fee to continue.';

  return <section className="g2-purchase g2-purchase--checkout" aria-label="Discovery payment">
    <DiscoveryCheckoutView amount={displayedAudit} service={service} headingRef={reviewHeading} order={order} onBack={closeReview}>
      {({termsId,openTerms})=><>
        {!configuration.configured && <p role="status">Checkout is unavailable right now. You can still edit your estimate.</p>}
        {quoteRequest && <div className="discovery-saved-order"><p>You are reviewing a saved discovery order. Its scope and price are preserved.</p><button type="button" className="quiet" disabled={busy || !estimateReady} onClick={startNewReview}>Use my current estimate for a new discovery order</button></div>}
        {displayedBlockers.length > 0 && <div className="g2-purchase__requirements" role="status"><strong>Complete the following before continuing:</strong><ul>{displayedBlockers.map(item=><li key={item}>{item}</li>)}</ul><button type="button" className="quiet" onClick={goToMissingDetails}>Go to missing details</button></div>}
        {quoteRequest?.status === 'pending' && <p role="status">This saved discovery plan needs recalculation. Start a new discovery review so the fee follows the current 20% rule. <button type="button" disabled={busy} onClick={refreshQuote}>Check quote status</button></p>}
        <TechnicalReviewNotice answers={savedScope?.answers || state.answers} fee={(savedScope?.result || state.result)?.technicalReview?.fee || simplifiedRules.technicalReviewFee} onNavigate={onNavigate} />
        {!reviewing ? <button ref={reviewButton} className="primary" type="button" disabled={!configuration.configured || (!quotedAudit && (!estimateReady || quoteRequest?.status === 'pending'))} onClick={beginReview}>Review discovery payment</button> : <div className="g2-purchase__checkout discovery-checkout-controls">
          <label className="g2-purchase__consent">
            <input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} />
            <span><strong>Save my answers and work description for paid discovery.</strong><small>{profile ? 'We will save your estimate and the contact details you entered. Stripe receives your email only when you continue to checkout.' : 'We will save your estimate and calculated discovery fee for this payment.'} Remembering your company profile is a separate choice.</small></span>
          </label>
          {quotedAudit && <label className="g2-purchase__consent g2-purchase__agreement">
            <input type="checkbox" checked={purchaseAgreement} onChange={event=>setPurchaseAgreement(event.target.checked)} />
            <span>I have reviewed and agree to the <a href={`#${termsId}`} onClick={openTerms}>Discovery Terms</a>, including the requirements, refund policy and implementation credit conditions.<small>Order {order?.reference}, version {order?.version}. After Stripe confirms payment, we will email you a PDF copy of this order.</small></span>
          </label>}
          {!quotedAudit && <p className="helper">First save and review your discovery order. You’ll confirm its exact fee and terms before proceeding to payment. The discovery fee is 20% of your preliminary implementation estimate.</p>}
          {error && <p role="alert" className="g2-purchase__error">{error}</p>}
          <p id={checkoutHintId} className="g2-purchase__checkout-hint">{checkoutHint}</p>
          <div className="g2-purchase__actions g2-purchase__actions--audit">
            <button className="primary discovery-proceed" type="button" disabled={!configuration.configured || (quotedAudit ? !ready : !estimateReady) || !consent || (quotedAudit && !purchaseAgreement) || busy} aria-describedby={checkoutHintId} onClick={quotedAudit ? checkout : submitForReview}>{busy ? (quotedAudit ? 'Opening Stripe…' : 'Saving…') : quotedAudit ? `Proceed to Payment · ${money(displayedAudit)} USD →` : 'Save & Review Discovery Order'}</button>
          </div>
          <details className="discovery-order-context"><summary>Your saved process and estimate</summary><p>{savedScope?.description || state.description}</p><p>Preliminary implementation estimate: {money((savedScope?.result || state.result)?.build)} USD. Implementation requires a separate quotation and approval.</p></details>
        </div>}
      </>}
    </DiscoveryCheckoutView>
    <p className="g2-purchase__mode">{sandboxNotice}</p>
  </section>;
}
