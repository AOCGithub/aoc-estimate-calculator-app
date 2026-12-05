# Pricing and form maintenance

Status: operational
Reviewed: 5 December 2026

Use [documentation governance](DOCUMENTATION-GOVERNANCE.md) for every change. The latest approved source wins; old snapshots and tests are regression evidence only.

## Current baseline

- Authoritative summary: [Current system](CURRENT-SYSTEM.md)
- Editable rules: `data/simplified-calculator-rules.json`
- Implemented version: `agents-automations-2026-12-05-v17`
- Latest workbook: <https://docs.google.com/spreadsheets/d/1vUDbKYWQPTaVIvJEYGzY5pVDCt0n369Ywel0tPk9M7s/edit>
- Latest change document: <https://docs.google.com/document/d/1ZR-7dAayjtmejgo6GQrtJeI3FSj3kGjNeq_7zIuEPMA/edit>

Workbook snapshots and legacy modules do not define current category availability or current simplified pricing. `commercial-rules-20261029.json` remains a compiler input only for the commercial settings named in [Reference data](../data/README.md); `commercial-rules-20261021.json` is not used by the current build.

## Apply an approved change

1. Record the exact new wording/value, owner approval, source version/date and affected subjects.
2. State what it supersedes. A narrow update must not silently replace unrelated current rules.
3. Update `data/simplified-calculator-rules.json` for active pricing/category changes. Update `data/commercial-rules-20261029.json` only for an approved change to one of its still-consumed commercial settings. Update the relevant React question or section for form-only changes.
4. Preserve stable field IDs unless a reviewed migration covers stored answers and tests.
5. Regenerate compiled rule assets:

   ```sh
   node scripts/build/compile-approved.cjs
   ```

6. Update `CURRENT-SYSTEM.md` and only the affected operational guide. Replace conflicting text instead of appending another dated account.
7. Update fixtures and tests to the same version.

Do not edit `public/approved-pricing.js` or `public/approved-bank.js` as independent sources. Do not invent missing fees. Proposed items must remain clearly proposed and excluded from approved totals unless the source explicitly approves them.

## Verify

At minimum:

```sh
npm run test:domain
npm run test:local-pricing
npm run test:vercel
npm run build
```

Run `npm run test:ui` for form/layout changes and `npm run test:g2` for payment/email changes. Run the full `npm test` before a broad release when the environment supports Chrome.

Check these behaviors manually:

- Only the six active business categories calculate; one AI Commerce™ Coming Soon card is disabled.
- Selected process steps are valid for the chosen active area.
- Required inputs, cleared answers and manual corrections behave correctly.
- The server and browser report the same rules version.
- Discovery is a separate service at 15% of the build estimate; five build lines sum to the implementation total. Eligible credit reduces the later build payment, without raising the combined price.
- Unknown or proposed amounts are not presented as approved.
- All supported categories expose the same discovery/payment path when configured.

## Publish

Push the tested commit to `main` for the existing Git-triggered Vercel Production deployment, wait for **Ready**, then check the public rules version and one representative active-category journey. Record the single release result in [Production test results](PRODUCTION-TEST-RESULTS.md).

## V9 field-to-price mapping

| Input | Effect |
| --- | --- |
| stages / AI decision band | Core anchor |
| app_work_level | Actual app-work allowance, never app count |
| rule_count_band / legacy rule_count / variation_band | Greater of count or variation allowance, counted once |
| documentation_readiness / data_preparation_level | One preparation allowance with consistency check |
| consequential | Sensitive-output safeguards, including drafts |
| approval_depth | Additional approval paths beyond one simple review |
| people_count / department_count | Additional rollout/handoffs beyond base inclusions |
| apps / workspace / AI account / source location / preparation owner | Scope, access, readiness and feasibility context; no individual charge |
| monthly workload / cadence | Usage planning |
| team hours / wage / confirmed eliminated costs | Discovery context only; no automated savings or payback |

`pricingInputs` in canonical rules defines the new choices used by the contract
and form. AI can propose a supported effort category with evidence; manual answers
stay editable. Missing effort gets the documented middle-tier allowance in unknownPolicy, never a hidden zero. For an even number of tiers choose the higher middle. Higher known requirements still apply. Every new priced input must define and test its unknown mapping.
`pricingFactors` preserves gross effort weights in saved results; `lines` contains
five implementation-only amounts for the final page and estimate PDF.
Historical saved records must never be recalculated under a newer rule version.

## Final-step release checks

- Sidebar: 7 Your estimate, 8 Discovery payment, with one matching mobile list.
- Step 7 computes once per entry/current answer set; failed calculations preserve
  inputs and offer a manual retry. Editing invalidates payment readiness.
- No separate estimate confirmation checkbox. Calculate is not purchase acceptance.
- Keep required saving consent, immutable server quotation and order acceptance
  before Stripe. Preserve sandbox status; no real-charge activation in a UX release.
- Explain the complete video walkthrough requirement before purchase; delivery begins only after complete inputs.
- Credit requires both quotation acceptance and first implementation payment within 30 calendar days after the approved plan is sent.
- No hard-coded automated-work percentage, ROI or payback in new results/PDFs.
- Workload fields are optional and independent of price/payment readiness.
- Estimate PDF uses current result/offer; purchase PDFs keep immutable old records.
- Browser/mobile visual tests remain necessary separately from local DOM checks.

## Accordion and offer release

For the 5 December approved final copy, verify two open Step-7 sections (estimate
preview and project breakdown) and ten collapsed sections. Native details must be
independently toggleable, keyboard accessible and readable on mobile. Preserve the
full copy in PDF/purchase review. New feasibility-refund/no-proceed terms are offer
v5, agreement v5 and C10 v4; old offer v4/C10 v3 snapshots remain unchanged. Numeric
pricing remains unchanged; rules v14 adds required manual technical screening.

## Technical screening release checks

Verify No / Yes / Not sure manually, including navigation through both Continue and
the sidebar. Only Yes reveals required system/actions inputs and the Step-7 advisory;
changing away from Yes clears details and removes the notice. The optional $300 fee
must not appear in build lines or discovery totals. It is a request-first separate
investigation, routed through the public support email draft, not a checkout.
The question is excluded from AI-extracted facts; Not sure is not silently No.

## Initial foundation fee, rules v15

Steve approved adding $1,500 to every new implementation estimate, across all six
categories. The canonical `initialFoundationFee` drives the shared engine, never
an editable client answer. Five rows now include foundation and Core Process Build
separately; existing workflow allocations remain unchanged. General account/access,
Q&A, emails, coordination, source structure and working arrangements belong to the
foundation; workflow development, source preparation and actual project testing
retain their respective allocations. Discovery remains separate at 15%, increasing
$225 with this release. Billing fixture: $16,000 implementation / $2,400 discovery /
$13,600 balance after eligible credit. Existing stored orders are never recalculated.
Returning-client discounts and recognition are deferred; no automatic repeat-build
reduction or login-dependent fee is implemented. Check all six invoice/PDF outputs,
line sums, fixed foundation, variable remaining lines, client/server parity, and
immutable purchase safeguards before deployment.

## Revised variable allowances, rules v16

Owner instruction: Steve requested more specific, naturally summed prices across
all six categories while keeping current ballparks. These provisional commercial
adjustments are not claimed as measured effort. No random/appearance-based final
offset is allowed. Foundation $1,500, optional technical investigation $300, zero
allowances, rule middle $1,500, discovery 15% and credit conditions are unchanged.

| Allowance | Previous | Current |
| --- | --- | --- |
| Core simple / moderate / complex | 1,500 / 3,500 / 6,000 | 1,575 / 3,475 / 6,025 |
| App basic / standard / advanced / custom | 0 / 1,000 / 3,000 / 5,000 | 0 / 1,025 / 3,025 / 4,975 |
| Rules or variation tiers | 0 / 500 / 1,500 / 2,500 | 0 / 525 / 1,500 / 2,525 |
| Preparation ready / review / limited | 0 / 1,000 / 2,000 | 0 / 975 / 2,025 |
| Sensitive controls / unknown | 2,000 / 1,000 | 2,025 / 1,025 |
| Additional approvals simple / multiple / complex | 0 / 500 / 1,500 | 0 / 525 / 1,475 |
| Medium / large rollout | 500 / 1,500 | 525 / 1,475 |
| Extra department | 500 | 475 |

Unknown answers use the matching revised middle allowance, retaining higher known
requirements. Assumption text derives the applicable amounts from rules. Review
and partial preparation share one allowance. Rule variation/count use the greater
once. Existing base-row weights remain; fractional row allocations and exact 15%
discovery cents are displayed and charged consistently. Do not round discovery to
an arbitrary five or ten. Finance fixture is now 16,075 / 2,411.25 / 13,663.75.

All six v15-to-v16 sample changes are at most 0.5%. GitHub remains the active rules
and engine source; Vercel runs the app/API; Supabase persists client/answer/estimate/
purchase records. This release does not migrate pricing to Supabase or recalculate
historical snapshots. Usage budgets and legacy/inactive pricing models are excluded.

## Step 1 edited copy and delivery terms

Steve approved edited block 58214 on 5 December. New offers use discovery v6,
agreement v6 and C10 v5 for the 10-business-day delivery promise and AOC guidance
videos/instructions. Previous v5 offers continue to create C10 v4 and retain
original agreement/delivery from the saved snapshot. Credit/refund rules, numeric
pricing and ROI calculation behavior are unchanged. Step 1 reflects edited copy;
ROI factors replaces the navigation label. No Step-1 About disclosure/sidebar
explanation. Existing privacy/session notices and other-step notices remain.
