import Pricing from '../../public/approved-pricing.js';
import { discoveryServiceVersion, discoveryRequirements, discoveryCreditSummary, discoveryPurchaseIntro, discoveryNonProceeding, discoveryRefund, discoveryHumanReview, discoveryGuidance, discoveryDelivery, discoveryFeasibilityGuidance } from '../../shared/discovery-content.mjs';

// Current Agreement sections 3–4 and the framework's approved one-off rules:
// https://docs.google.com/document/d/15BxB-yzw8U1oP_1B2cpJu2EUgh3P8rnqKT5_ZqdT3dA/edit
// Customer wording only: this does not approve a quote or automate fulfilment,
// audit-credit redemption, refunds, delivery dates or client communications.
export const auditService = {
  version: discoveryServiceVersion,
  name: Pricing.simplified.paidServiceName,
  description: discoveryPurchaseIntro,
  included: [
    discoveryGuidance,
    'Current-process review, findings, feasibility, risks and practical recommendations.',
    'Proposed workflow diagram, phased project scope, dependencies and responsibilities.',
    'Likely software needs and estimated usage where supportable; a separate implementation scope and quotation if sufficiently defined.',
  ],
  requiredFromClient: discoveryRequirements.map(([title, detail]) => `${title}: ${detail}`),
  excluded: 'The build, ongoing services, software and platform costs, and ad spend are priced separately.',
  delivery: discoveryDelivery,
  credit: discoveryCreditSummary,
  feasibilityGuidance: discoveryFeasibilityGuidance,
  refund: discoveryRefund,
  nonProceeding: discoveryNonProceeding.join(' '),
  humanReview: discoveryHumanReview,
  purchaseAgreement: {
    version: '2026-12-06-discovery-purchase-v8',
    text: `I have reviewed the paid discovery scope, one-time fee, delivery, credit and refund terms, and agree to purchase the ${Pricing.simplified.paidServiceName}. I understand that a complete video walkthrough and the requested supporting information are required. This is a separate discovery purchase; implementation and ongoing services require separate approval. I understand that choosing not to proceed or letting the 30-day credit expire does not qualify for a discovery refund, and the credit cannot be used toward other automations; if AOC cannot deliver a workable solution and provide an implementation quotation, the discovery fee will be refunded minus $300 to cover the feasibility review.`,
  },
};
