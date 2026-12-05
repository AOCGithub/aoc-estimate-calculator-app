# Production test results

Release: more specific variable pricing allowances
Rules: agents-automations-2026-12-05-v16
Owner approval: Steve Berke, 5 December 2026

## Local evidence

- Production client/Worker build passes.
- Domain, Worker and Vercel API suites pass.
- All six shared-engine sample totals are deterministic and change at most 0.5%
  from v15: finance 16,000 to 16,075; orders 11,500 to 11,525; service 10,000 to
  10,050; sales 9,500 to 9,525; people 10,000 to 10,050; administration 7,000 to 6,975.
- Underlying variable allowances use $25 increments while preserving existing scope,
  thresholds, overlap rules, zero-work tiers, unknown middle-tier policy, fixed
  $1,500 foundation and separate optional $300 investigation.
- The explicitly agreed middle rule allowance remains $1,500. Unknown app work,
  preparation, controls and approval assumptions disclose the current rule amounts.
- Existing five allocated rows sum exactly. No random offsets, round-total avoidance
  adjustment, new client field, returning-client discount or hourly-price display.
- Normal/flagged six-category PDFs preserve totals, exact 15% discovery cents,
  eligible balance, inclusions and current credit/refund terms. Text stays on page.
- Finance sample is $16,075 implementation / $2,411.25 discovery / $13,663.75 balance
  after eligible credit. Standard test fixture is a different scope and correctly
  returns $16,050 implementation / $2,407.50 discovery.
- Twenty-seven mocked payment checks pass, including server-locked cents, snapshot,
  consent, origin, ownership, reference, replay and idempotency protections.
- Purchase PDFs, immutable estimate records and synthetic local pricing pass.
- No real payment, email, customer database write, Supabase migration, Make change
  or billing automation was performed. Saved orders retain their original prices.

## Release verification and limits

Publish through existing main-to-Vercel Production deployment and verify exact
source status and public rules version before reporting live. Record observed
release result in the conversation. No browser/mobile visual walkthrough was run.
Stripe remains test mode. GitHub owns rules/engine, Vercel serves app/calculation,
and Supabase persists operational records; pricing was not migrated to Supabase.
