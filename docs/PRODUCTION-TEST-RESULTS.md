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
