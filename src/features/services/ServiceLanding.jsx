import { ArrowRight } from 'lucide-react';
import { ESTIMATORS_PATH } from '../../lib/service-routes.mjs';
import './services.css';

export const ESTIMATORS_TITLE = 'Project Estimators | Always Open Commerce';

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const SetupIcon = (
  <svg viewBox="0 0 48 48" {...stroke}>
    <rect x="5" y="9" width="22" height="28" rx="3" />
    <path d="M10 17h12M10 22h12M10 27h7" />
    <ellipse cx="37" cy="14" rx="7" ry="3" className="service-icon-accent" />
    <path d="M30 14v10c0 1.7 3.1 3 7 3s7-1.3 7-3V14M30 19c0 1.7 3.1 3 7 3s7-1.3 7-3" className="service-icon-accent" />
    <path d="M27 31h6a4 4 0 0 0 4-4" strokeDasharray="2 2.5" />
  </svg>
);

const AgentsIcon = (
  <svg viewBox="0 0 48 48" {...stroke}>
    <rect x="4" y="19" width="10" height="10" rx="2.5" />
    <circle cx="24" cy="24" r="5.5" className="service-icon-accent" />
    <rect x="34" y="7" width="10" height="10" rx="2.5" />
    <rect x="34" y="31" width="10" height="10" rx="2.5" />
    <path d="M14 24h4.5M29 21.5l5-7M29 26.5l5 7" />
    <path d="M22 24l1.5 1.5L26.5 22" className="service-icon-accent" />
  </svg>
);

const LegacyIcon = (
  <svg viewBox="0 0 48 48" {...stroke}>
    <path d="M7 18l3-9h28l3 9" />
    <path d="M7 18c0 2.8 2.2 5 5 5s5-2.2 5-5c0 2.8 3.1 5 7 5s7-2.2 7-5c0 2.8 2.2 5 5 5s5-2.2 5-5Z" className="service-icon-accent" />
    <path d="M10 23v17h28V23" />
    <rect x="15" y="29" width="8" height="11" rx="1" />
    <rect x="27" y="29" width="7" height="6" rx="1" />
  </svg>
);

const EcosystemIcon = (
  <svg viewBox="0 0 48 48" {...stroke}>
    <circle cx="24" cy="24" r="16" strokeDasharray="2 3" />
    <circle cx="24" cy="24" r="5" className="service-icon-accent" />
    <circle cx="24" cy="8" r="3" />
    <circle cx="38" cy="32" r="3" />
    <circle cx="10" cy="32" r="3" />
    <path d="M24 11v8M35.4 30.5l-7.1-4M12.6 30.5l7.1-4" />
  </svg>
);

const services = [
  {
    id: "setup",
    title: "AI Foundational Setup",
    body: "Establish the AI workspace, company knowledge and data foundations your business needs to work effectively with AI.",
    bestFor: "Businesses preparing to adopt AI.",
    cta: "Estimate Your Setup",
    href: "/setup",
    icon: SetupIcon,
  },
  {
    id: "automations",
    title: "AI Agents & Automations",
    body: "Automate repetitive work, improve operational efficiency and free up your team's time. Explore your potential return on investment and estimate the cost of implementation.",
    bestFor: "Businesses looking to automate a specific process.",
    cta: "Estimate Your Automation",
    href: "/automations",
    icon: AgentsIcon,
  },
  {
    id: "legacy",
    title: "Legacy Services",
    body: "Estimate your next ecommerce project, from website builds and platform migrations to theme updates, custom development and integrations.",
    bestFor: "Businesses looking to build or improve their ecommerce website.",
    cta: "Estimate Your Project",
    href: "/legacy-services",
    icon: LegacyIcon,
  },
  {
    id: "ai-commerce",
    title: "AI Commerce™",
    body: "Bring your business data, company knowledge, SOPs, workflows and AI agents together in a connected system you own and operate.",
    bestFor: "Businesses ready to expand their existing AI capabilities.",
    status: "Not available as a first build.",
    icon: EcosystemIcon,
  },
];

function ServiceShell({ children }) {
  return <div className="estimator-shell service-selector">
    <header className="service-site-header">
      <img src="/alwaysopencommerce-fulllockup-coloredwhite.svg" alt="Always Open Commerce" width="636" height="100" fetchPriority="high" />
    </header>
    <main className="service-site-main">{children}</main>
  </div>;
}

function ServiceCard({ service }) {
  const { id, title, body, bestFor, icon, cta, href, status } = service;
  const headingId = 'service-' + id;
  return <article className={'service-option' + (href ? '' : ' service-option--unavailable')} aria-labelledby={headingId}>
    <div className="service-option-heading">
      <span className="service-option-icon" aria-hidden="true">{icon}</span>
      <h2 id={headingId}>{title}</h2>
    </div>
    <p className="service-option-description">{body}</p>
    <p className="service-option-best"><strong>Best for:</strong> {bestFor}</p>
    <div className="service-option-action">
      {href ? <a className="service-option-link" href={href}>{cta}<ArrowRight size={16} aria-hidden="true" /></a>
        : <p className="service-option-status">{status}</p>}
    </div>
  </article>;
}

export function ServiceLanding() {
  return <ServiceShell>
    <section className="service-introduction">
      <h1>What Would You Like to Build?</h1>
      <p className="service-lead">Choose a service to explore your project requirements and get a free preliminary estimate of your investment.</p>
      <p className="service-guidance">New to AI? Start by preparing your business or automating one process.</p>
    </section>
    <ul className="service-options" aria-label="Services">
      {services.map(service => <li key={service.id}><ServiceCard service={service} /></li>)}
    </ul>
  </ServiceShell>;
}

export function UnavailableService({ notFound = false }) {
  return <ServiceShell><section className="service-introduction">
    <h1>{notFound ? 'Page not found' : 'Legacy Services'}</h1>
    <p className="service-lead">{notFound ? 'Choose a service estimator to continue.' : 'This estimator is not available yet. You can explore our other service estimators below.'}</p>
    <div className="service-option-action">
      <a className="service-option-link" href={ESTIMATORS_PATH}>View all estimators<ArrowRight size={16} aria-hidden="true" /></a>
    </div>
  </section></ServiceShell>;
}
