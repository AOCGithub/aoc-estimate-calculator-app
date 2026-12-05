# Production test results

Release: required system screening and conditional technical-check advisory
Rules: agents-automations-2026-12-05-v14
Owner approval: Steve Berke, 5 December 2026

## Local evidence

- Client/Worker production build passes.
- Domain, six-category rendered form, pricing, unknown-tier, API and snapshot tests pass.
- Required Step-4 manual screening question; Yes adds required system/actions inputs.
- Missing screening/details remain a complete-price estimate where other price inputs
  are sufficient, but cannot purchase discovery. UI forward navigation returns to the
  question with a clear message. No AI-inferred screening response is accepted.
- All six categories: Yes produces the visible advisory before the project breakdown;
  No/Not sure do not. Answering Yes does not alter any build line or discovery fee.
- $14,500 billing calibration and $2,175 discovery retained. Optional $300 technical
  check is not added to either amount and is not automatically credited or charged.
- Encoded mailto request has the fixed verified support destination, system and actions;
  visitor must review/send, and AOC confirms scope before arranging separate payment.
  No request email, task, charge or booking was actually submitted.
- All six normal and flagged estimate PDFs preserve amounts, render the advisory and
  optional-fee explanation, and keep text within page boundaries.
- Twenty-seven mocked Stripe/database/HTTP checks pass, including missing/partial
  screening rejection before saving a discovery request and existing exact-order,
  ownership, snapshot, idempotency, replay and sandbox protections.
- Saved-estimate and synthetic local-price tests pass. No customer database write,
  migration, client email, real Stripe payment, Make scenario or billing automation.

## Limits and release verification

The browser walkthrough has updated cases for required choices, Yes-only warning,
No clearing and stable prices, but local Chromium remains unavailable. Rendered
markup is not a browser/mobile visual walkthrough. Live access/reCAPTCHA is intact.
Publish through existing main-to-Vercel deployment and verify exact source success;
record observed outcome in the release conversation. Steve will review the live UX.
Stripe remains test mode; no live $300 checkout is introduced.
