// Owner-approved client requirements and process, 5 December 2026.
export const discoveryServiceVersion = '2026-12-06-discovery-v7';
export const discoveryRequirements = [
  ['A complete video walkthrough', 'Record your screen and explain the entire process as it works today, including every step, application, file, decision, approval and exception. Loom or a similar recording tool works well.'],
  ['Supporting information', 'Provide relevant instructions, business rules, sample documents and data. Use sample or redacted records and exclude passwords and confidential information.'],
  ['Access and clarification', 'Provide any limited account access needed for our assessment and answer follow-up questions.'],
];
export const discoveryCreditSummary = 'To qualify for the implementation credit, accept the separate implementation quotation and make its first required payment within 30 calendar days after we send your completed, approved Discovery & Implementation Plan. Your quotation will show the credit and expiry date. There is no obligation to proceed.';
export const discoveryDeliverables = [
  ['Feasibility assessment', 'Findings, risks and recommendations about whether the proposed process can work.'],
  ['Proposed workflow', 'A written solution design and workflow diagram showing the steps, human review and exception handling.'],
  ['Written implementation plan', 'Defined scope, responsibilities, dependencies and proposed implementation phases.'],
  ['Separate implementation quotation', 'A fixed-price proposal when the review establishes a feasible, sufficiently defined scope.'],
];
export const discoveryStages = [
  ['Share your process', 'After purchasing discovery, send the required video walkthrough and supporting information. We confirm when we have everything needed to begin the delivery timeline.'],
  ['Receive your written plan', 'We assess feasibility, clarify gaps and provide the proposed workflow, implementation plan and a separate quotation when scope is sufficiently defined.'],
  ['Decide whether to build', 'Review the plan and quotation. Implementation starts only after separate approval and the required payment. The discovery fee can become an implementation credit when the 30-day conditions are met.'],
];

// Final client copy approved by Steve before the accordion release.
export const discoveryEstimateNotice = 'This is an estimated build price, not a final quote. Paid discovery checks feasibility and provides a written implementation plan and a separate build quotation. You then decide whether to proceed.';
export const discoveryPurchaseIntro = 'This payment covers the assessment and planning needed to determine how we can implement your proposed solution. It does not purchase or authorize the build.';
export const discoveryQuotationNotice = 'When the project is feasible and the scope is sufficiently defined, we’ll send a separate fixed-price implementation quotation for your review. The final price may differ from this preliminary estimate.';
export const discoveryDecisionNotice = 'You decide whether to proceed. Implementation starts only after you accept the separate quotation and make the required payment.';
export const discoveryNonProceeding = [
  'There is no obligation to purchase implementation. However, choosing not to proceed does not qualify for a refund of the discovery fee. That payment covers the assessment and planning service.',
  'If you do not accept the quotation and make its first required payment within the 30-day window, the implementation credit expires. Expiry of the credit does not qualify for a discovery refund.',
];
export const discoveryRefund = 'We first review your video walkthrough to check whether we can implement the proposed process. If technical limitations or other constraints mean we cannot deliver a workable solution and provide an implementation quotation, we will refund your discovery fee minus $300 to cover the time spent on the feasibility review.';
export const discoveryHumanReview = 'A workable solution may still require people to review outputs, approve actions or handle exceptions. Your written plan will explain what we can automate and where human involvement remains necessary.';

export const discoveryGuidance = "At the start of discovery, we’ll provide detailed instructions and our own video walkthroughs to guide you through the following requirements.";
export const discoveryDelivery = 'Within 10 business days of receiving all required information, recordings and access.';

export const discoveryFeasibilityGuidance = 'Before purchasing discovery, we recommend checking app feasibility with your preferred LLM, such as ChatGPT or Claude. Describe the apps and actions involved. Its response is an initial check, not a guarantee that the process can be implemented.';
