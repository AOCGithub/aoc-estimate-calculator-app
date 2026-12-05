import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';

export function AppsSection({ answers, fields }) {
  return (
    <>
      <h2>Which apps are involved?</h2>
      <p>
        List the apps involved and the work they need to do. We estimate the setup, actions and rules involved, rather than charging a fee per app.
      </p>
      {fields.input('systems', 'Which apps or products are involved?', 'Type to search and select each app. For an unlisted app, type its name and press Enter. Add as many as needed. Enter “None” only if no apps are needed. If you do not know the app names, we will need to review them before completing the estimate.', 'text', { suggestions: estimatorBank.appNames })}
      {simplifiedRules.pricingInputs.filter(field => field.id === 'app_work_level').map(field => <div key={field.id}>{fields.select(field.id, field.question, field.options, 'Choose the closest description of the actual work. Looking up one record requires less work than coordinating calculations and updates across several apps.')}</div>)}
      {fields.select('workspace_context', 'Which workplace tools does your team use?', [
        ['google_workspace', 'Google Workspace'],
        ['microsoft_365', 'Microsoft 365'],
        ['other', 'Another business workspace'],
        ['none', 'No shared business workspace'],
        ['unknown', 'Not sure'],
      ])}
      {fields.select('ai_account_context', 'Which AI service do you use or expect to use?', [
        ['chatgpt_personal', 'ChatGPT personal/free'],
        ['chatgpt_business', 'ChatGPT Business/Enterprise'],
        ['claude_personal', 'Claude personal/free'],
        ['claude_team', 'Claude Team/Enterprise'],
        ['gemini', 'Gemini'],
        ['other', 'Another AI setup'],
        ['none', 'None'],
        ['unknown', 'Not sure'],
      ], 'Do not enter passwords, API keys, or private account details. We check the required access and app capabilities during discovery.')}
      <p className="helper">AOC confirms required actions, permissions, and app capabilities during paid discovery.</p>
    </>
  );
}
