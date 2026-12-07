import { ArrowRight, Blocks, Lock, Store, Workflow } from 'lucide-react';
import { Brand } from '../../components/Brand.jsx';
import { ESTIMATORS_PATH } from '../../lib/service-routes.mjs';
import './services.css';

const services = [
  { title: 'AI Agents & Automations', body: 'Improve one business process with an automation or AI agent. Describe the work, explore its potential value and estimate the implementation cost.', best: 'Best for a repetitive process your team handles every week.', cta: 'Explore Agents & Automations', href: '/automations', Icon: Workflow },
  { title: 'AI Foundational Setup', body: 'Prepare the tools and company information your team needs to work with AI. Explore setup for your AI workspace, shared documents and database.', best: 'Best for teams getting ready to work with AI.', cta: 'Explore Foundational Setup', href: '/setup', Icon: Blocks },
  { title: 'Legacy Services', body: 'Estimate work for your existing commerce website and established digital services.', best: 'Best for ongoing work on your current website.', cta: 'Explore Legacy Services', href: '/legacy-services', Icon: Store },
];

function ServiceShell({ children }) {
  return <div className="estimator-shell service-selector">
    <header className="service-site-header"><div><Brand inverse /><span className="service-site-badge">Cost estimators</span></div></header>
    <main className="service-site-main">{children}</main>
  </div>;
}

export function ServiceLanding() {
  return <ServiceShell>
    <section className="service-introduction">
      <p className="service-eyebrow">Always Open Commerce</p>
      <h1>Select Your Service</h1>
      <p className="service-lead">Choose the service that best matches what your business needs. Each estimator helps you explore the scope and get a preliminary idea of the cost.</p>
      <p className="service-guidance">Not sure where to begin? Start by preparing your AI foundations or improving one business process.</p>
    </section>
    <ul className="service-options">
      {services.map(({ title, body, best, cta, href, Icon }) => <li className="service-option" key={href}>
        <span className="service-option-icon" aria-hidden="true"><Icon size={24} /></span>
        <h2>{title}</h2><p className="service-option-description">{body}</p><p className="service-option-best">{best}</p>
        <div className="service-option-action"><a className="service-option-link" href={href}>{cta}<ArrowRight size={16} aria-hidden="true" /></a></div>
      </li>)}
      <li className="service-option service-option--unavailable" aria-disabled="true">
        <span className="service-option-icon" aria-hidden="true"><Lock size={24} /></span>
        <h2>AI Commerce™</h2>
        <p className="service-option-description">A broader system that connects AI, company knowledge and proven workflows across your business.</p>
        <p className="service-option-best">Start with your foundations or one automation first.</p>
        <div className="service-option-action"><span className="service-option-status">Not available for first build</span></div>
      </li>
    </ul>
  </ServiceShell>;
}

export function UnavailableService({ notFound = false }) {
  return <ServiceShell><section className="service-introduction">
    <p className="service-eyebrow">Always Open Commerce</p>
    <h1>{notFound ? 'Page not found' : 'Legacy Services'}</h1>
    <p className="service-lead">{notFound ? 'Choose a service estimator to continue.' : 'This estimator is not available yet. You can explore our other service estimators below.'}</p>
    <a className="service-option-link" href={ESTIMATORS_PATH}>View all estimators<ArrowRight size={16} aria-hidden="true" /></a>
  </section></ServiceShell>;
}
