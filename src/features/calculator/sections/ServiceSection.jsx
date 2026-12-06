import { simplifiedRules } from '../../../lib/domain.js';

export function ServiceSection({ confirmed, onConfirm }) {
  return (
    <>
      <h2>Your fixed-price next step.</h2>
      <p>
        This free calculator gives a provisional estimate. It does not confirm technical
        feasibility or make a final project quote.
      </p>
      <div className="subtle">
        <strong>{simplifiedRules.freeServiceName}</strong>
        <p>
          Review your answers, preliminary estimated project price, planning ROI, and possible external usage
          costs. Detailed technical checks happen later.
        </p>
      </div>
      <div className="subtle">
        <strong>{simplifiedRules.paidServiceName}</strong>
        <p>
          If you choose to proceed, AOC reviews the workflow, apps, data, and requirements, then
          prepares an implementation plan and fixed-price proposal. The estimated fee is 20% of
          the one-time project estimate, included within that total and paid first. If you proceed within 30 days, the eligible payment is credited once against the build.
        </p>
      </div>
      <div className="subtle">
        <strong>Separate operating costs</strong>
        <p>Make usage, other software and AI-provider costs are separate from the one-time project. Optional ongoing management is scoped separately.</p>
      </div>
      <label className={`check ${!confirmed ? 'check--missing-required' : ''}`}>
        <input
          type="checkbox"
          checked={confirmed}
          required
          aria-invalid={!confirmed ? 'true' : undefined}
          onChange={event => onConfirm(event.target.checked)}
        />
        I’ve reviewed the description and answers. Unknown items and assumptions remain subject to validation.
        {!confirmed && <span className="required-indicator">Required</span>}
      </label>
    </>
  );
}
