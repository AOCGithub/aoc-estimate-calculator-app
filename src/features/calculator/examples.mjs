// Illustrative examples carried from the owner-approved Sites demo, 4 December 2026.
// These are sample inputs, not customer facts, approved quotes or guaranteed savings.
const sharedAnswers = {
  system_access_review: 'unknown', // Illustrative answer, not an assessment of these app names.
  people_count: 2, department_count: 1, steps_band: 2, variation_band: 2,
  app_work_level: 'standard', approval_depth: 'simple', consequential: 'no', rule_count_band: '11_30',
  solution: 'workflow', action_mode: 'draft', workspace_context: 'google_workspace',
  documentation_readiness: 'Partial documentation', data_information_location: 'Several places',
  data_preparation_level: 'partial', data_preparation_owner: 'Shared',
};

export const categoryExamples = {
  area0: {
    label: 'finance & billing',
    description: `Illustrative calibration based on AOC's invoice and work-summary process. We want to collect tracked work from Hubstaff Time, apply the billing rules maintained in Google Sheets, prepare client work summaries and create invoice drafts in Wave.

The process has about 150 business rules covering client-specific rates, discounts, budgets, exceptions and checks. It coordinates related records and calculations across these applications. An incorrect invoice or summary could affect client billing, so a person must review every draft. The system must not send invoices, collect payments or issue refunds automatically.

For this sample, assume two people in one billing team, around 80 invoices per month, and instructions that exist but need review and organizing. Source material is in Google Drive and Google Sheets. The team will help confirm and prepare it. We use Google Workspace and personal ChatGPT accounts. Current work takes around 40 combined staff hours per month. The $30 internal hourly cost is sample planning context, not a build-price driver.

We want to start with the full invoice and work-summary workflow, including its client-specific rules and financial checks. The team size, invoice volume, source readiness and hourly cost are illustrative calibration assumptions, not an audited account of AOC's live billing automation.`,
    answers: { ...sharedAnswers, steps_band: 3, variation_band: 4, rule_count: 150, rule_count_band: '101_plus', app_work_level: 'advanced', consequential: 'yes', systems: 'Hubstaff Time, Google Sheets, Wave', ai_account_context: 'chatgpt_personal', cadence: 'monthly', team_time: 40, blended_hourly_cost: 30, invoice_volume: 80, customer_type: 'Businesses (B2B)', invoice_cadence: 'Monthly', amount_basis: 'Time/usage', billing_adjustments: 'Discounts, Budget caps/overages', pre_send_review: 'Person approves every invoice' },
  },
  area1: {
    label: 'orders, inventory & fulfillment',
    description: `We run a Shopify store handling about 600 orders per month and 250 product variants, shipping to customers from one warehouse. Two people in one operations team check orders against available stock, flag low stock, prepare picking, packing and shipping information in ShipStation, and flag orders with missing addresses or unavailable items.

Google Sheets is our main source of stock information. We want a daily check that prepares a clear list of orders ready for fulfillment, low-stock alerts and exceptions for staff to review. Staff must approve recommendations before any order, stock quantity or shipment is changed. No automatic purchases, stock adjustments or shipment bookings are included.

This takes 50 combined staff hours per month at an average internal cost of $25 per hour. Our current instructions and examples are in Google Docs, but need review and organizing; the data also needs checking. Files are stored in Google Drive. We use Google Workspace and Gemini. Our team can explain and confirm the process. We want to start with this one workflow.`,
    answers: { ...sharedAnswers, app_work_level: 'advanced', consequential: 'yes', systems: 'Shopify, ShipStation, Google Sheets', ai_account_context: 'gemini', cadence: 'daily', team_time: 50, blended_hourly_cost: 25, order_volume: 600, catalog_size: 250, order_locations: 'One warehouse', inventory_source: 'Spreadsheet', stock_exceptions: 'Flag for review' },
  },
  area2: {
    label: 'customer service & returns',
    description: `We run a Shopify store and use Help Scout for customer service. Our two support staff handle about 500 inquiries a month, including order-status questions, damaged items, exchanges and returns.

Currently, someone reads each message, finds the order in Shopify, checks the delivery status and our returns policy, then writes a reply. For returns, they record the request in Google Sheets and ask a manager to approve refunds or exceptions. This takes about 60 combined staff hours a month at an average cost of $25 per hour.

We want to automate gathering the order information, categorizing requests, drafting replies and updating the returns sheet. Staff should review replies before sending them, and a manager must approve refunds. The automation should not issue refunds or change orders automatically.

Our returns policy is in Google Docs, but some exceptions are only known by the team. We use Google Workspace and have individual free ChatGPT accounts, but no business AI account. We would like to start with this one process and understand the build cost, ongoing costs and potential time savings.`,
    answers: { ...sharedAnswers, consequential: 'yes', approval_depth: 'multiple', systems: 'Shopify, Help Scout, Google Sheets', ai_account_context: 'chatgpt_personal', cadence: 'daily', team_time: 60, blended_hourly_cost: 25, reply_volume: 500, service_channels: 'Email/help desk', inquiry_types: 'Order status, Returns/refunds', answer_sources: 'Returns policy in Google Docs', reply_action: 'Staff review before sending' },
  },
  area3: {
    label: 'sales & customer relationships',
    description: `We handle about 120 sales inquiries per month from new wholesale business customers and existing customers. Inquiries arrive through our Shopify website forms and Gmail. Two people in one sales team manually capture and organize leads, check the company, region and product needs, route each inquiry to the existing account owner, and prepare contact and deal updates in HubSpot.

We also want to draft individual email follow-ups when an inquiry has had no reply for three business days. Use the original inquiry and previous messages for context. HubSpot is our main customer record; possible duplicate contacts should be flagged for review. Staff must approve every message and record change before it is sent or saved. No automatic sending, record merging or price changes are included.

This takes 35 combined staff hours per month at an average internal cost of $30 per hour. Current instructions and examples are in Google Docs, but need review and organizing. Files are stored in Google Drive. We use Google Workspace and personal free Claude accounts. Our team can explain and confirm the process. We want to start with this one workflow.`,
    answers: { ...sharedAnswers, consequential: 'yes', systems: 'Shopify, Gmail, HubSpot', ai_account_context: 'claude_personal', cadence: 'daily', team_time: 35, blended_hourly_cost: 30, inquiry_volume: 120, lead_sources: 'Shopify website forms and Gmail', duplicate_handling: 'Flag for review', lead_routing: 'Existing account owner', record_source_of_truth: 'HubSpot', followup_triggers: 'No reply for three business days' },
  },
  area4: {
    label: 'people & HR',
    description: `We coordinate about 8 employee onboardings per month for office and warehouse staff. Two people in one HR team use BambooHR for employee records, Google Workspace for Gmail, Docs, Sheets and Drive, and Slack for internal communication. Onboarding starts after a hire is already approved. We have two role-based checklists for office and warehouse employees.

We want to collect and check whether required onboarding documents have been received, prepare each onboarding checklist, draft reminders for missing documents or overdue training, and track policy acknowledgments. HR reviews each draft and confirms completion before messages are sent or employee records are changed. Access requests should go to the manager and IT for approval. No automatic sending, access changes, payroll processing or hiring decisions are included.

This takes 30 combined staff hours per month at an average internal cost of $25 per hour. Current onboarding instructions, checklist examples and approved policies are in Google Docs and Drive, but need review and organizing. BambooHR is the main employee record. We use personal free Claude accounts. Our team can explain and confirm the process. We want to start with this onboarding workflow.`,
    answers: { ...sharedAnswers, consequential: 'yes', approval_depth: 'multiple', systems: 'BambooHR, Google Workspace, Slack', ai_account_context: 'claude_personal', cadence: 'daily', team_time: 30, blended_hourly_cost: 25, hr_028: 8, hr_001: 'Employee onboarding', hr_002: 'Office and warehouse staff', hr_003: 'Two role-based checklists', hr_004: 'An approved hire', hr_005: 'Checklist, documents and policy acknowledgments reviewed by HR' },
  },
  area5: {
    label: 'back-office administration',
    description: `We handle about 120 internal admin requests per month through one standard Google Form and a shared Gmail inbox. Two people in one operations team follow the same steps each time: check that the request and attached PDF documents are complete, record the request type, reference and deadline in Google Sheets, and organize the files in Google Drive using an existing folder and naming structure.

We want to prepare an approval request for the same operations manager and draft a Slack reminder if a document is still missing after two business days. Missing or unclear information should be flagged for staff rather than guessed. The finished result is an organized request record, supporting files and an approval task ready for review. Staff must approve every message, task and record change before it is sent or saved. No automatic sending, deleting files, payments or changes to access are included.

This takes 20 combined staff hours per month at an average internal cost of $25 per hour. Current instructions and examples are in Google Docs, but need review and organizing. We use Google Workspace, Slack and Gemini. Our team can explain and confirm the process. We want to start with this one standard workflow.`,
    answers: { ...sharedAnswers, variation_band: 1, rule_count_band: 'up_to_10', systems: 'Google Forms, Gmail, Google Sheets, Google Drive, Slack', ai_account_context: 'gemini', cadence: 'daily', team_time: 20, blended_hourly_cost: 25, admin_013: 120, admin_001: 'Internal admin requests and document checks', admin_002: 'Google Form or shared Gmail inbox', admin_003: 'Organized request record, supporting files and approval task', admin_004: 'Same steps each time', admin_006: 'Google Forms and Gmail', admin_011: 'Flag for staff review' },
  },
};

for (const [area, example] of Object.entries(categoryExamples)) {
  const rules = area === 'area0' ? 'about 150 rules' : area === 'area5' ? 'up to 10 rules' : '11–30 rules';
  const impact = example.answers.consequential === 'yes' ? 'Mistakes could affect orders, financial or sensitive records even when people review the drafts, so the example includes additional safeguards.' : 'This example assumes no financial, order or sensitive-record impact.';
  const approvals = example.answers.approval_depth === 'multiple' ? 'Different people review routine work and exceptions.' : 'One straightforward review path is assumed.';
  example.description += `\n\nIllustrative estimate assumptions: ${rules}; ${approvals} ${impact} These are sample assumptions for testing, not an assessment of your business.`;
}
