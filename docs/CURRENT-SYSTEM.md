# Current system

Status: authoritative
Reviewed: 5 December 2026
Rules version: `agents-automations-2026-12-05-v12`

This is the concise source of truth for the estimator’s current product behavior. Resolve conflicts using [Documentation governance](DOCUMENTATION-GOVERNANCE.md).

## Current journey

1. A visitor enters the five required business details and completes reCAPTCHA.
2. Saving business details/estimates and remembering a profile are independent, optional choices that start unchecked.
3. The visitor describes the work, reviews editable extracted facts and completes the relevant questions.
4. The server validates the selected route and calculates the estimate from the current rules.
5. Every supported category can continue to the shared **AI Commerce Discovery & Implementation Plan** checkout flow when the estimate is complete and the sandbox payment feature is enabled.

Email ownership verification and mandatory AOC approval remain paused. The current entry flow is not proof of verified identity.

## Audit layout

Owner approved 4 December 2026: use the simplified Sites demo's left navigation and full-page audit structure with Always Open Commerce branding. The desktop sidebar uses navy `#020B22` and primary blue `#0C41F8`; the main form occupies the remaining page width. On mobile, the sidebar becomes a compact section picker. The estimate is available below the final review after calculation, with navigation links shown only there. The official full-lockup SVG, Lexend Exa headings and Montserrat body text are hosted with the app.

Execution checkpoint: preserve the existing intake, existing form, pricing, persistence and payment controls. Implement through existing React components and one layout stylesheet, with no new services or database changes. Acceptance: branded logo renders, desktop navigation appears left of a wide form, mobile has no horizontal overflow, existing category/app navigation works, and Production serves the release. Implementation owner: Codex for Steve; expected effort under one hour, no new service cost. Build, domain checks and a DOM component smoke check passed before deployment; production visual verification follows deployment.

## Calculator name and step focus

Owner approved 4 December 2026: the calculator is **Agents and Automations Audit & Estimate**. The title appears at entry, in the browser tab, navigation and audit content through the canonical free-service name. The separate paid Discovery & Implementation Plan keeps its existing product name and terms.

Steps 1–6 show the input form. Step 7 is Your estimate and calculates once on entry for the current answers. It explains the five prices, discovery deliverables, process, payment allocation and applicable terms. Step 8 is Discovery payment, using the existing consent, saved order and sandbox handoff. There is no extra eighth estimate link. Returning to edit preserves answers; a dirty estimate must be recalculated before payment. All six categories share this flow.

## Lean scope review

Owner approved 4 December 2026: remove the searchable optional scope-question bank and detailed responsibility checklist from the free calculator across all six categories. Step 3 retains complexity, people/departments, cadence and action/approval inputs. Detailed source banks and any facts already extracted from a description remain intact for discovery and record compatibility. This presentation change does not add fees or change the pricing engine, numeric rules or the six examples.

## Description continuation

Owner approved 4 December 2026: all six categories use one **Continue** button on the description step. The former manual-skip button is removed. A trimmed description of at least 30 characters is required, including when using the section navigation. Continue organizes the description and opens editable scope answers; unchanged sample descriptions use their prepared answers. If organization is unavailable, the description is preserved and the visitor continues to manual review. Step 7 calculates the estimate without a separate scope-confirmation checkbox. Purchase consent and order acceptance remain separate requirements on Step 8.

## Readability and illustrative examples

Owner approved 4 December 2026: increase sidebar labels to 14px/600 weight, use white or pale-blue text at full opacity on navy, and use darker main-page body text (`#374151`), darker labels (`#111827`) and larger form text. Locked steps remain disabled, distinguished by dashed number outlines instead of faded text.

Each of the six active business areas has a “Use our [category] example” button on the description step. `src/features/calculator/examples.mjs` carries the six descriptions from the Sites demo and matching illustrative answers for process, apps, documents and ROI. Loading an example replaces the current description and answers only after confirmation when work exists. Every input remains editable; loading never confirms scope or calculates automatically. Unmodified example descriptions use the prepared answers without an AI analysis request.

Example mode remains labeled throughout the journey. Its calculations use the existing local pricing engine, do not write customer estimate records and cannot proceed to checkout. Start over clears example mode for a real estimate. Normal estimates retain their existing server calculation and persistence flow. Sample time savings and costs are illustrations, not client facts or guaranteed outcomes.

Execution scope: revise the existing stylesheet and React components; no new service, database, pricing rule or connection. Acceptance checks cover all six example load/organize/edit/calculate/reset flows, sample write exclusion, production asset delivery and stronger text styling. Expected effort under one hour, no new service cost. Production review still requires the existing business-details/reCAPTCHA step.

## Supported business areas

The required-apps field supports searchable multiple selections, removable app tags and custom names. Existing comma-separated saved answers remain compatible. This replaces the single-value browser suggestion list (owner approved 4 December 2026). App count does not determine build pricing; app-specific work is assessed separately.

Active:

- Customer service & returns
- Finance & billing
- Orders, inventory & fulfillment
- Sales & customer relationships
- People & HR
- Back-office administration

Coming soon: one disabled **AI Commerce™** card. This replaces the five separate CRO, Content Machine, SEO/GEO, Email/Lifecycle and Paid Advertising cards. Those historical categories remain inactive and cannot be priced.

## Current commercial behavior

Owner authorized a provisional pricing calibration on 5 December 2026, keeping
existing price ballparks and using the invoice/work-summary build (about 150 rules,
multiple applications, financial sensitivity, 40 hours/month) as an approximately
$15,000 reference. This is an owner-test model, not a validated market tariff.

- Core bands remain $1,500 / $3,500 / $6,000, based on stages and agent decision scope. Rule variation is separate so it does not also elevate the core.
- App-specific work: basic $0 beyond core; standard $1,000; coordinated records/calculations/exceptions $3,000; custom development/multiple entities $5,000. App names and counts do not multiply build price.
- Business-rule count: 0–10 $0; 11–30 $500; 31–100 $1,500; 101+ $2,500. Rule variation has parallel $0/$500/$1,500/$2,500 allowances. Use the greater allowance once, not both. Technical steps are not individual business rules.
- Preparation retains clean $0, existing/partial $1,000, limited $2,000; unknown $1,000, with the existing readiness consistency checks. Preparation-owner answers identify scope; they do not invent a discount.
- Sensitive outputs require $2,000 of safeguards/testing even for draft/review-first work. Unknown impact uses a disclosed $1,000 allowance.
- The base price covers one simple approval, up to four people, one team, basic testing and standard handover; these receive a visible allocation in their own group. Additional approval paths $500, complex approval paths $1,500; 5–15 people add $500 and larger groups $1,500; each additional team adds $500.
- Unknown app effort uses the $3,000 higher-middle allowance; unknown rule count or variation uses $1,500; unknown approval paths use $500. Unknown preparation uses $1,000 unless a known source limitation requires $2,000. Missing is not silently treated as free.
- Flat $500/app and proposed Launch Support charges are removed.
- Display one preliminary estimated project price. No low/high build range. Compatibility low/high fields equal the single total.
- The five client-facing amounts sum to the one-time project total. The base effort weight is allocated 70% core, 5% app/rule validation, 5% source validation and 20% approvals/testing/handover; actual additional work is then added to its owning group. This makes every group priced without increasing the existing total. Discovery is a 15% allocation of this total; the four build-stage allocations are 85% of their gross effort weights. This is presentation allocation, not a second discovery fee. If proceeding within 30 days, discovery is credited once; the remaining payment is 85% of the total. Final quote and credit eligibility remain subject to the agreed terms.
- Hours and internal wages are optional context for discovery and never change build pricing. Automatic 80% freed-time assumptions and derived ROI/payback are retired for current results; those values remain null and do not block discovery purchase. Unknown savings are never invented. Make usage remains a separate planning estimate.

Calibration fixture: complex stages $6,000 + advanced app work $3,000 + 150 rules
$2,500 + partial source preparation $1,000 + financial safeguards $2,000 = $14,500.
Discovery $2,175; remaining build $12,325. The finance example carries this fixture
and explicitly labels assumed team size, workload, preparation readiness and staff
cost as sample inputs. It is not a verified description of the live billing system.
No billing automation is read, changed, run or deployed as part of this work.

The shared engine produces browser, server, saved-snapshot and estimate-PDF values.
Older immutable records retain their original rules and amounts. Context fields
(workspace, AI account, source location, cadence) inform setup, feasibility or usage;
they are not independent fees. No fee is invented for every question.

Execution checkpoint: change existing rules, contract, shared engine, form and result;
no new services/database. Owner: Steve for pricing, Codex for implementation.
Budget: under two hours, no added service cost. Acceptance: all six examples finish,
server/browser parity, threshold and unknown handling, no flat app or support charge,
five lines sum to total, discovery counted once, billing fixture near $15k, Vercel
Ready on the live domain. No real payment, email or billing-system action is in scope.

## Payment and email status

- Stripe is configured as a sandbox/test handoff. Server code rejects live-mode checkout and events.
- A successful sandbox payment creates one rehearsal intake; duplicate events remain idempotent.
- Failed, expired, unpaid, mismatched or duplicate events cannot create a new paid confirmation.
- The Stripe receipt is separate from the AOC next-step email.
- Checkout records affirmative acceptance of the exact C10 reference/version before opening Stripe.
- After verified payment, the email carries separate accepted-C10 and estimate PDF attachments; the Stripe receipt remains a separate link.
- The accepted C10 and saved estimate use immutable purchase data.
- The hosted sandbox stores the rehearsal record in the private `g2_sandbox.audit_intakes` view. The accepted C10 remains on its purchase record.
- The client message goes to the Stripe Checkout email or the configured sandbox redirect; the internal message goes to `support@alwaysopencommerce.com`. The sender comes from the configured sandbox mail provider.
- No external project-system connection or live-order email flow is implemented. Sandbox behavior does not authorize a real paid-order email.

## Deployment

Production: <https://estimate.alwaysopencommerce.com/>
Production branch: `main`
The Vercel project is linked to `AOCGithub/aoc-estimate-calculator-app`; the dashboard observed 4 December shows production updates from `main`. This supersedes the older manual-only deployment note. A release is complete only when Vercel reports **Ready**, the custom domain serves the expected assets and the deployed rules version remains correct. Release commits and deployment details remain traceable in GitHub and Vercel.

## Canonical implementation

- Editable rules: `data/simplified-calculator-rules.json`
- Supporting commercial rules: `data/commercial-rules-20261029.json`
- Compiler: `scripts/build/compile-approved.cjs`
- Generated browser rules: `public/approved-pricing.js`, `public/approved-bank.js`
- Shared intake and calculation runtime: `public/journey-contract.js`, `public/journey-calculation.js`, `public/commercial.js`, `public/journey-engine.js`
- Server calculation entry: `/api/journey/calculate`
- Entry, profile and estimate persistence: `server/access/`, `server/profiles/`, `server/calculator/`, `supabase/migrations/`
- Payment implementation: `server/payments/`, `api/payments/`, `src/features/payments/`

Generated rule files must not be edited as independent sources.

## Expandable scope breakdown

All six categories share five priced groups with visible summaries and collapsed
inclusions. Readiness, rule variation, review behavior, business impact and team
handoffs tailor the wording. Prices come only from the shared engine, never from
scope-description text or an AI-generated dollar amount. Required scope inputs are
visible; the free form does not restore the detailed discovery question bank.

Complexity review T5: the local six-example component walkthrough caught an obsolete
Launch Support card reading the retired configuration on the final step. Existing
live code was untouched. Decision: simplify within the owner-approved removal,
remove the card and rerun the six journeys; no new components or controls. Calculation,
server/API and PDF checks were already passing.

## Standing unknown-estimate policy (owner approved 5 December 2026)

Every unknown priced-tier answer uses its documented middle planning allowance,
choosing the higher middle when two tiers straddle the center. Unknown is never an
implicit zero. Keep higher known scope requirements and disclose assumptions.
This applies to estimate build allowances, not to inventing savings, mandatory
counts, feasibility approval, account access or accepted quote/contract values.
The canonical `unknownPolicy` registry records these choices; each new priced field
must define and test its unknown allowance before publication.

The rule-count field is a dropdown: unknown, up_to_10, 11_30, 31_100, 101_plus.
Unknown/missing count contributes $1,500; combine it with variation using the higher
amount, once. Explicit numeric counts from older records or extracted descriptions
remain compatible and display as ranges. A manual range selection supersedes and
clears old numeric count evidence. Existing snapshots are never rewritten.

Execution checkpoint: use existing form, configuration and engine only; no new
service/storage. Verify all five ranges, unknown defaults, higher-known scope,
legacy counts, manual edits, all six examples, server parity and Vercel deployment.
Owner: Steve; implementation Codex. Expected effort under one hour; no service cost.

## Single-price invoice layout (owner approved 5 December 2026)

Show five numbered line items with right-aligned numeric amounts and an estimated
project total. All summaries, inclusion bullets and process-review descriptions
belong inside each row's collapsed What's included disclosure. No visible Included
price placeholders, large scope cards or low/high project range. Financial price
calculations, discovery credit and unknown-tier policy otherwise remain unchanged.
The source-validation row retains a baseline price even when no additional source
cleanup is required. Testing and handover likewise have a baseline allocation,
rather than being hidden in core. These allocations are not additional charges.

Execution checkpoint: reuse the existing scope component, native disclosures and
stylesheet. No new infrastructure or payment flow. Acceptance: all six examples
show one price, five positive numeric amounts, hidden detail until expanded and
consistent server/snapshot/PDF totals. Preserve the $14,500 billing calibration.
Owner Steve; implementation Codex. Under one hour, no added service cost.

## Final estimate and payment UX (owner approved 5 December 2026)

Step 7 is a padded white page with a 1100px maximum content width, larger dark body
text, five compact invoice rows and matching cents formatting. Include descriptions
only within each item's disclosure. One discovery section explains what the first
payment buys, its deliverables, three implementation stages, and the conditional
credit. It fetches the current offer through the existing payment-status endpoint;
no new meetings, support commitments or commercial terms are invented. The current
credit starts after the approved report is sent and requires accepted quotation and
first implementation payment within 30 days. The remaining amount is illustrative,
not a fixed debt before final quotation. Timing/refund terms come from the offer.

The page includes a branded PDF download, edit controls and collapsed description,
assumptions, running-cost and workload details. JSON download is removed. The PDF is
built from the currently displayed result and offer, does not save records or send
emails, and is disabled for stale/incomplete/invalid estimates. Optional workload
inputs do not block a priced estimate or discovery purchase. Estimated project price,
15% discovery allocation and the $14,500 billing calibration are unchanged.

Step 8 contains discovery purchase review and the existing payment flow. General
estimate review is recorded by calculation; it does not accept a build quotation or
purchase agreement. Save consent and explicit order acceptance remain required
before Stripe. The production payment feature remains sandbox/test mode; this work
does not enable real charges. Examples can preview Step 8 but cannot submit a quote
request or payment. Payment unavailable/loading states are visible, not blank.

Execution checkpoint: revise existing React components, shared rules/runtime and
PDF helper; retain server ownership, consent, immutable orders, access and sandbox
controls. No new service, database, tracker or billing automation. Owner Steve;
implementation Codex. Expected under two hours with no new service cost. Acceptance:
six example flows through Step 7/8; no extra confirmation; exact totals; sample write
exclusion; real-estimate server calculation; purchase consent/order guards; PDF
amounts/terms/page bounds; deployment Ready and exact source/custom domain.
