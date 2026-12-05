import { discoveryRequirements } from './discovery-copy.mjs';

export function DiscoveryRequirements({ service, compact = false, showHeading = true }) {
  const requirements = service?.requiredFromClient;
  const content = <>
    <p>After payment, we’ll request the following. <strong>A complete video walkthrough is required for paid discovery.</strong> It is not needed to use this free calculator.</p>
    {requirements ? <ul>{requirements.map(item => <li key={item}>{item}</li>)}</ul>
      : <ul>{discoveryRequirements.map(([title, detail]) => <li key={title}><strong>{title}.</strong> {detail}</li>)}</ul>}
    <p>We confirm when we have everything needed. The discovery delivery timeline starts from that point.</p>
  </>;
  return compact ? <details className="estimate-disclosure discovery-requirements"><summary>What we’ll need from you for paid discovery</summary>{content}</details>
    : <section className="discovery-requirements">{showHeading && <h3>What we’ll need from you</h3>}{content}</section>;
}
