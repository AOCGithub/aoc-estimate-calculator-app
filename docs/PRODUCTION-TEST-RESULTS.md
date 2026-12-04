# Production test results

Status: operational release record
Latest release: 4 December 2026

Detailed historical test diaries were removed from the active tree to prevent obsolete behavior from being mistaken for current requirements. Git history retains earlier evidence.

## Current presentation release

Owner approved 4 December 2026: Agents and Automations Audit & Estimate; one AI Commerce™ Coming Soon card; estimate and paid-service sections restricted to final review after calculation. Rules version: `agents-automations-2026-12-04-v8`. Numeric pricing and the six active areas are unchanged. Build and domain checks passed before deployment; a DOM component smoke check covers the six examples, hidden early results and preserved results when returning to earlier steps. Vercel readiness and the public entry are checked at release. Full in-browser form review requires the existing reCAPTCHA entry step.

## Previous production baseline (27 November 2026)

- Application release: `1c4e125` — `Align client C10 with Template V6`
- Deployed repository revision: `dde9e53` — documentation-only follow-up on the same application build
- Branch: `main`
- Vercel deployment: Ready
- Production URL: <https://estimate.alwaysopencommerce.com/>
- Rules version: `simplified-2026-11-25-v7-paid-advertising-coming-soon`

Verified on the public deployment:

- Application deployment `dpl_FLhoLQxS1V1unu7ei3QELarvfmtH` completed Ready and passed the release checks below.
- Current deployment `dpl_Fdixj6bvESQcYHD4y8krAToY51KL` completed Ready and is aliased to the production URL; it redeployed the same application code with the documentation-only follow-up.
- Homepage and public access-status endpoint returned HTTP 200. An unauthenticated payment-status request returned HTTP 401 as expected.
- The public rules asset reports `simplified-2026-11-25-v7-paid-advertising-coming-soon`, six active categories, five Coming Soon categories, Paid Advertising as Coming Soon and a 15% discovery rate.
- C10 preserves the Template V6 client wording and five-page structure, fills the accepted order and payment placeholders, and excludes the blank page, AOC-only notes, working-draft wording, extra acceptance wording and additional appendix pages.
- C10 order version `C10-2026-11-27-v2`, service terms version `2026-11-27-template-v6-v3` and purchase agreement version `2026-11-27-template-v6-purchase-v3` identify newly accepted orders using this release.
- Production build, Stripe/payment integration, Microsoft email routing, purchase PDF, C10 PDF and checkout browser tests passed before deployment. All five client PDF pages were rendered and inspected for layout.
- Production smoke checks were read-only; no payment or email was initiated.

## Release checks

Passed locally before deployment:

- Production client build.
- Stripe backend: 27 payment/idempotency/failure/replay checks.
- Payment email routing and PDF generation tests.
- Stripe browser handoff in an approved browser run.
- The complete affected G2 suite, including headless Chrome, passed for the release candidate.

## Payment boundary

The deployed checkout remains Stripe test mode and rejects live-mode payment events. This release used read-only production checks and did not create another sandbox payment or send an email. A sandbox success must never be represented as a real order.

For the next release, replace this section with the newest concise result; do not append another full historical diary.
