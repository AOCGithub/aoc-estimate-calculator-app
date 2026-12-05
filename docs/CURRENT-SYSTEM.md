# Current system

Status: authoritative
Reviewed: 4 December 2026
Rules version: `agents-automations-2026-12-04-v8`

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

Execution checkpoint: preserve the existing intake, seven-step form, pricing, persistence and payment controls. Implement through existing React components and one layout stylesheet, with no new services or database changes. Acceptance: branded logo renders, desktop navigation appears left of a wide form, mobile has no horizontal overflow, existing category/app navigation works, and Production serves the release. Implementation owner: Codex for Steve; expected effort under one hour, no new service cost. Build, domain checks and a DOM component smoke check passed before deployment; production visual verification follows deployment.

## Calculator name and step focus

Owner approved 4 December 2026: the calculator is **Agents and Automations Audit & Estimate**. The title appears at entry, in the browser tab, navigation and audit content through the canonical free-service name. The separate paid Discovery & Implementation Plan keeps its existing product name and terms.

Steps 1–6 show only the current form section. The estimate card appears on Step 7 after calculation, and the paid-service handoff appears only there after a current calculation. Returning to an earlier step hides both sections; it preserves answers and results. Successful calculation scrolls to the estimate. The six active categories and their examples are unchanged.

## Lean scope review

Owner approved 4 December 2026: remove the searchable optional scope-question bank and detailed responsibility checklist from the free calculator across all six categories. Step 3 retains complexity, people/departments, cadence and action/approval inputs. Detailed source banks and any facts already extracted from a description remain intact for discovery and record compatibility. This presentation change does not add fees or change the pricing engine, numeric rules or the six examples.

## Description continuation

Owner approved 4 December 2026: all six categories use one **Continue** button on the description step. The former manual-skip button is removed. A trimmed description of at least 30 characters is required, including when using the section navigation. Continue organizes the description and opens editable scope answers; unchanged sample descriptions use their prepared answers. If organization is unavailable, the description is preserved and the visitor continues to manual review. Calculation still requires the existing scope confirmation.

## Readability and illustrative examples

Owner approved 4 December 2026: increase sidebar labels to 14px/600 weight, use white or pale-blue text at full opacity on navy, and use darker main-page body text (`#374151`), darker labels (`#111827`) and larger form text. Locked steps remain disabled, distinguished by dashed number outlines instead of faded text.

Each of the six active business areas has a “Use our [category] example” button on the description step. `src/features/calculator/examples.mjs` carries the six descriptions from the Sites demo and matching illustrative answers for process, apps, documents and ROI. Loading an example replaces the current description and answers only after confirmation when work exists. Every input remains editable; loading never confirms scope or calculates automatically. Unmodified example descriptions use the prepared answers without an AI analysis request.

Example mode remains labeled throughout the journey. Its calculations use the existing local pricing engine, do not write customer estimate records and cannot proceed to checkout. Start over clears example mode for a real estimate. Normal estimates retain their existing server calculation and persistence flow. Sample time savings and costs are illustrations, not client facts or guaranteed outcomes.

Execution scope: revise the existing stylesheet and React components; no new service, database, pricing rule or connection. Acceptance checks cover all six example load/organize/edit/calculate/reset flows, sample write exclusion, production asset delivery and stronger text styling. Expected effort under one hour, no new service cost. Production review still requires the existing business-details/reCAPTCHA step.

## Supported business areas

The required-apps field supports searchable multiple selections, removable app tags and custom names. Existing comma-separated saved answers remain compatible. This replaces the single-value browser suggestion list (owner approved 4 December 2026). Connection pricing and validation rules are unchanged.

Active:

- Customer service & returns
- Finance & billing
- Orders, inventory & fulfillment
- Sales & customer relationships
- People & HR
- Back-office administration

Coming soon: one disabled **AI Commerce™** card. This replaces the five separate CRO, Content Machine, SEO/GEO, Email/Lifecycle and Paid Advertising cards. Those historical categories remain inactive and cannot be priced.

## Current commercial behavior

- Core bands: Simple `$1,500`, Moderate `$3,500`, Complex `$6,000`.
- Data preparation: Clean `$0`; existing/partial `$1,000`; limited/unknown `$2,000`.
- Additional connected apps: `$500` each; no apps are included by default.
- Review workflow: `$500`; control requirement: `$1,500`.
- Rollout and department amounts use the current versioned rules.
- Estimate range: 80%–125%, rounded to `$100`.
- The paid discovery fee is 15% of the complete one-time project estimate.
- Launch Support is a proposed `$500` mockup item, not an approved fee or finalized service.
- Future operating costs are excluded from ROI unless explicitly supplied by the client.
- Make credit and budget figures are planning estimates, not Make tariffs; external AI-provider charges are separate.

The application must leave unknown or unapproved prices unavailable. It must not revive older monthly-build packages, fixed audit examples or superseded advertising logic.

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

## Five-item pricing draft (5 December 2026)

Steve approved the five presentation groups: Discovery & Implementation Plan;
Initial Setup & Core Build; Additional Implementation Complexity; Documents &
Data Preparation; Approvals, Testing & Team Handover. These combine scope answers
rather than turning every answer into a fee. Discovery is paid first and credited
once against an eligible build within 30 days. Basic testing, simple review and
standard handover belong in the core allowance.

The draft branch shows this structure for the six synthetic examples only.
Steve approved using the existing $1,500 / $3,500 / $6,000 core bands as draft anchors. Each example shows its current core anchor as a reference; final grouped amounts remain unavailable pending calibration. The legacy comparison is labeled
and collapsed; it still contains the $500/app rule and proposed Launch Support.
Customer calculations, saved snapshots, checkout and production rules are unchanged.
This is not a replacement pricing release. Do not merge as finalized pricing.

Next implementation decision: approve core inclusions and effort allowances for
actual app-specific actions, rules, mapping, custom work, preparation and additional
safeguards. App name/count alone must not determine price. The six existing example
answer sets do not describe enough effort to invent these allowances automatically.
Once calibrated, implement a versioned shared engine result for browser/server,
snapshots and PDF, remove the flat app and proposed support charges, then verify
all six categories before production rollout. No new database or service is needed.

Acceptance for this draft: all five groups render for six examples, missing effort
is not zero-priced, app count does not generate a proposed amount, and discovery
credit payment arithmetic counts the fee once. Baseline remains commit
`e8c173b12728b3337ee566852f39e91f5d1c951b` in Git history.
