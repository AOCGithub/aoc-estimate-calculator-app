# Partner estimator review

From the AOC checkout run `node review/prepare.mjs`, `node review/tests.mjs` and serve `review/dist` as a static site. The private preview uses the existing logo, Montserrat files and setup-engine module from the checkout. The live app, access gate, historical order pages, credits and signed terms are unchanged.

## Scope

- Pricing and category data live in dist/pricing.mjs. These amounts are review proposals. Only services selected explicitly should be charged. Quick examples assume existing connections.
- Pricing updates in broad groups as selections change after the first section. Switching to a single action prompts for confirmation and keeps the previous workflow available for restoration. This review collects no plan, partner status or budget inputs. Support requests are previews only.
- Customer details stay in the page. The sample request action produces a preview only. The print view uses the system PDF option. The text helper uses local matches. Browser dictation is device-dependent.
- Before a production release, wire the reviewed components into the gated client, preserve older orders and saved-estimate versions, extend the server AI intake contract for the two new categories, and revalidate the review engine on the server. Verify active partner status and available budget there. Route verified member requests to support and prospective inquiries to solutions. Do not authorize work or allow charging from this preview. No Help Scout submission, saved-answer API or portal link is active.
- The public landing page should consume the reviewed category data after commercial approval. Legacy Services remains separate.
