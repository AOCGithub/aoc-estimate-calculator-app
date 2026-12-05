import { money } from '../../lib/format.js';
import { buildScopeGroups, scopeInclusions } from './build-scope.mjs';

export function ScopeBreakdown({ answers, result }) {
  const groups = buildScopeGroups(answers);
  const inclusions = scopeInclusions(answers);
  return <section className="scope-breakdown" aria-labelledby="scope-breakdown-title">
    <h3 id="scope-breakdown-title">What your build covers</h3>
    <p>Your one-time project estimate in five areas, informed by your answers. Expand each area to see what is reviewed and included in the agreed scope.</p>
    {groups.map((group, index) => <div className="result-group" key={group.id}>
      <h4>{index + 1}. {group.title} <strong>{result?.lines?.find(line => line.id === group.id)?.amount === 0 ? 'Included' : money(result?.lines?.find(line => line.id === group.id)?.amount)}</strong></h4>
      <p>{group.summary}</p>
      <details>
        <summary>View what’s included</summary>
        <ul>{inclusions[group.id].map(item => <li key={item}>{item}</li>)}</ul>
        <p>{group.included}</p>
      </details>
    </div>)}
    <p>The five amounts add up to the project total. Discovery is 15% of that total, paid first and credited against the build if you proceed within 30 days. The other four amounts allocate the remaining 85% to implementation. Final scope and fixed price are confirmed during discovery.</p>
  </section>;
}
