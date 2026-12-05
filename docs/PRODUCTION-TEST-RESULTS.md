# Production test results

Release: fixed initial automation foundation fee
Rules: agents-automations-2026-12-05-v15
Owner approval: Steve Berke, 5 December 2026

## Verified local evidence

- Production client/Worker build passes.
- Domain suite passes, including the new six-category foundation checks.
- Every new estimate adds exactly $1,500 once, independent of complexity and app
  count. The unchanged 15% discovery rule adds $225 to the separate discovery fee.
- Existing workflow, complexity, preparation and handover allocations are retained.
  Five rows sum exactly. General setup/access/Q&A/coordination is described only in
  the foundation; Core Process Build now describes workflow development.
- All six prior sample prices increased exactly $1,500. Finance fixture is $16,000
  implementation, $2,400 discovery and $13,600 balance after eligible credit.
- Rendered six-category accordions contain five invoice rows and agreed foundation
  inclusions, with preview and breakdown initially expanded as before.
- All six normal/flagged PDFs include foundation/inclusions, preserve numeric totals
  and commercial terms and keep text within page boundaries.
- Worker and Vercel API tests pass; browser/server share the same versioned formula.
- Twenty-seven mocked payment checks pass. Discovery is calculated and locked by
  the server, edits cannot overwrite immutable orders, and payment/reference/origin/
  ownership/idempotency/replay guards remain intact. No real payment or email.
- Purchase PDF, saved-estimate and isolated synthetic pricing tests pass. Historical
  saved orders are not recalculated and retain their original amounts/terms.
- No Supabase migration or customer-data write, Make change or billing automation.
- Returning-client recognition and reduced setup logic remain explicitly deferred.

## Release verification and limits

Publish through the existing main-to-Vercel Production deployment and verify the
exact source status before reporting live. Record the deployment result in the
release conversation. Browser test fixtures reflect the new totals; a real browser/
mobile walkthrough was not run in this environment. Steve will review live UX.
Stripe remains in test mode. The optional $300 investigation remains request-first
and separate from implementation/discovery totals.
