import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { estimatorBank, simplifiedRules } from '../../lib/domain.js';
import { useEstimator } from './useEstimator.js';
import { createFieldProps } from './fields/FormFields.jsx';
import { Icon } from '../../components/Icon.jsx';
import { MobileStepNavigation } from './MobileStepNavigation.jsx';
import { sectionTitles } from './constants.js';
import { stepIntros } from './copy.mjs';
import { StepNavigation } from './StepNavigation.jsx';
import { StepActions } from './StepActions.jsx';
import { EstimateSidebar } from './EstimateSidebar.jsx';
import { ContentOnlySection } from './ContentOnlySection.jsx';
import { BusinessAreaSection } from './sections/BusinessAreaSection.jsx';
import { DescriptionSection } from './sections/DescriptionSection.jsx';
import { ScopeSection } from './sections/ScopeSection.jsx';
import { AppsSection } from './sections/AppsSection.jsx';
import { DataSection } from './sections/DataSection.jsx';
import { ValueSection } from './sections/ValueSection.jsx';
import { readPaymentStatus } from '../payments/payment-client.js';
import { LiveContext } from '../../components/LiveContext.jsx';
import { RestartDialog } from '../../components/RestartDialog.jsx';
import { CompanyProfilePanel } from '../profiles/CompanyProfilePanel.jsx';
import { Brand } from '../../components/Brand.jsx';
import { AuditCheckout } from '../payments/AuditCheckout.jsx';
import { ExampleDiscoveryCheckout } from '../payments/DiscoveryCheckoutView.jsx';

const paymentParameters = ['audit_request', 'purchase_reference', 'checkout_result'];

function clearPaymentLocation() {
  const url = new URL(window.location.href);
  let changed = false;
  paymentParameters.forEach(parameter => {
    if (!url.searchParams.has(parameter)) return;
    url.searchParams.delete(parameter);
    changed = true;
  });
  if (changed) window.history.replaceState(null, '', url);
}

function CurrentSection({ state, area, actions, fields, notify, onChooseArea }) {
  if (state.step === 1) {
    return <BusinessAreaSection selectedArea={state.area} onChoose={onChooseArea} />;
  }
  if (state.step === 2) {
    return (
      <DescriptionSection
        state={state}
        area={area}
        onBack={() => actions.goTo(1)}
        onDescriptionChange={actions.setDescription}
        onLoadExample={() => {
          if ((state.description || Object.keys(state.answers).length)
            && !window.confirm('Replace this description and the current answers with the illustrative example?')) return;
          actions.loadExample();
        }}
        onOrganize={async () => {
          const outcome = await actions.organize();
          if (outcome?.message) notify(outcome.message);
        }}
      />
    );
  }
  if (state.step === 4) {
    return <ScopeSection state={state} fields={fields} />;
  }
  if (state.step === 5) return <AppsSection answers={state.answers} fields={fields} screeningError={state.systemScreeningError} />;
  if (state.step === 6) return <DataSection answers={state.answers} fields={fields} />;
  if (state.step === 3) return <ValueSection areaId={state.area} answers={state.answers} fields={fields} />;
  return null;
}

export default function Calculator({ access, profiles }) {
  const { state, selectedArea, actions } = useEstimator();
  const [toast, setToast] = useState('');
  const [contentOnly, setContentOnly] = useState(false);
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);
  const closeMobileSteps = useCallback(()=>setMobileStepsOpen(false), []);
  useEffect(() => {
    const frame=requestAnimationFrame(()=>{
      document.querySelector('.calculator-main')?.focus({preventScroll:true});
      window.scrollTo({top:0});
    });
    return ()=>cancelAnimationFrame(frame);
  }, [state.step, contentOnly]);
  useEffect(() => {
    if (!state.navigationIssue) return undefined;
    const frame = requestAnimationFrame(() => {
      const field = document.getElementById(`f_${state.navigationIssue.id}`);
      const target = field?.querySelector('input,textarea,select') || field || document.getElementById('step-validation-error');
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'center'});
    });
    return () => cancelAnimationFrame(frame);
  }, [state.navigationIssue]);
  const [restartOpen, setRestartOpen] = useState(false);
  const [paymentSession, setPaymentSession] = useState(0);
  const [paymentConfiguration, setPaymentConfiguration] = useState(null);
  const autoCalculated = useRef('');
  const scopeKey = JSON.stringify([state.area,state.description,state.answers,state.routes]);
  useEffect(() => {
    if (!state.description.trim() && !Object.keys(state.answers).length) return undefined;
    let checkoutNavigation = false;
    const allowCheckout = () => { checkoutNavigation = true; };
    const protectDraft = event => { if (checkoutNavigation) return; event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('aoc:checkout-navigation', allowCheckout);
    window.addEventListener('beforeunload', protectDraft);
    return () => { window.removeEventListener('beforeunload', protectDraft); window.removeEventListener('aoc:checkout-navigation', allowCheckout); };
  }, [Boolean(state.description.trim() || Object.keys(state.answers).length)]);
  useEffect(() => {
    const controller = new AbortController();
    readPaymentStatus({signal:controller.signal}).then(setPaymentConfiguration).catch(()=>{});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (state.step !== 7) { autoCalculated.current = ''; return; }
    if (!state.dirty || state.calculating || autoCalculated.current === scopeKey) return;
    autoCalculated.current = scopeKey;
    actions.calculate().then(outcome => { if(outcome?.message && !outcome.ok) setToast(outcome.message); });
  }, [state.step,state.dirty,state.calculating,scopeKey,actions.calculate]);
  const fields = useMemo(
    () => createFieldProps(state, (key, value) => {
      const valid = actions.mark(key, value);
      if (!valid) setToast('Use a nonnegative number.');
    }),
    [actions, state],
  );

  function notify(message) {
    if (!message) return;
    setToast(message);
    window.setTimeout(() => setToast(''), 2500);
  }

  function restart() {
    setRestartOpen(false);
    setToast('');
    autoCalculated.current = '';
    actions.restart();
    clearPaymentLocation();
    setPaymentSession(session => session + 1);
  }

  function chooseArea(area) {
    if (area === state.area) return;
    if (
      state.area
      && (state.description || Object.keys(state.answers).length)
      && !window.confirm('Changing the business area clears this estimate. Continue?')
    ) return;
    actions.chooseArea(area);
  }

  async function calculate() {
    const outcome = await actions.calculate();
    if (outcome?.message) notify(outcome.message);
    if (outcome?.ok) requestAnimationFrame(() => { document.querySelector('.calculator-main')?.focus({preventScroll:true}); window.scrollTo({top:0}); });
  }

  async function endSession() {
    const outcome = await access.logout();
    if (outcome?.ok) {
      actions.restart();
      setToast('');
      clearPaymentLocation();
      setPaymentSession(session => session + 1);
    }
    if (outcome?.message) notify(outcome.message);
  }

  return (
    <div className="estimator-shell">
      <header className="app-header">
        <Brand inverse />
        <LiveContext />
        <button type="button" className="mobile-steps-toggle" aria-expanded={mobileStepsOpen} aria-controls="mobile-calculator-steps" onClick={()=>setMobileStepsOpen(true)}>
          <Icon name="menu" /> {contentOnly ? 'Content' : `Step ${state.step} of 8`}
        </button>
        <div className="header-session-actions">
          <button id="restart" type="button" className="quiet" onClick={() => setRestartOpen(true)}>Start over</button>
          {access.enabled && <button type="button" className="quiet" onClick={endSession}>End session</button>}
        </div>
        <progress className="mobile-progress" value={Math.min(state.step,8)} max="8" aria-hidden="true" />
      </header>
      <div className="calculator-layout">
        <aside className="audit-navigation" aria-label="Free audit journey">
          <div className="audit-navigation__intro">
            <Brand inverse />
            <p className="estimator-product-title">AI Automation Cost Estimator</p>
          </div>
          <StepNavigation currentStep={state.step} hasArea={Boolean(state.area)} hasDescription={state.description.trim().length >= 30} hasEstimate={Boolean(state.result?.auditPurchasable && !state.dirty && ['server','example'].includes(state.calculationSource))} onNavigate={step => { setContentOnly(false); actions.goTo(step); }} contentOnly={contentOnly} onShowContent={()=>setContentOnly(true)} />
        </aside>
      <main tabIndex={-1} data-step={state.step} data-content-only={contentOnly || undefined} className={`calculator-main calculator-main--ready${state.step >= 7 ? ' calculator-main--final' : ''}`}><div className="calculator-workspace">
        <div className="workspace-session-actions"><button type="button" className="quiet" onClick={() => setRestartOpen(true)}>Start over</button>{access.enabled && <button type="button" className="quiet" onClick={endSession}>End session</button>}</div>
        {contentOnly ? <ContentOnlySection onBack={()=>setContentOnly(false)} /> : <>
        <div className="audit-progress" aria-label={`Step ${state.step} of 8`}>
          <div><span>Step {state.step} of 8</span><span>One process at a time</span></div>
          <progress value={state.step} max="8">Step {state.step} of 8</progress>
        </div>
        {state.exampleId && <div className="example-notice" role="note">
          <strong>You’re exploring an example.</strong>
          <p>Example only. Edit the sample or use it for your own process. Purchases are disabled.</p>
          <button type="button" onClick={actions.useExampleAsStartingPoint}>Use this as my starting point</button><button type="button" className="quiet" onClick={() => setRestartOpen(true)}>Start a blank estimate</button>
        </div>}
        {access.intakeOnly && !state.exampleId && <p className="session-saving-note" role="note">{access.saveData
          ? `Data saving is on. Your details${access.recordsEnabled ? ' and calculated estimates' : ''} are saved privately with AOC.`
          : profiles.enabled ? 'Estimate recording is off. Company profile details are saved separately only when you choose to remember them.'
            : 'Data saving is off. Your details and estimate records are not saved to AOC’s database for this session.'}</p>}
        <div className="workspace-heading">
          <div>
            {state.step !== 1 && <div className="eyebrow">{simplifiedRules.freeServiceName}</div>}
            <h1>{state.step === 8 ? 'Purchase Your Discovery & Implementation Plan' : sectionTitles[state.step - 1]}</h1>
            {state.step === 1 ? <p>Which business area does the process you want to improve belong to?</p> : state.step !== 3 && <p>{stepIntros[state.step]}</p>}
          </div>
        </div>
        {state.step > 1 && state.step < 7 && state.step !== 3 && <details className="journey-context">
          <summary>About this estimate</summary>
          <p>
            {state.step === 2 ? 'Your answers help us prepare a preliminary estimate. You can review and correct the pre-filled fields in the following steps.' : 'Describe one process and review a preliminary implementation estimate. Paid discovery is a separate purchase. It requires a complete video walkthrough and supporting information, and provides a written plan before you decide whether to build.'}
          </p>
          <p>
            <strong>Estimate notice.</strong> Prices are estimates, not final implementation quotations. {access.enabled && !access.intakeOnly ? 'Access is limited to AOC-approved participants. ' : ''}
            Do not enter passwords or private customer records.
          </p>
        </details>}
        {state.navigationIssue && <p id="step-validation-error" className="step-validation-error" role="alert" tabIndex={-1}>{state.navigationIssue.message}</p>}
        <div className="workspace">
          {state.step < 7 && <>
          <div id="mainPanel">
            <section className="panel">
              <div key={state.step} className="section-transition">
                {state.step !== 1 && <div className="section-kicker">
                  SECTION {state.step} OF 8 · {selectedArea?.label || 'AGENTS AND AUTOMATIONS'}
                </div>}
                <CurrentSection
                  state={state}
                  area={selectedArea}
                  actions={actions}
                  fields={fields}
                  notify={notify}
                  onChooseArea={chooseArea}
                />
                {[5, 6].includes(state.step) && !state.exampleId && <CompanyProfilePanel key={`${state.area}-${state.step}`}
                  profiles={profiles} identity={access.currentProfile} state={state} onApply={actions.applyProfileFacts} />}
              </div>
            </section>
                {state.step !== 2 && (
                  <StepActions
                    step={state.step}
                    hasArea={Boolean(state.area)}
                    onBack={() => actions.goTo(state.step - 1)}
                    onNext={() => actions.goTo(state.step + 1)}
                    onCalculate={calculate}
                    calculating={state.calculating}
                  />
                )}
          </div>
          </>}
          {state.step === 7 && <EstimateSidebar state={state} area={selectedArea || {label:'Agents and Automations'}} service={paymentConfiguration?.service} onNavigate={actions.goTo} onRecalculate={calculate} />}
          {state.step === 8 && <section id="discovery-payment" className="payment-step">
            {state.exampleId ? <ExampleDiscoveryCheckout state={state} onNavigate={actions.goTo} onUseExample={actions.useExampleAsStartingPoint} />
              : import.meta.env.VITE_AOC_STRIPE_TEST_HANDOFF_ENABLED === 'true' && state.result && !state.dirty
                ? <AuditCheckout key={paymentSession} state={state} profile={access.currentProfile} onNavigate={actions.goTo} initialReview />
                : <p>Online payment is unavailable right now. Your estimate remains available on Step 7.</p>}
          </section>}
        </div>
        </>}
        <footer>
          <span>Always Open Commerce · USD · Estimates only</span>
          <span>{estimatorBank.version}</span>
        </footer>
      </div></main>
      </div>
      <MobileStepNavigation open={mobileStepsOpen} onClose={closeMobileSteps}
        onRestart={()=>setRestartOpen(true)} onEndSession={endSession} canEndSession={access.enabled}
        currentStep={state.step} hasArea={Boolean(state.area)} hasDescription={state.description.trim().length >= 30}
        hasEstimate={Boolean(state.result?.auditPurchasable && !state.dirty && ['server','example'].includes(state.calculationSource))}
        onNavigate={step=>{setContentOnly(false);actions.goTo(step);}} contentOnly={contentOnly} onShowContent={()=>setContentOnly(true)} />
      <RestartDialog open={restartOpen} onCancel={() => setRestartOpen(false)} onConfirm={restart} />
      {toast && <div id="toast" role="status" className="visible">{toast}</div>}
    </div>
  );
}
