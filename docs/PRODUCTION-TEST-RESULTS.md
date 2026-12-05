# Production test results

Status: operational release evidence
Released rules: agents-automations-2026-12-05-v9

Owner authorized provisional effort pricing for testing with existing core anchors
and an approximately $15,000 invoice/work-summary benchmark. The fixture calculates
$14,500 including $2,175 discovery, with $12,325 remaining after eligible credit.
This is a calibration example, not a quoted implementation or verified billing run.

Verified locally: domain suite, new effort-driver/threshold/unknown tests, six-area
browser/server equality, built Worker/API controls, Vercel API adapter, isolated
pricing override, immutable purchase PDF values and legacy terms. The local DOM
walkthrough passed all six load/prefill/review/calculate/reset flows and expanded
inclusions. It caught and resolved the obsolete Launch Support card before release.
No example writes, payments, emails, billing automations or database migrations.

The environment has no usable Chrome binary for the repository browser suite.
The DOM walkthrough does not replace full browser/mobile visual testing. Production
verification is limited to Vercel Ready, exact source/version and the public entry
page; the existing reCAPTCHA gate remains intact. Steve's review will exercise the
final result through the normal entry flow.

Production receipt: commit `b4b851830b7f70f1b930c424fe61459bba9493e5`,
Vercel deployment `Ck1n2Stw3VpyG86ub65kMDYEBypC`, Ready / Production / Current
with the custom domain attached, verified 5 December 2026. Public business-details
entry rendered. Direct raw-JavaScript inspection was blocked by browser policy;
no bypass was attempted. Exact deployed source was verified in Vercel. The final
result was exercised locally across six examples, not through the production CAPTCHA.
The Stripe suite passed 27 local mocked checks and estimate snapshot/ownership tests
passed; no real payment, database write or email was initiated.
