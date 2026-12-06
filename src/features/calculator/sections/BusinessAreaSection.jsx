import { Icon } from '../../../components/Icon.jsx';
import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';

const areaIcons = { area0: 'receipt', area1: 'boxes', area2: 'support', area3: 'handshake', area4: 'people', area5: 'briefcase' };

export function BusinessAreaSection({ selectedArea, onChoose }) {
  const activeAreas = simplifiedRules.activeAreaIds.map(id => estimatorBank.areas.find(area => area.id === id)).filter(Boolean);
  return <>
    <h3>Which business area does this process belong to? {!selectedArea && <span className="required-indicator" aria-label="Required">*</span>}</h3>
    <div className="areas">{activeAreas.map(area => <button key={area.id} type="button" className={`area ${area.id === selectedArea ? 'selected' : ''}`} aria-pressed={area.id === selectedArea} onClick={() => onChoose(area.id)}>
      <span className="icon" aria-hidden="true"><Icon name={areaIcons[area.id]} /></span><span>{area.label}</span>{area.id === selectedArea && <Icon name="check" className="area-arrow" strokeWidth={2.5} />}
    </button>)}{simplifiedRules.comingSoonAreas.map(area => <button key={area.id} type="button" className="area area--coming-soon" disabled><span className="icon" aria-hidden="true"><Icon name="sparkles" /></span><span>{area.label}<small>Not available for first builds</small></span><Icon name="lock" className="area-lock" /></button>)}</div>
    <p className="helper area-helper"><Icon name="info" /> Choose one area to get started.</p>
  </>;
}
