import { ESTIMATORS_PATH, serviceRoute } from './lib/service-routes.mjs';
import { lazy, Suspense, useEffect } from 'react';
import { useAccessGate } from './features/access/useAccessGate.js';
import { useClientProfile } from './features/profiles/useClientProfile.js';
import { AccessGate } from './features/access/AccessGate.jsx';
import { Brand } from './components/Brand.jsx';
import { loadEstimatorRules } from './lib/loadEstimatorRules.js';
import { ESTIMATORS_TITLE, ServiceLanding, UnavailableService } from './features/services/ServiceLanding.jsx';
import { isPaymentStatusLocation } from './features/payments/payment-client.js';

function CalculatorLoading({ failed = false }) {
  return <>
    <header className="app-header"><Brand /></header>
    {!failed && <span className="calculator-loading__announcement" role="status">Opening calculator</span>}
    <main className="calculator-main calculator-loading" aria-label="Calculator" aria-busy={!failed}>
      {failed ? <div className="panel calculator-loading__error" role="alert">
        <h1>The calculator could not load</h1>
        <p>Reload the page to try again.</p>
        <button type="button" onClick={() => window.location.reload()}>Reload calculator</button>
      </div> : <div aria-hidden="true">
        <div className="calculator-loading__intro">
          <div className="calculator-loading__heading" />
          <div className="calculator-loading__line" />
        </div>
        <div className="workspace">
          <div className="calculator-loading__steps" />
          <div className="panel">
            <div className="calculator-loading__heading" />
            <div className="calculator-loading__line" />
            <div className="areas calculator-loading__options">
              {Array.from({ length: 4 }, (_, index) => <div key={index} />)}
            </div>
          </div>
          <div className="estimate-card calculator-loading__estimate">
            <div className="calculator-loading__heading" />
            <div className="calculator-loading__line" />
            <div className="calculator-loading__line" />
          </div>
        </div>
      </div>}
    </main>
  </>;
}

const Calculator = lazy(async () => {
  try {
    await loadEstimatorRules();
    return await import('./features/calculator/Calculator.jsx');
  } catch {
    return { default: () => <CalculatorLoading failed /> };
  }
});

const PaymentStatusPage = import.meta.env.VITE_AOC_STRIPE_TEST_HANDOFF_ENABLED === 'true'
  ? lazy(() => import('./features/payments/PaymentStatusPage.jsx'))
  : null;

const SetupCalculator = lazy(() => import('./features/setup/SetupCalculator.jsx'));
const setupRoute = serviceRoute.kind === 'setup';
const gateRoute = serviceRoute.kind === 'gate';
const serviceSelector = gateRoute || serviceRoute.kind === 'home';
const siteTitle = ' · Always Open Commerce';
document.title = serviceRoute.kind === 'home' ? ESTIMATORS_TITLE : (({
  gate: 'Estimator Access',
  automations: 'AI Agents & Automations',
  setup: 'AI Foundational Setup',
  legacy: 'Legacy Services',
})[serviceRoute.kind] || 'Cost Estimators') + siteTitle;

function EstimatorApp() {
  const access = useAccessGate();
  const profiles = useClientProfile(access.intakeOnly, access.profilesEnabled);
  const canEnter = !access.loading && (!access.enabled || access.authenticated);
  useEffect(() => {
    if (!gateRoute || !canEnter) return;
    const { search, hash } = window.location;
    window.history.replaceState(window.history.state, '', ESTIMATORS_PATH + search + hash);
    document.title = ESTIMATORS_TITLE;
  }, [canEnter]);

  if (access.loading) return <CalculatorLoading />;
  if (access.enabled && !access.authenticated) return <AccessGate access={access} profiles={profiles} calculatorKind={setupRoute ? 'setup' : serviceSelector || serviceRoute.kind === 'legacy' ? 'services' : 'automations'} />;
  if (serviceSelector) return <ServiceLanding />;
  if (serviceRoute.kind === 'legacy') return <UnavailableService />;
  return <Suspense fallback={<CalculatorLoading />}>{setupRoute ? <SetupCalculator access={access} /> : <Calculator access={access} profiles={profiles} />}</Suspense>;
}

export default function App() {
  if (PaymentStatusPage && isPaymentStatusLocation(window.location)) {
    return <Suspense fallback={<main className="access-shell" role="status">Checking your payment…</main>}><PaymentStatusPage /></Suspense>;
  }
  if (serviceRoute.kind === 'not-found') return <UnavailableService notFound />;
  return <EstimatorApp />;
}
