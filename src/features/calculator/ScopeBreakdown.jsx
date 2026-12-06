import { Fragment } from 'react';
import { Icon } from '../../components/Icon.jsx';
import { money } from '../../lib/format.js';
const scopeCopy = [
  {id:'foundation',title:'Initial Project Setup',summary:'Establish the working environment required for your automation.',included:'For future automation projects, we assess what can be reused and charge only for additional setup required. Software subscriptions are separate.',items:['Project kickoff and initial Q&A','Client-owned account setup guidance','Account access and permissions','Documentation structure','Project coordination and working procedures']},
  {id:'core',title:'Core Automation Build',summary:'Build the main workflow and its standard app actions.',items:['Process steps and handoffs','Workflow and app configuration','Build documentation']},
  {id:'complexity',title:'Additional Build Complexity',summary:'Covers requirements beyond the core build.',listTitle:'What we assess:',included:'Pricing reflects the work involved, not simply the number of apps used.',items:['Additional actions and integrations','Matching information across applications','Business rules and exceptions','Custom development requirements','Separate companies or business units']},
  {id:'preparation',title:'Documents & Data Preparation',summary:'Prepare the information your automation needs to operate correctly.',included:'The estimate reflects the preparation required without charging separately for overlapping document and data requirements.',items:['Review and validation of existing documents and data','Identification of missing or conflicting information','Organization and preparation of source materials','Confirmation of business rules and responsibilities']},
  {id:'handover',title:'Testing, Safeguards & Handover',summary:'Prepare your automation for use by your team.',included:'Additional costs reflect the complexity of the safeguards and rollout, not simply the number of users or departments.',items:['Testing against agreed requirements','Human review and approval setup','Operational safeguards','Team handover and training requirements']},
];

export function ScopeBreakdown({ answers, result }) {
  const groups = scopeCopy.filter(group => result?.lines?.some(line => line.id === group.id));
  return <section className="scope-breakdown" aria-labelledby="scope-breakdown-title">
    <h3 id="scope-breakdown-title" className="sr-only">Estimated implementation breakdown</h3>
    <table className="estimate-invoice">
      <thead><tr><th scope="col">Implementation category</th><th scope="col">Estimated price (USD)</th></tr></thead>
      <tbody>{groups.map((group, index) => <Fragment key={group.id}>
        <tr className="estimate-invoice__item">
          <th scope="row"><span className="estimate-invoice__number">{index + 1}.</span> {group.title}</th>
          <td>{money(result?.lines?.find(line => line.id === group.id)?.amount, 2)}</td>
        </tr>
        <tr className="estimate-invoice__detail"><td colSpan="2">
          <details>
            <summary aria-label={`What’s included in ${group.title}`}><span>What’s included</span><Icon name="chevron-down" size={16} strokeWidth={2} /></summary>
            <p>{group.summary}</p>
            <p><strong>{group.listTitle || "What’s included:"}</strong></p>
            <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
            {group.included && <p>{group.included}</p>}
          </details>
        </td></tr>
      </Fragment>)}</tbody>
      <tfoot><tr><th scope="row">Estimated Implementation Price</th><td>{money(result?.build, 2)}</td></tr></tfoot>
    </table>

  </section>;
}
