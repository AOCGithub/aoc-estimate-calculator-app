# Current system

Status: authoritative
Reviewed: 5 December 2026
Rules version: `agents-automations-2026-12-05-v13`

This is the current owning summary. Git history preserves earlier layouts and pricing
presentations. Resolve source conflicts through [Documentation governance](DOCUMENTATION-GOVERNANCE.md).

## Owner approval and implementation boundary

Steve approved the wording/behavior audit and the separate-discovery proposal on
5 December 2026. This supersedes the earlier five-row, discovery-inclusive invoice.
Preserve the working calculator, Vercel/Supabase access and recording controls,
immutable saved orders, separate saving consent/order acceptance and Stripe sandbox.
No database migration, new service, payment activation, client email, Make scenario
or billing automation is authorized by this release.

Execution checkpoint: update the existing shared engine, React views, offer, PDF
helpers and owning documentation. Owner Steve; implementation Codex. Expected effort
under two hours, no new service cost. Acceptance: all six categories, one build price,
four rows summing exactly, separate discovery/conditional credit, mandatory video
explained before purchase, preserved example edits, readiness/consent/order controls,
PDF amounts/requirements/terms, build and exact Production source/custom domain.

## Entry and journey

Visitors enter the five business fields and complete the existing reCAPTCHA.
Profile remembering and estimate recording are independent optional choices, initially
unchecked. Email ownership verification and mandatory AOC approval remain paused;
entry is not proof of verified identity. Privacy and scope boundaries remain intact.

The opening explanation covers three decisions: free estimate, optional paid
Discovery & Implementation Plan, and separately approved implementation. No video
or payment is required to use the free calculator. No explainer video is fabricated;
written instructions are complete and an actual video can be added when supplied.

1. Business area
2. Describe the work
3. Process and scope
4. Apps and software
5. Documents and data
6. Time, costs and value
7. Your estimate
8. Discovery payment

Six areas are active: customer service/returns, finance/billing, orders/inventory/
fulfillment, sales/customer relationships, people/HR, back-office administration.
One AI Commerce™ Coming Soon card replaces the retired marketing choices. Historical
banks remain for records; inactive areas cannot calculate.

The branded navy/blue desktop sidebar becomes a mobile section picker. Steps 1–6
show one form at a time. Description Continue prepares editable answers; if AI is
unavailable, manual review remains possible. Step 7 calculates once for current
answers, uses a padded page, compact invoice rows and collapsed inclusions. There
is no separate scope-confirmation checkbox. Step 8 is a separate discovery purchase;
calculation does not accept a build or purchase agreement.

## Pricing and disclosure

Core anchors remain $1,500/$3,500/$6,000. Actual app-work allowances are $0/$1,000/
$3,000/$5,000, independent of app names/count. Rule quantity and variation use the
higher allowance once: $0/$500/$1,500/$2,500. Preparation is $0/$1,000/$2,000 with
readiness consistency checks. The preparation-owner answer is planning context,
not a price adjustment. Sensitive outputs add $2,000 safeguards even for drafts;
unknown impact uses $1,000. Additional approval paths, larger teams and extra teams
retain existing allowances. Missing priced tiers use disclosed middle assumptions,
retaining higher known requirements. Required counts are not invented.

One preliminary **implementation** price is shown, never a build range. Four build
items sum exactly to that price: Initial Setup & Core Build; Additional Implementation
Complexity; Documents & Data Preparation; Approvals, Testing & Team Handover. Base
core weight is allocated 70%/5%/5%/20%, then owning extra effort is added. There is
no 85% scaling of these rows and no discovery line inside the build invoice.

Discovery is a separate paid service at 15% of the preliminary implementation
estimate. `discoveryIncluded=false`, `discoverySeparate=true`. `remainingBuild` is
an illustrative balance after eligible credit, not an unconditional debt.
`combinedBeforeCredit=build+audit`; `eligibleCombinedTotal=build`. If eligibility is
not met, discovery remains separate. Final implementation price may change.

Calibration: $6,000 core + $3,000 app work + $2,500 rules + $1,000 preparation +
$2,000 safeguards = **$14,500 implementation estimate**. Four rows: $4,200/$5,800/
$1,300/$3,200. Separate discovery **$2,175**; estimated build balance after eligible
credit **$12,325**; combined eligible cost **$14,500**. The finance sample is an
illustrative pricing fixture, not an audit of live billing automation. Billing
scenarios are never read, changed or run by this work.

## Discovery deliverables and client requirements

The purchased service provides a feasibility assessment, findings and risks,
proposed workflow/diagram, written implementation plan with responsibilities and
dependencies, and a separate quotation when feasible and sufficiently defined.
No build, configuration, activation or ongoing service is included.

A **complete video walkthrough is required after purchase**. Loom is preferred;
another recording tool is acceptable. Show every step, app, file, decision, approval
and exception. Provide relevant instructions, business rules, sample/redacted files
and data, requested limited access and follow-up answers. Do not record secrets or
confidential records. These requirements appear at entry, in Step 7, before order
acceptance, and in new order/estimate PDFs. Delivery target remains five business
days after AOC confirms all required information, unless another timeline is agreed.

For an eligible credit, the client must accept the separate implementation quotation
**and make its first required payment within 30 calendar days after AOC sends the
completed, approved Discovery & Implementation Plan**. The quote states credit and
expiry. No obligation to implement. Discovery is paid, not advertised as free.
Existing full-refund condition for inability to confirm/deliver a workable approach
within the purchased scope is retained.

Offer version: `2026-12-05-discovery-v4`; agreement `2026-12-05-discovery-purchase-v4`;
new C10 order version `C10-2026-12-05-v3`. Saved older service/order terms remain
immutable and are displayed from the saved snapshot. New requirements are not
retroactively attached to old orders. Every checkout accepts its exact order.

## Form and example behavior

Neutral select placeholders are distinct from a single explicit unknown choice.
Required counts use whole-number examples. App names must be known for a complete
estimate; unknown app effort uses an allowance. Source conflicts/restrictions are
always available to flag; known blockers prevent purchase. Readiness checks match
between Step 7 buttons, navigation, hook and server. No safeguards are bypassed.

Six samples have individually disclosed scope/rule/impact assumptions. Example mode
uses local calculation only, sends no estimate/order writes and cannot pay. Example
answer badges identify their source. **Use this as my starting point** preserves
edited descriptions/answers, clears sample provenance/result, and requires ordinary
server recalculation and purchase review. Nonpricing numeric sample context is
normalized to the contract's text representation without changing its value.

The leave-page warning protects unfinished work from accidental departure; authorized checkout navigation is exempt after the saved-order handoff succeeds. It is
not autosave, draft restoration or a new storage mechanism. Optional company facts
and separately saved estimates retain existing controls.

## Value, running costs and PDFs

Time/hourly cost are optional discovery context and never affect build pricing.
No fixed automation percentage, predicted savings, automatic ROI or payback is
invented. Entered potential eliminated costs are identified as client inputs.
Make budget is separate, illustrative and not a tariff. Scheduled checks follow
cadence: monthly 1, weekly 4, daily 30, hourly 720; event-triggered 0 polling checks.
Unknown cadence uses disclosed 30/month. Actual architecture/usage still needs review.

Step 7 provides description/answer summary, assumptions and separate running costs.
Branded estimate PDFs preserve current amounts, requirements and terms; no JSON
export. Paid-order PDFs preserve immutable original amounts/terms. New C10 PDFs
attach current requirements; old C10 PDFs keep their old template behavior.

## Owning files and release controls

Editable pricing: `data/simplified-calculator-rules.json`. Compile through
`scripts/build/compile-approved.cjs`; generated `public/approved-pricing.js` and
`public/approved-bank.js` are not independent masters. Runtime: `public/journey-engine.js`;
API validation: `public/journey-calculation.js`; client requirements/process/credit:
`shared/discovery-content.mjs`; offer: `server/payments/audit-service.mjs`.

Publish tested main through the existing Git-triggered Vercel deployment; verify
Ready and exact source/custom domain. Do not claim real payment activation or live
visual completion from local DOM/PDF checks. Record verification in
[Production test results](PRODUCTION-TEST-RESULTS.md).
