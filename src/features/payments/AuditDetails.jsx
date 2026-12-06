import { DiscoveryRequirements } from '../calculator/DiscoveryRequirements.jsx';

export function AuditDetails({ service }) {
  if (!service) return null;
  return <div className="g2-purchase__service">
    <h3>What your Discovery &amp; Implementation Plan includes</h3>
    <ul>{service.included.map(item => <li key={item}>{item}</li>)}</ul>
    <p className="helper">{service.excluded}</p>
    {service.requiredFromClient && <DiscoveryRequirements service={service} />}
    <div className="discovery-payments"><h3>Implementation credit: the 30-day conditions</h3><p>{service.credit}</p></div>
    {service.nonProceeding && <section><h3>If you don’t proceed</h3><p>{service.nonProceeding}</p></section>}
    {service.humanReview && <p>{service.humanReview}</p>}
    {service.feasibilityGuidance && <p>{service.feasibilityGuidance}</p>}
    <details>
      <summary>Delivery and refund terms</summary>
      <dl className="g2-purchase__terms">
        <div><dt>Delivery target</dt><dd>{service.delivery}</dd></div>

        <div><dt>Refund</dt><dd>{service.refund}</dd></div>
      </dl>
    </details>
  </div>;
}
