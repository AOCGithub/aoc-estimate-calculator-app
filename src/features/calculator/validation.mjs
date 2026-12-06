// Shared by field rendering and navigation so required markers and step guards agree.
export function requiredFields(state) {
  const ids = new Set(['team_time', 'blended_hourly_cost', 'people_count', 'department_count', 'systems', 'workspace_context',
    'ai_account_context', 'system_access_review', 'documentation_readiness',
    'data_information_location', 'data_preparation_level', 'data_preparation_owner']);
  if (state.answers.system_access_review === 'yes') {
    ids.add('system_review_name'); ids.add('system_review_actions');
  }
  if (state.answers.action_mode === 'automatic') ids.add('consequential');
  return ids;
}
const steps = {
  3: ['team_time', 'blended_hourly_cost'],
  4: ['people_count', 'department_count', 'consequential'],
  5: ['systems', 'system_access_review', 'system_review_name', 'system_review_actions', 'workspace_context', 'ai_account_context'],
  6: ['documentation_readiness', 'data_information_location', 'data_preparation_level', 'data_preparation_owner'],
};
const labels = {
  team_time: 'Enter monthly team hours greater than zero.', blended_hourly_cost: 'Enter an hourly cost greater than zero.',
  people_count: 'Enter the number of people involved.', department_count: 'Enter the number of teams or departments.',
  consequential: 'Choose whether an incorrect result could affect money, orders or sensitive records.',
  systems: 'Add the apps involved in this process.', system_access_review: 'Answer the system access question.',
  system_review_name: 'Enter the name of the system that needs checking.',
  system_review_actions: 'Describe what the automation must do inside that system.',
  workspace_context: 'Choose your workplace tools.', ai_account_context: 'Choose your AI service.',
  documentation_readiness: 'Choose what instructions or examples are available.',
  data_information_location: 'Choose where this information is kept.',
  data_preparation_level: 'Choose how ready this information is to use.',
  data_preparation_owner: 'Choose who will prepare missing information.',
};
const answered = value => Array.isArray(value) ? value.some(item => String(item).trim())
  : value !== null && value !== undefined && String(value).trim() !== '';
export function firstStepIssue(state, targetStep = 7) {
  if (targetStep > 1 && !state.area) return {step: 1, id: '', message: 'Choose a business area to continue.'};
  if (targetStep > 2 && state.description.trim().length < 30)
    return {step: 2, id: '', message: 'Please describe your process in at least 30 characters before continuing.'};
  const required = requiredFields(state);
  for (const [step, ids] of Object.entries(steps)) {
    if (Number(step) >= targetStep) continue;
    for (const id of ids) {
      if (!required.has(id)) continue;
      const value = state.answers[id];
      const invalidCount = ['people_count','department_count'].includes(id)
        && (!Number.isInteger(Number(value)) || Number(value) < 1);
      const invalidRoi = ['team_time', 'blended_hourly_cost'].includes(id) && (!Number.isFinite(Number(value)) || Number(value) <= 0);
      if (!answered(value) || invalidRoi || invalidCount || (id === 'system_access_review' && !['yes','no','unknown'].includes(value)))
        return {step: Number(step), id, message: labels[id]};
    }
  }
  return null;
}
