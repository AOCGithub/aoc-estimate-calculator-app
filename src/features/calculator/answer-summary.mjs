// Human-readable scope summary. This is separate from priced invoice items.
const fields = [
  ['system_access_review','Older, desktop-only or restricted system?',{yes:'Yes',no:'No'}],
  ['system_review_name','System requiring verification'],['system_review_actions','Actions requiring verification'],
  ['people_count','People involved'],['department_count','Teams involved'],
  ['steps_band','Process stages',{1:'One straightforward sequence',2:'Several stages or handoffs',3:'Connected stages across apps',4:'Many stages and handoffs'}],
  ['decision_band','AI decision scope',{1:'Classify information or prepare drafts',2:'Several defined decisions',3:'Decisions using several sources',4:'Coordinate several steps across apps'}],
  ['variation_band','Rule variation',{1:'Same rules throughout',2:'A few standard groups',3:'Many customer-specific rules',4:'Several related conditions'}],
  ['rule_count_band','Approximate business rules',{up_to_10:'Up to 10','11_30':'11–30','31_100':'31–100','101_plus':'101 or more'}],
  ['app_work_level','Work across apps',{basic:'Simple lookup or update',standard:'Several standard actions',advanced:'Related records, calculations and exceptions',custom:'Custom development or multiple business entities'}],
  ['approval_depth','Approval paths',{simple:'One straightforward review',multiple:'Different reviewers by situation',complex:'Several stages or role-based limits'}],
  ['action_mode','Action approach',{draft:'Prepare drafts for review',approved:'Act after human approval',automatic:'Routine actions within agreed limits'}],
  ['consequential','Could errors affect money, orders or sensitive records?',{yes:'Yes',no:'No'}],
  ['cadence','Run frequency',{monthly:'Monthly',weekly:'Weekly',daily:'Daily',hourly:'Hourly',realtime:'As events happen'}],
  ['systems','Apps involved'],['workspace_context','Workplace tools',{google_workspace:'Google Workspace',microsoft_365:'Microsoft 365',other:'Other',none:'None'}],
  ['ai_account_context','AI service',{chatgpt_personal:'ChatGPT personal/free',chatgpt_business:'ChatGPT Business/Enterprise',claude_personal:'Claude personal/free',claude_team:'Claude Team/Enterprise',gemini:'Gemini',other:'Other',none:'None'}],
  ['documentation_readiness','Available instructions'],['data_preparation_level','Preparation needed',{clean:'Ready to use',existing:'Review and organizing',partial:'Some gaps remain',limited:'Mostly held by staff'}],
  ['data_information_location','Information location'],['data_preparation_owner','Who prepares missing information'],
  ['data_material_conflict','Conflicting information'],['data_material_restriction','Missing or restricted information'],
  ['data_material_volume','Files to prepare'],['data_material_format','Scans or handwritten information'],
  ['team_time','Current team hours per month'],['blended_hourly_cost','Internal hourly cost (USD)'],
  ['provider_replaced_portion','Provider cost removed',{none:'None',all:'All',part:'Part',unknown:'Not sure yet'}],['provider_removed_amount','Monthly provider cost removed (USD)'],
  ['software_replaced_portion','Software cost removed',{none:'None',all:'All',part:'Part',unknown:'Not sure yet'}],['software_removed_amount','Monthly software cost removed (USD)'],
  ['replacement_provider_cost','Current provider cost per month (USD)'],['software_replaced_cost','Current replaceable software cost per month (USD)'],
];
export function summarizeAnswers(answers={}) {
  const rows = fields.filter(([id])=>answers[id] != null && answers[id] !== '').map(([id,label,choices])=>{
    const value = answers[id];
    return [label, value === 'unknown' ? 'Not sure yet' : choices?.[value] || (Array.isArray(value) ? value.join(', ') : String(value))];
  });
  if(!answers.rule_count_band && answers.rule_count != null) rows.push(['Approximate business rules',String(answers.rule_count)]);
  return rows;
}
