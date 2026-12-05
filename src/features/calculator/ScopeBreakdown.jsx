import { buildScopeGroups, scopeInclusions } from './build-scope.mjs';

export function ScopeBreakdown({ answers }) {
  const groups = buildScopeGroups(answers);
  const inclusions = scopeInclusions(answers);
  return <section className="scope-breakdown" aria-labelledby="scope-breakdown-title">
    <h3 id="scope-breakdown-title">What your build covers</h3>
    <p>Five areas of work, informed by your answers. Expand each area to see what is reviewed and included in the agreed scope.</p>
    {groups.map((group, index) => <div className="result-group" key={group.id}>
      <h4>{index + 1}. {group.title}</h4>
      <p>{group.summary}</p>
      <details>
        <summary>View what’s included</summary>
        <ul>{inclusions[group.id].map(item => <li key={item}>{item}</li>)}</ul>
        <p>{group.included}</p>
      </details>
    </div>)}
    <p>These are scope groups, not five additional charges. Final inclusions and the fixed price are confirmed in the Discovery &amp; Implementation Plan.</p>
  </section>;
}
