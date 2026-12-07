import { Icon } from '../../components/Icon.jsx';
import { discoveryRequirements, discoveryGuidance, discoveryDelivery } from './discovery-copy.mjs';

export function DiscoveryRequirements({ service, compact = false, showHeading = true }) {
  const requirements = service?.requiredFromClient;
  const content = <>
    {compact ? <p>{discoveryGuidance}</p> : <p>After payment, we’ll request the following. <strong>A complete video walkthrough is required for paid discovery.</strong> It is not needed to use this free calculator.</p>}
    {requirements ? <ul>{requirements.map(item => <li key={item}>{item}</li>)}</ul>
      : <ul>{discoveryRequirements.map(([title, detail]) => <li key={title}><strong>{compact && title === 'A complete video walkthrough' ? 'Video walkthrough' : title}{compact ? ':' : '.'}</strong> {detail}</li>)}</ul>}
    {!compact && <details className="discovery-file-context"><summary>Existing files, if relevant</summary><p>If existing records or files need preparing, tell us approximately how many and whether any are scans or handwritten.</p></details>}
    {compact ? <p><strong>Discovery Delivery:</strong> {discoveryDelivery}</p> : <p>We confirm when we have everything needed. The discovery delivery timeline starts from that point.</p>}
  </>;
  return compact ? <details className="estimate-disclosure discovery-requirements"><summary><span>What We Need for Paid Discovery</span><Icon name="chevron-down" size={20} /></summary>{content}</details>
    : <section className="discovery-requirements">{showHeading && <h3>What we’ll need from you</h3>}{content}</section>;
}
