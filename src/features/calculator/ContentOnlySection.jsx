import { Icon } from '../../components/Icon.jsx';
import { discoveryRequirements } from './discovery-copy.mjs';

// Approved Lovable website copy. Earlier wording remains in Git history.
export function ContentOnlySection({ onBack }) {
  return <section className="content-only-page" aria-label="Content Only">
    <header>
      <p className="content-only-label">Saved website copy · Not a calculator step</p>
      <p className="content-only-service">AI Agents &amp; Automations</p>
      <h1>Start With One High-Value Workflow</h1>
    </header>
    <section className="panel">
      <p>The best first automation is a process your team repeats often, with measurable value and a clear return on investment. Choose one workflow, prove it works, then expand.</p>
      <h2>Find Out the ROI</h2>
      <ol className="journey-explainer">
        {[
          ['Free audit & estimate', 'Answer a few questions and get a preliminary estimate.'],
          ['Discovery plan', 'We check feasibility and write a plan with a fixed-price quotation.'],
          ['Decide whether to build', 'No obligation. Proceed only if the plan makes sense.'],
        ].map(([title,detail],index)=><li key={title}>
          <span className="journey-explainer__number">{index+1}</span>
          <p className="journey-explainer__title">{title}</p><p>{detail}</p>
        </li>)}
      </ol>
      <details className="estimate-disclosure discovery-requirements">
        <summary><span>What paid discovery needs from you</span><Icon name="chevron-down" size={20} /></summary>
        <div className="content-discovery-body">
          <ul>{discoveryRequirements.map(([title,detail])=><li key={title}><strong>{title}:</strong> {detail}</li>)}</ul>
          <p>Explainer video placeholder: to be added when the real video is supplied.</p>
        </div>
      </details>
    </section>
    <div className="actions"><button type="button" onClick={onBack}><Icon name="arrow-left" size={16} /> Back to estimator</button></div>
  </section>;
}
