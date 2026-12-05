import { DiscoveryRequirements } from './DiscoveryRequirements.jsx';

// Retained website copy, separate from the eight-step calculator journey.
export function ContentOnlySection() {
  return <section className="content-only-page" aria-label="Content Only">
    <p className="eyebrow">Content Only</p>
    <p className="helper">Saved copy for the planned WordPress page. This is not a calculator step.</p>
    <div className="workspace-heading"><div>
      <div className="eyebrow">AI Agents &amp; Automations</div>
      <h1>Start With One High-Value Workflow</h1>
      <p>Choose a process that matters to your business and would deliver measurable value if your team no longer had to perform it manually. We recommend starting with an opportunity that offers a clear return on investment before moving on to more complex AI solutions.</p>
    </div></div>
    <section className="panel">
    <h2>Find Out the ROI</h2>
    <p>Get a realistic idea of what it could cost to automate your business process and whether the potential return justifies exploring it further. No payment or video recording is required to get started.</p>
    <ol className="journey-explainer">
      <li><strong>1. Free audit and estimate</strong><p>Describe your business process and review the suggested answers to receive a preliminary implementation estimate.</p></li>
      <li><strong>2. Discovery &amp; Implementation Plan</strong><p>If the estimate makes sense, paid discovery allows us to evaluate your process in detail. You’ll receive a proposed workflow, written implementation plan and fully scoped fixed-price implementation quote.</p></li>
      <li><strong>3. Decide whether to build</strong><p>With a clear understanding of the proposed solution, scope and cost, you decide whether to move forward. There is no obligation to proceed. If you move forward within 30 days, your discovery fee is credited toward implementation.</p></li>
    </ol>
    <DiscoveryRequirements compact />
    </section>
  </section>;
}
