# Production test results

Status: release evidence
Release: Step 7 accordions and approved final discovery copy, 5 December 2026
Pricing rules remain: agents-automations-2026-12-05-v13
Offer: 2026-12-05-discovery-v5
New agreement/order: discovery-purchase-v5 / C10-2026-12-05-v4

Steve approved the full client copy, feasibility-first full-refund commitment,
human-review explanation and an accordion page with estimate preview and project
breakdown initially expanded. No pricing or payment-mode changes were requested.

## Local verification

- Production client/Worker build passed.
- Six rendered-category checks: twelve independent native accordions, exactly two
  open initially (estimate preview and project breakdown), preliminary-estimate
  explanation before invoice, separate build/discovery amounts, four build items,
  complete video, credit/no-proceed/refund/human-review text and guarded payment CTA.
- Domain tests passed, including unchanged $14,500 implementation / $2,175 discovery /
  $12,325 estimated remaining build after eligible credit. No pricing-engine edits.
- All six estimate PDFs retain exact amounts, requirements and updated refund terms,
  paginate within page bounds, and contain no assumed automation percentage or ROI.
- Purchase PDF parsing and old C10 tests passed. New C10 includes full no-proceed,
  infeasibility-refund and human-review terms with pagination. Earlier snapshots keep
  their prior offer/agreement/order versions and do not acquire the new clauses.
- 27 mocked Stripe/database/HTTP checks passed, preserving server recomputation,
  ownership, immutable exact-order acceptance, replay/idempotency and sandbox controls.
  Worker and Vercel API checks passed.

## Limits and production acceptance

The environment cannot download the Chromium binary (download denied). The authored
browser/mobile walkthrough was not executed. Rendered-markup tests are not visual
or keyboard-interaction evidence, although disclosure behavior uses native HTML.
The existing live access/reCAPTCHA gate stays intact. Verify Vercel Ready and the
exact source/custom domain after publishing; record that observation in the release
conversation. The user will review the live UX.

No real payment, client email, customer database write, migration, Make scenario or
billing automation was initiated. Stripe remains sandbox/test mode. The refund is
an agreed policy, not an automatic refund workflow.
