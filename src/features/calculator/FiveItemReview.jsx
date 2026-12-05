import { useState } from 'react';
import { buildScopeGroups } from './build-scope.mjs';
import { money } from '../../lib/format.js';

// Draft branch: limited to synthetic examples. Customer calculations and saved
// snapshots keep their existing version until monetary rules are approved.
export function FiveItemReview({ state, children }) {
  const [legacyOpen, setLegacyOpen] = useState(false);
  const groups = buildScopeGroups(state.answers);
  const coreAnchor = state.result?.lines?.find(line => /workflow core$/.test(line.label));
  return <section className="estimate-aside" aria-labelledby="five-item-title">
    <div className="estimate-card result-scroll">
      <div className="eyebrow">PRICING STRUCTURE DRAFT · SAMPLE DATA ONLY</div>
      <h2 id="five-item-title">Your build, in five parts.</h2>
      <p>These groups combine relevant scope answers. Individual questions are not individual fees.</p>
      <p role="note"><strong>Amounts are being calibrated.</strong> This draft does not quote a price or enable payment. The old app-count fee is not carried into these groups.</p>
      {groups.map((group, index) => <section className="result-group" key={group.id}>
        <h3>{index + 1}. {group.title}</h3>
        <p>{group.summary}</p>
        <p><strong>{group.id === 'discovery' ? 'Payment and credit' : 'Included and scoped'}:</strong> {group.included}</p>
        {group.id === 'core' && coreAnchor && <p><strong>Draft core anchor:</strong> {money(coreAnchor.amount)}. Existing $1,500 / $3,500 / $6,000 bands are starting references; inclusions still need calibration.</p>}
        <p><strong>Price:</strong> To be calibrated</p>
        <details><summary>What informs this group</summary><dl>
          {group.factors.map(factor => <div key={factor.label}><dt>{factor.label}</dt><dd>{factor.value}</dd></div>)}
        </dl></details>
      </section>)}
      <h3>How the payments work</h3>
      <p>Discovery is paid first. If you proceed within 30 days, that payment is credited against the build. Your remaining build payment is the agreed build total minus the discovery credit. The five groups are not added together with discovery charged a second time.</p>
      <p>Platform subscriptions, AI usage and optional ongoing management are separate from the one-time build.</p>
      <button type="button" className="quiet" aria-expanded={legacyOpen} onClick={() => setLegacyOpen(!legacyOpen)}>{legacyOpen ? 'Hide' : 'Show'} legacy pricing comparison</button>
      <p>The legacy comparison still includes $500 per app and the proposed Launch Support fee. It is retained for reconciliation and is not the proposed five-item price.</p>
    </div>
    {legacyOpen && children}
  </section>;
}
