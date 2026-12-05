import { money } from '../../lib/format.js';
import { technicalReviewDetails, technicalReviewRequestUrl, technicalReviewFeeNotice } from './technical-review.mjs';

export function TechnicalReviewNotice({ answers, fee = 300, onNavigate }) {
  const review = technicalReviewDetails(answers, fee);
  if (!review) return null;
  const complete = Boolean(review.system && review.actions);
  return <section className="technical-review-notice" aria-labelledby="technical-review-title">
    <h3 id="technical-review-title"><span aria-hidden="true">⚠</span> This system needs checking before discovery</h3>
    <p>You identified <strong>{review.system || 'a system that has not yet been named'}</strong> as potentially restricted.</p>
    <p><strong>What it needs to do:</strong> {review.actions || 'Describe the required actions in Apps and software.'}</p>
    <p>Your estimate assumes this work is technically possible. We haven’t verified that yet.</p>
    <p>Before purchasing the Discovery &amp; Implementation Plan, we recommend either:</p>
    <ul>
      <li><strong>Check with your software provider or IT team</strong> that the system supports these specific actions.</li>
      <li><strong>Have AOC investigate for a fixed {money(review.fee)} USD.</strong> We’ll review the system and provide a written finding explaining the available approach, limitations, or anything we cannot verify.</li>
    </ul>
    {complete ? <a className="technical-review-request" href={technicalReviewRequestUrl(review)}>Request a {money(review.fee)} technical feasibility check</a>
      : <button type="button" onClick={()=>onNavigate(4)}>Add system details</button>}
    <p className="helper">{technicalReviewFeeNotice}</p>
    {complete && <p className="helper">Opens an email request to AOC with these details. Review and send it from your email app. We confirm the scope before arranging payment; no payment is taken here.</p>}
  </section>;
}
