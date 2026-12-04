import { useMemo, useState } from 'react';
import { estimatorBank, simplifiedRules } from '../../lib/domain.js';
import { useEstimator } from './useEstimator.js';
import { createFieldProps } from './fields/FormFields.jsx';
import { StepNavigation } from './StepNavigation.jsx';
import { StepActions } from './StepActions.jsx';
import { EstimateSidebar } from './EstimateSidebar.jsx';
import { BusinessAreaSection } from './sections/BusinessAreaSection.jsx';
import { DescriptionSection } from './sections/DescriptionSection.jsx';
import { ScopeSection } from './sections/ScopeSection.jsx';
import { AppsSection } from './sections/AppsSection.jsx';
import { DataSection } from './sections/DataSection.jsx';
import { ValueSection } from './sections/ValueSection.jsx';
import { ServiceSection } from './sections/ServiceSection.jsx';
import { LiveContext } from '../../components/LiveContext.jsx';
import { RestartDialog } from '../../components/RestartDialog.jsx';
import { CompanyProfilePanel } from '../profiles/CompanyProfilePanel.jsx';
import { Brand } from '../../components/Brand.jsx';
import { AuditCheckout } from '../payments/AuditCheckout.jsx';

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
  if (state.step === 3) {
    return (
      <ScopeSection
        state={state}
        area={area}
        fields={fields}
        onToggleRoute={actions.toggleRoute}
        onAddField={actions.addVisibleField}
        onRemoveField={(field) => {
          const value = state.answers[field.id];
          const answered = Array.isArray(value) ? value.length > 0
            : value !== null && value !== undefined && value !== '';
          if (answered && !window.confirm(`Remove "${field.question}" and clear its answer? The question will return to the bank and you will need to recalculate.`)) return false;
          actions.removeVisibleField(field.id);
          notify('Question removed. You can add it again from the question bank.');
          requestAnimationFrame(() => {
            const bank = document.getElementById('scope-question-bank');
            if (!bank) return;
            bank.open = true;
            bank.querySelector('input')?.focus();
          });
          return true;
        }}
      />
    );
  }
  if (state.step === 4) return <AppsSection answers={state.answers} fields={fields} />;
  if (state.step === 5) return <DataSection answers={state.answers} fields={fields} />;
  if (state.step === 6) return <ValueSection areaId={state.area} answers={state.answers} fields={fields} />;
  return (
    <ServiceSection
      answers={state.answers}
      confirmed={state.confirmed}
      fields={fields}
      onConfirm={actions.setConfirmed}
      onMark={actions.mark}
    />
  );
}

export default function Calculator({ access, profiles }) {
  const { state, selectedArea, actions } = useEstimator();
  const [toast, setToast] = useState('');
  const [restartOpen, setRestartOpen] = useState(false);
  const [paymentSession, setPaymentSession] = useState(0);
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
    if (!state.confirmed) {
      notify('Please confirm the reviewed scope first.');
      return;
    }
    const outcome = await actions.calculate();
    if (outcome?.message) notify(outcome.message);
    if (outcome?.ok) requestAnimationFrame(() => document.getElementById('estimate')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  return (
    <>
      <header className="app-header">
        <Brand />
        <LiveContext />
        <button id="restart" type="button" className="quiet" onClick={() => setRestartOpen(true)}>Start over</button>
        {access.enabled && (
          <button type="button" className="quiet" onClick={async () => {
            const outcome = await access.logout();
            if (outcome?.ok) {
              actions.restart();
              setToast('');
              clearPaymentLocation();
              setPaymentSession(session => session + 1);
            }
            if (outcome?.message) notify(outcome.message);
          }}>End session</button>
        )}
      </header>
      <div className="calculator-layout">
        <aside className="audit-navigation" aria-label="Free audit journey">
          <div className="audit-navigation__intro">
            <h2>{simplifiedRules.freeServiceName}</h2>
            <p>A practical first step.<br />A clearer picture of the work.</p>
          </div>
          <StepNavigation currentStep={state.step} hasArea={Boolean(state.area)} hasDescription={state.description.trim().length >= 30} onNavigate={actions.goTo} />
          {state.step === 7 && state.result && <a className="audit-estimate-link" href="#estimate"><span>8</span>Your estimate</a>}
          <p className="audit-navigation__note">Your free audit is based on your answers. The paid AI Commerce Discovery &amp; Implementation Plan confirms requirements, expected ROI and final implementation price.</p>
        </aside>
      <main className="calculator-main calculator-main--ready">
        {state.exampleId && <div className="example-notice" role="note">
          <strong>You’re exploring an example.</strong>
          <p>The description, answers and ROI inputs are sample data. Edit them to explore the calculation. Example estimates are not saved and cannot proceed to checkout.</p>
          <button type="button" onClick={() => setRestartOpen(true)}>Start your own estimate</button>
        </div>}
        {access.intakeOnly && !state.exampleId && <p className="session-saving-note" role="note">{access.saveData
          ? `Data saving is on. Your details${access.recordsEnabled ? ' and calculated estimates' : ''} are saved privately with AOC.`
          : profiles.enabled ? 'Estimate recording is off. Company profile details are saved separately only when you choose to remember them.'
            : 'Data saving is off. Your details and estimate records are not saved to AOC’s database for this session.'}</p>}
        <div className="workspace-heading">
          <div>
            <div className="eyebrow">{simplifiedRules.freeServiceName}</div>
            <h1>{state.step === 1 ? 'A clearer picture of the work.' : selectedArea?.label || 'Scope your next improvement.'}</h1>
            <p>{state.step === 1 ? 'A practical first step toward a better way to work.' : 'Your scope, your answers. Refine the details as you go.'}</p>
          </div>
          {state.step === 7 && state.result && <a className="estimate-jump" href="#estimate">View your estimate <span aria-hidden="true">↗</span></a>}
        </div>
        <details className="journey-context">
          <summary>About this estimate</summary>
          <p>
            Tell us what you want to improve. Review the provisional fixed-price estimate, baseline
            value, and possible third-party costs without needing to know the technology.
          </p>
          <p>
            <strong>Estimate notice.</strong> Prices are indicative calculations and are not an
            approved quote. {access.enabled && !access.intakeOnly ? 'Access is limited to AOC-approved participants. ' : ''}
            Do not enter passwords or private customer records.
          </p>
        </details>
        <div className="audit-progress" aria-label={`Step ${state.step} of 7`}>
          <div><span>Step {state.step} of 7</span><span>One process at a time</span></div>
          <progress value={state.step} max="7">Step {state.step} of 7</progress>
        </div>
        <div className="workspace">
          <div id="mainPanel">
            <section className="panel">
              <div key={state.step} className="section-transition">
                <div className="section-kicker">
                  SECTION {state.step} OF 7 · {selectedArea?.label || 'AGENTS AND AUTOMATIONS'}
                </div>
                <CurrentSection
                  state={state}
                  area={selectedArea}
                  actions={actions}
                  fields={fields}
                  notify={notify}
                  onChooseArea={chooseArea}
                />
                {[4, 5].includes(state.step) && !state.exampleId && <CompanyProfilePanel key={`${state.area}-${state.step}`}
                  profiles={profiles} identity={access.currentProfile} state={state} onApply={actions.applyProfileFacts} />}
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
            </section>
          </div>
          {state.step === 7 && state.result && <EstimateSidebar state={state} area={selectedArea || { label: 'Agents and Automations' }} onNavigate={actions.goTo} />}
        </div>
        {import.meta.env.VITE_AOC_STRIPE_TEST_HANDOFF_ENABLED === 'true'
          && state.step === 7 && state.result && !state.dirty
          && !state.exampleId
          && <AuditCheckout key={paymentSession} state={state} profile={access.currentProfile} onNavigate={actions.goTo} />}
        <footer>
          <span>Always Open Commerce · USD · Estimates only</span>
          <span>{estimatorBank.version}</span>
        </footer>
      </main>
      </div>
      <RestartDialog open={restartOpen} onCancel={() => setRestartOpen(false)} onConfirm={restart} />
      {toast && <div id="toast" role="status" className="visible">{toast}</div>}
    </>
  );
}
