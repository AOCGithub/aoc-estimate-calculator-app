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
