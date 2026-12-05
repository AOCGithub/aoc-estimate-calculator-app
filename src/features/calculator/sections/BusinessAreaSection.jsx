import { Icon } from '../../../components/Icon.jsx';
import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';
import { DiscoveryRequirements } from '../DiscoveryRequirements.jsx';

const areaIcons = { area0: 'finance', area1: 'operations', area2: 'support', area3: 'people', area4: 'people', area5: 'content' };

export function BusinessAreaSection({ selectedArea, onChoose }) {
  const activeAreas = simplifiedRules.activeAreaIds.map(id => estimatorBank.areas.find(area => area.id === id)).filter(Boolean);
  return <>
    <h2>Understand the cost before committing to a build.</h2>
    <p>Start with a free estimate for one business process. Describe the work and review the suggested answers. No recording or commitment to implementation is required to get an estimate.</p>
    <ol className="journey-explainer">
      <li><strong>1. Free audit and estimate</strong><p>Describe your process to get a preliminary implementation price. Discovery confirms the actual scope and feasibility.</p></li>
      <li><strong>2. Discovery &amp; Implementation Plan</strong><p>If you choose to purchase discovery, send a complete video walkthrough and the information we request. Receive a feasibility assessment, proposed workflow and written implementation plan, plus a fixed-price implementation quotation when the project is feasible and the scope is defined.</p></li>
      <li><strong>3. Decide whether to build</strong><p>You decide whether to proceed with the proposed build. There is no obligation to continue. If you proceed and meet the 30-day conditions, your discovery fee is credited toward implementation.</p></li>
    </ol>
    <DiscoveryRequirements compact />
    <h3>What would you like to improve? {!selectedArea && <span className="required-indicator">Required</span>}</h3>
    <div className="areas">{activeAreas.map(area => <button key={area.id} type="button" className={`area ${area.id === selectedArea ? 'selected' : ''}`} aria-pressed={area.id === selectedArea} onClick={() => onChoose(area.id)}>
      <span className="icon" aria-hidden="true"><Icon name={areaIcons[area.id]} /></span><span>{area.label}</span><Icon name="chevron" className="area-arrow" />
    </button>)}{simplifiedRules.comingSoonAreas.map(area => <button key={area.id} type="button" className="area area--coming-soon" disabled><span className="icon" aria-hidden="true"><Icon name="clock" /></span><span>{area.label}<small>Not available for first builds</small></span></button>)}</div>
    <p className="helper">Start with one process. Broader work can be scoped in phases.</p>
  </>;
}
