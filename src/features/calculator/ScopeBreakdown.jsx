import { Icon } from '../../components/Icon.jsx';
import { money as formatMoney } from '../../lib/format.js';
const money = value => formatMoney(value, Number.isInteger(value) ? 0 : 2);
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
    <div className="estimate-invoice estimate-breakdown-list">
      <div className="estimate-breakdown-head"><span>Implementation item</span><span>Amount (USD)</span></div>
      {groups.map((group, index) => <details className="estimate-invoice__item" key={group.id}>
        <summary aria-label={`What’s included in ${group.title}`}><span><Icon name="chevron-down" size={16} />{group.title}</span><strong>{money(result?.lines?.find(line => line.id === group.id)?.amount)}</strong></summary>
        <div className="estimate-breakdown-detail">
          <p>{group.summary}</p>
          <p><strong>{group.listTitle || "What’s included:"}</strong></p>
          <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
          {group.included && <p>{group.included}</p>}
        </div>
      </details>)}
      <div className="estimate-breakdown-total"><strong>Estimated Implementation Price</strong><strong>{money(result?.build)}</strong></div>
    </div>

  </section>;
}
