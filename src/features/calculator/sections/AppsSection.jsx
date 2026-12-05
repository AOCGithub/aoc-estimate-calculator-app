import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';

export function AppsSection({ answers, fields }) {
  return (
    <>
      <h2>Your apps and account context.</h2>
      <p>
        List the apps involved and the work they need to do. App count and product names do not set the build fee.
      </p>
      {fields.input('systems', 'Which apps or products are involved?', 'Type to search and select each app. For an unlisted app, type its name and press Enter. Add as many as needed. Enter “None” if no apps are needed, or “Not sure” if this needs review.', 'text', { suggestions: estimatorBank.appNames })}
      {simplifiedRules.pricingInputs.filter(field => field.id === 'app_work_level').map(field => <div key={field.id}>{fields.select(field.id, field.question, field.options, 'Choose the closest description of the actual work. One ERP lookup can be basic; coordinated calculations and updates can require more work.')}</div>)}
      {fields.select('workspace_context', 'Which business workspace/account do you use?', [
        ['google_workspace', 'Google Workspace'],
        ['microsoft_365', 'Microsoft 365'],
        ['other', 'Another business workspace'],
        ['none', 'No shared business workspace'],
        ['unknown', 'Not sure'],
      ])}
      {fields.select('ai_account_context', 'Which AI account setup do you use or expect to use?', [
        ['chatgpt_personal', 'ChatGPT personal/free'],
        ['chatgpt_business', 'ChatGPT Business/Enterprise'],
        ['claude_personal', 'Claude personal/free'],
        ['claude_team', 'Claude Team/Enterprise'],
        ['gemini', 'Gemini'],
        ['other', 'Another AI setup'],
        ['none', 'None'],
        ['unknown', 'Not sure'],
      ], 'Do not enter passwords, API keys, or private account details. Technical connection checks happen during paid discovery.')}
      <p className="helper">AOC confirms required actions, permissions, and connection feasibility during paid discovery.</p>
    </>
  );
}
