// Separate optional investigation. This amount is never added to build/discovery totals.
// Public support destination is the same as the existing payment/contact templates.
export const technicalReviewSupport = 'support@alwaysopencommerce.com';
export function technicalReviewDetails(answers = {}, fee = 300) {
  if (answers.system_access_review !== 'yes') return null;
  return {system: String(answers.system_review_name || '').trim(), actions: String(answers.system_review_actions || '').trim(), fee};
}
export function technicalReviewRequestUrl(review) {
  const subject = 'Request a $' + review.fee + ' technical feasibility check';
  const body = [
    'I would like to request a technical feasibility check before purchasing discovery.',
    '', 'System and version: ' + review.system, 'Required actions: ' + review.actions, '',
    'Please confirm the scope and information needed before arranging the separate $' + review.fee + ' USD investigation.',
    'I understand that the fee covers the investigation, including a finding that the required actions are not supported.',
  ].join('\n');
  return 'mailto:' + technicalReviewSupport + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
export const technicalReviewFeeNotice = 'The check is a separate service. The fee covers the investigation, including a finding that the required actions are not supported.';
