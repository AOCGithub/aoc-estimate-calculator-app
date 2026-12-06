import { Fragment } from 'react';
import { Icon } from '../../components/Icon.jsx';
import { money } from '../../lib/format.js';
import { buildScopeGroups, scopeInclusions } from './build-scope.mjs';

export function ScopeBreakdown({ answers, result }) {
  const groups = buildScopeGroups(answers).filter(group => result?.lines?.some(line => line.id === group.id));
  const inclusions = scopeInclusions(answers);
  return <section className="scope-breakdown" aria-labelledby="scope-breakdown-title">
    <h3 id="scope-breakdown-title" className="sr-only">Estimated implementation breakdown</h3>
    <table className="estimate-invoice">
      <thead><tr><th scope="col">Item</th><th scope="col">Estimated price (USD)</th></tr></thead>
      <tbody>{groups.map((group, index) => <Fragment key={group.id}>
        <tr className="estimate-invoice__item">
          <th scope="row"><span className="estimate-invoice__number">{index + 1}.</span> {group.title}</th>
          <td>{money(result?.lines?.find(line => line.id === group.id)?.amount, 2)}</td>
        </tr>
        <tr className="estimate-invoice__detail"><td colSpan="2">
          <details>
            <summary aria-label={`What’s included in ${group.title}`}><span>What’s included</span><Icon name="chevron-down" size={16} strokeWidth={2} /></summary>
            <p>{group.summary}</p>
            <ul>{inclusions[group.id].map(item => <li key={item}>{item}</li>)}</ul>
            <p>{group.included}</p>
          </details>
        </td></tr>
      </Fragment>)}</tbody>
      <tfoot><tr><th scope="row">Estimated implementation price</th><td>{money(result?.build, 2)}</td></tr></tfoot>
    </table>

  </section>;
}
