import { estimatorBank, simplifiedRules } from '../../../lib/domain.js';

export function AppsSection({ answers, fields, screeningError }) {
  return (
    <>
      <h2>Which apps are involved?</h2>
      <p>
        List the apps involved and the work they need to do. We estimate the setup, actions and rules involved, rather than charging a fee per app.
      </p>
      {fields.input('systems', 'Which apps or products are involved?', 'Type to search and select each app. For an unlisted app, type its name and press Enter. Add as many as needed. Enter “None” only if no apps are needed. If you do not know the app names, we will need to review them before completing the estimate.', 'text', { suggestions: estimatorBank.appNames })}
      {simplifiedRules.pricingInputs.filter(field => field.id === 'app_work_level').map(field => <div key={field.id}>{fields.select(field.id, field.question, field.options, 'Choose the closest description of the actual work. Looking up one record requires less work than coordinating calculations and updates across several apps.')}</div>)}
      <section className="system-access-screening" aria-labelledby="system-access-title">
        <h3 id="system-access-title">Check for possible system restrictions</h3>
        {screeningError && <p className="helper error" role="alert">{screeningError}</p>}
        {fields.select('system_access_review', 'Does this process rely on older software, a desktop-only program, or a system with restricted access?', [
          ['no', 'No'], ['yes', 'Yes'], ['unknown', 'Not sure'],
        ], 'Older or restricted software does not automatically prevent automation. This helps us flag anything that needs checking before discovery.')}
        {answers.system_access_review === 'yes' && <>
          {fields.input('system_review_name', 'Which system needs checking?', 'Enter the product name and version, if known.', 'text', {placeholder:'For example, ABC ERP v8',maxLength:200})}
          {fields.input('system_review_actions', 'What must the automation do inside that system?', 'Describe the specific actions. Do not enter passwords, credentials or private customer records.', 'text', {placeholder:'For example, retrieve orders and create draft invoices',maxLength:1000})}
        </>}
      </section>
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
