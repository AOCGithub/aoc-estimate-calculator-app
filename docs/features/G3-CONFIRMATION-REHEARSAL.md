# G3 C10 confirmation and rehearsal record

Status: operational implemented sandbox feature
Reviewed: 2 December 2026

## Agreed implementation scope

The current payment implementation includes all three C10 items:

1. Generate a client-specific C10 order from the immutable saved quote and intake snapshot.
2. Require affirmative acceptance of the exact C10 reference and version before Stripe Checkout opens.
3. After a server-verified successful payment, attach the accepted C10 as a PDF to the client and support messages.

The accepted C10 and the estimate are separate PDF attachments. The Stripe receipt remains a separate Stripe link. The C10 uses the current service name and saved fee; the older template does not replace current calculator pricing or service wording.

The emailed C10 PDF uses the actual client-facing Template V6 page artwork as its background, with accepted-order data overlaid into the template fields. It contains five pages: the cover and four client-facing content pages; the blank source page and AOC-only notes page are omitted. Source placeholders are masked before the page images are bundled, then filled from the immutable accepted order. Client facts, service wording, pricing and terms remain specific to the accepted purchase. Regenerating the sanitized page images requires the original source PDF locally; that source file is intentionally not bundled or tracked.

## Accepted order and paid PDF data

- The immutable accepted-order record contains the C10 reference, version, content fingerprint, issue/acceptance times, representative, company/contact details, business area, saved description, systems, department context, service terms, fee, currency, tax treatment, total, submission reference and work-description reference.
- The paid PDF adds the purchase reference, Stripe payment confirmation reference and payment date from the verified purchase record.

Internal template instructions are not included in the client PDF. The accepted order JSON is persisted on the purchase so later calculator or template changes cannot alter what was accepted.

## Safety and repeat-event behavior

- Checkout rejects a missing or changed C10 reference/version.
- Stripe metadata carries the C10 reference/version and is verified with the other purchase references.
- Failed, expired, incomplete and unpaid payments send no paid confirmation.
- Duplicate or concurrent events retain one intake and one delivery claim per audience.
- Sandbox messages remain clearly marked and never claim a real charge or booking.
- Local rehearsal captures the actual `.eml`, C10 PDF and estimate PDF under `artifacts/g2/email-capture/` without contacting a mail provider.

## Current record and routing

- Hosted successful sandbox payments create one private record in `g2_sandbox.audit_intakes`; local rehearsal uses the equivalent local view.
- The exact accepted order is stored in the purchase `accepted_order` field.
- The internal message is addressed to `support@alwaysopencommerce.com`.
- The client message is addressed to the Stripe Checkout email or the configured sandbox redirect.
- The sender is the configured `AOC_G2_EMAIL_FROM` mailbox through Microsoft 365 or SMTP; local capture writes files only.
- There is no external project-system integration and no live-payment or real-order email path.
