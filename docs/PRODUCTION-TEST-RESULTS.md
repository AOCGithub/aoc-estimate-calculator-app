# Production test results

Release: separate Content Only view and simplified Business area
Owner approval: Steve Berke, 5 December 2026
Rules/offer/agreement and all numeric amounts unchanged

- Production build, domain suite, Worker and PDF checks pass.
- Rendered checks verify retained workflow/ROI/process/discovery/delivery copy in
  ContentOnlySection, removed marketing copy from BusinessAreaSection, six active
  category buttons plus the disabled AI Commerce card.
- Navigation retains eight numbered steps. An unnumbered Content Only view follows
  Discovery payment; mobile picker has eight step options and a separate content
  option. Correct active page/step labels and existing disabled-step guards pass.
- Content Only toggles display locally, without changing calculator state, step
  count, answers, price, profile preferences, purchase snapshot or payment readiness.
- Step 1 displays Step 1 of 8 before the Business area heading/category page.
- Copy is preserved in Git; no WordPress page or video was published. No new service,
  migration, database write, payment, email, Make or billing automation change.
- No real browser/mobile visual walkthrough was run. Publish through existing
  main/Vercel and verify the public code/deployment; Steve reviews the live layout.

## Lovable visual design, 6 December 2026

Owner-approved reference: Lovable project ae1e5bdf-3b9c-491b-b135-12eabc874f45,
visual commit c21cb8faa5233e58d3d63e9043177b775157ad92. Ported presentation
into the existing React/Vercel application; no prototype financial logic copied.
Rollback source: c3a734787afcb614958a413b0a63b8baee3c4440.

- Full-height navy sidebar, 64px header, centered 768px workspace, category icons,
  rounded cards, branded typography, form controls and estimate accordions.
- Native mobile steps dialog reuses eligibility guards and supports Escape,
  body scroll locking and focus restoration. Header actions remain available
  within the dialog on small screens. Content Only remains after eight steps.
- Production/Worker builds pass. Domain suite, Worker and Vercel API tests,
  27 mocked Stripe handoff checks, purchase PDF and estimate-record tests pass.
- Real cloud-browser preview review at approximately 1360px: all six example
  journeys render five invoice rows with unchanged implementation totals:
  finance 16075, orders 11525, customer service 10050, sales 9525, people 10050,
  administration 6975 USD. Finance discovery remains 2411.25 USD.
- Reviewed forms on steps 2–6, estimate preview/breakdown open defaults, app
  multi-selection, conditional restriction fields and $300 notice, clearing
  the notice with No, preserved Content Only return and example-only payment
  preview that cannot submit a purchase. Desktop document has no horizontal
  overflow. Corrected nested estimate padding and scope-counter spacing.
- Browser preview is Vercel-authenticated. A temporary 390px iframe harness
  was rejected by existing framing restrictions and removed before release.
  No framing/authentication protections were relaxed. The cloud browser has
  no viewport resize API, and the executor lacks a working Chromium binary.
  Thus phone/tablet visuals and the mobile dialog require device review;
  source/layout review is not represented as a mobile browser test.
- No real payment, email, Supabase write, pricing/schema change, or Make/billing
  automation change. Stripe test configuration retained.

## Visible radio answers and wider content, 6 December 2026

Steve approved replacing dropdown questions with visible radio cards and widening
the shared workspace. Native fieldsets/legends and same-name radios retain the
existing answer keys, values, prefills and change handler. Empty-valued optional
Not sure choices retain their selection; required unanswered groups do not silently
choose an answer. Updated regression checks cover both cases.

- Shared workspace maximum changed from 768 to 1120px across every step and
  Content Only. At the reviewed desktop viewport it expanded to 916px, with
  zero horizontal overflow. Cards use two/three columns and one on phones.
- Production/Worker build and domain suite pass, including six sample totals,
  PDFs, discovery terms and technical-screening tests. The screening render test
  now verifies three required radios instead of a select.
- Preview browser: Step 3 displays all seven groups without dropdowns. Clicking
  cards and ArrowRight changes only one selection in the group. Restoring finance
  inputs produces 16075 implementation / 2411.25 discovery USD.
- Step 4 has four visible groups; selecting Yes reveals required system details
  and blocks Continue while missing. No clears the fields. Step 5 has four
  groups and retains all four example selections. Both have no form dropdowns
  or horizontal overflow. Wider estimate preview reviewed visually.
- No pricing/backend/account/payment/data-schema changes. Device viewport
  testing retains the previously documented browser-control limitation.

Final radio-card preview verification: blank-valued Not sure remains visibly
selected after clicking; restoring the prior stage restores the finance baseline.
All six browser examples retain the prior implementation/discovery totals and five
invoice rows. All eight numbered steps measured 916px wide with a scrollbar or
931px without one at this viewport, with no horizontal overflow.

## Lovable fidelity and wording items 1–8, 6 December 2026

Reference: Lovable c21cb8faa5233e58d3d63e9043177b775157ad92. The 1120px
workspace is retained as the approved exception. Exact OKLCH tokens, Google Fonts
weights (Montserrat 400/500/600/700 and Lexend Exa 500/600/700), and Lucide 0.575.0
replace approximate colors, incomplete weight files and manually drawn icons.
Reference radius variables resolve to 24px for rounded-2xl and 20px for rounded-xl;
these actual values supersede the earlier comparison's incorrect 16px card claim.

- Native form controls and real engine/API/record/payment/PDF behavior remain.
- Six distinct short prompts; step-specific introductions; one example notice;
  no repeated Example answer labels or answered counters; short app instruction
  with no None guidance; simplified scope/readiness/value labels; unchanged values.
- Accessible help buttons support click, Enter/Space, Escape and outside dismissal.
  Fixed bubbles are clamped to the viewport. A readiness explanation was checked
  without selecting its radio. Required fields stay visible and required.
- Visible uncertainty notice explains allowances and potential final scope/price
  differences. Extra-file questions move to the paid-discovery requirements;
  essential information conflict/restriction fields remain in the free form.
- Invoice retains five items, live amounts and expandable inclusions. Hero uses
  48px desktop amount and a separate discovery card. Accordion summaries stack
  beneath 18px display titles. Original disclosure/selection icons are used.
- Browser style checks: sidebar Montserrat 16px/500; amount Lexend Exa 48px/600;
  category alignment left; unavailable card uses the reference light background.
  Rule-help popup opened by mouse/keyboard, closed with Escape/outside click,
  and measured entirely within the desktop viewport. No horizontal overflow.
- Build/Worker, domain and new six-category client-copy tests pass. Worker/Vercel
  APIs, 27 mocked Stripe checks, purchase PDFs and immutable estimate records pass.
- Shared offer/agreement text, pricing engine and numeric rules remain unchanged.
  Audit item 9 payment/profile wording is outside this approved wording batch.
  No real payment, email, database write or Make/billing automation change.
- Phone/tablet device visuals remain subject to the previously documented browser
  limitation. Rollback source: 3ef40766de5f5ea9ee7f5f4ceca6817ea9ba328a.

Final desktop journey check: all six revised prompts loaded their editable samples
and returned unchanged totals (finance 16075, orders 11525, customer service 10050,
sales 9525, people 10050, administration 6975 USD), each with five invoice items.
All eight steps retained the wider workspace with no horizontal overflow.
Example payment remained a non-purchasable preview. Step changes now focus the
main region and reset scroll consistently, including description-to-scope.
Help bubbles reposition during scrolling so automatic keyboard focus scrolling
does not dismiss a newly opened explanation.

## Required fields at each step, 2026-12-06

Required-field rendering and forward navigation now share one required-field list.
Continue, sidebar jumps and calculation check preceding steps and return to the first
missing answer with an alert and field focus. Back remains available. Explicit Not
sure choices remain valid; optional ROI inputs remain optional. Positive whole-number
people/team counts and conditional system details are checked before advancing.
Regression tests cover every required field in all six categories and sidebar skips.
Domain suite and production build passed; six sample prices remain unchanged.
Removed Optional from the paid-discovery preview and entry wording. The navy estimate
explanation now uses weight 600 and the brighter foreground color.
Rollback: 80cefe7072554fd428ee37f3161b66f4cc793f63.

## Approved compact ROI section, 2026-12-06

Ported Lovable reference 22ae732c2d43d74bc5375e199f2506c5bc79eeb2 to the real estimator:
navy accordion immediately after Estimate Preview, open by default, three compact
metrics and expandable math. Removed the duplicate lower workload section. Uses
real hours, hourly rate and build amount, never the prototype's mock totals.
An explicit illustrative 80% manual-time reduction is separate from the pricing
engine and verified forecast fields. Payback is before ongoing costs, from go-live,
assuming the existing eligible discovery credit is applied once. Required fields
and existing commercial/refund terms are unchanged. Missing/invalid time/rate
shows an Add time and costs action, without fabricated metrics.

Domain, six-category render, required-field regression, illustration arithmetic
and production build checks passed. Finance sample implementation remains 16075
and discovery 2411.25 USD. No payment, email, database/schema or Make changes.
Rollback: df201c4fa5caacb9b348fec19003730c745c2c70.

## Expanded contrast and PDF alignment, 2026-12-06

See ESTIMATOR-UX-PDF-AUDIT-2026-12-06.md for findings, scope and remaining review.
Direct list-item foreground fixes the legacy ROI cascade. PDF summary includes
approved illustrative ROI and separate discovery, with all five group inclusions,
readable answer tables and financial terms. Shared ROI text/function prevent drift.
Six sample PDFs are seven pages, with a compact first page and full scope/answers
following. Rendered finance pages visually checked; bounds, missing/flagged inputs,
amounts, terms and near-empty-page regressions checked across sample variants.
No pricing, required-question, account-ownership or Make/billing change.

## ROI Predictor moved to step 3, 2026-12-06

Approved early ROI explanation and two question helpers added. Early monthly time
value shares the existing illustration calculation; payback remains on the estimate.
All eight steps retained with scope/apps/data now steps 4/5/6. Missing-field guards,
profile panels, checkout detail routing and final-page return links remapped.
ROI questions stay optional and do not affect build pricing. Domain/build checks
pass, including all six category prices, PDFs and required-field regressions.
Rollback: bd8aa6f58705eeddec92f90b8b9829479951ceca.

## Setup route release, 7 December 2026

Pre-release: Setup browser journey verified for ChatGPT + Workspace ($3,250,
$650 discovery) and database-only import ($1,600, $320 discovery). Verified example
prefill, conditional questions and estimate-to-discovery navigation. Build,
automation domain, access/session/record and Setup contract tests pass.

The existing `test:vercel` suite fails its old discovery fixture: expected $2,407.50
(15%), actual $3,210 (20%). Reproduced on untouched main at `26fda40`, so this is
a pre-existing test inconsistency, not a Setup regression. Automation pricing and
that test remain unchanged. Setup uses its independently approved 20% calculation.

The additive `public.setup_estimates` migration is applied in the existing
`aoc-estimator` Supabase project. RLS and server-insert-only privileges checked.
No client records were modified. Live hosted form-to-record test remains pending
until the route is deployed and an authorized intake session is available.

## Setup branding parity, 7 December 2026

Setup reuses the automation shell, Brand, navigation/mobile dialog, restart dialog
and InfoTooltip. Browser comparison found identical computed font family/size,
line height, colors, backgrounds, border radius, padding and shadows for shell,
sidebar, logo, main, intro heading/panel and primary button. Service cards use
the same area styles. Setup-specific copy and six-step count are retained.
Browser example journey still calculates $3,250 with $650 separate discovery;
question tooltip opens and closes through the shared component. Build, Setup
contract and complete automation domain suites pass. Pricing engine, server,
Supabase schema and saved data are unchanged. Responsive layout uses the existing
breakpoints and mobile dialog; an actual narrow-viewport browser check is pending.

## Purchase Discovery checkout, 7 December 2026

Approved Step 8 copy and examples from the Lovable review. The desktop and
mobile step label is Purchase Discovery. The payment CTA omits the amount,
which is still shown in Order Summary. The five Google Docs retain their
existing permissions. Saved order terms, consent checks, payment handlers
and the 20% discovery calculation are unchanged.

Production and Worker builds, domain and access suites, mocked Stripe
integration checks, and desktop (1440px) and mobile (390px) example
journeys for all six automation categories passed. No live payment was made.
