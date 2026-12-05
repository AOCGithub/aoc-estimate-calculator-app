import { Icon } from '../../../components/Icon.jsx';
import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';
import { DiscoveryRequirements } from '../DiscoveryRequirements.jsx';

const areaIcons = { area0: 'finance', area1: 'operations', area2: 'support', area3: 'people', area4: 'people', area5: 'content' };

export function BusinessAreaSection({ selectedArea, onChoose }) {
  const activeAreas = simplifiedRules.activeAreaIds.map(id => estimatorBank.areas.find(area => area.id === id)).filter(Boolean);
  return <>
    <h2>Find Out the ROI</h2>
    <p>Get a realistic idea of what it could cost to automate your business process and whether the potential return justifies exploring it further. No payment or video recording is required to get started.</p>
    <ol className="journey-explainer">
      <li><strong>1. Free audit and estimate</strong><p>Describe your business process and review the suggested answers to receive a preliminary implementation estimate.</p></li>
      <li><strong>2. Discovery &amp; Implementation Plan</strong><p>If the estimate makes sense, paid discovery allows us to evaluate your process in detail. You’ll receive a proposed workflow, written implementation plan and fully scoped fixed-price implementation quote.</p></li>
      <li><strong>3. Decide whether to build</strong><p>With a clear understanding of the proposed solution, scope and cost, you decide whether to move forward. There is no obligation to proceed. If you move forward within 30 days, your discovery fee is credited toward implementation.</p></li>
    </ol>
    <DiscoveryRequirements compact />
    <div className="audit-progress" aria-label="Step 1 of 8">
      <div><span>Step 1 of 8</span><span>One process at a time</span></div>
      <progress value="1" max="8">Step 1 of 8</progress>
    </div>
    <div className="section-kicker">SECTION 1 OF 8 · AGENTS AND AUTOMATIONS</div>
    <h3>What would you like to automate? {!selectedArea && <span className="required-indicator">Required</span>}</h3>
    <div className="areas">{activeAreas.map(area => <button key={area.id} type="button" className={`area ${area.id === selectedArea ? 'selected' : ''}`} aria-pressed={area.id === selectedArea} onClick={() => onChoose(area.id)}>
      <span className="icon" aria-hidden="true"><Icon name={areaIcons[area.id]} /></span><span>{area.label}</span><Icon name="chevron" className="area-arrow" />
    </button>)}{simplifiedRules.comingSoonAreas.map(area => <button key={area.id} type="button" className="area area--coming-soon" disabled><span className="icon" aria-hidden="true"><Icon name="clock" /></span><span>{area.label}<small>Not available for first builds</small></span></button>)}</div>
    <p className="helper">Start with one process. Broader work can be scoped in phases.</p>
  </>;
}
