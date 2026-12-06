// Owner-approved illustrative scenario. Does not alter pricing or verified engine results.
export function roiIllustration(hoursRaw, rateRaw, buildPrice) {
  const hours = Number(hoursRaw);
  const rate = Number(rateRaw);
  if (hoursRaw == null || rateRaw == null || !String(hoursRaw).trim() || !String(rateRaw).trim()
    || !Number.isFinite(hours) || !Number.isFinite(rate) || hours <= 0 || rate <= 0
    || !Number.isFinite(buildPrice) || buildPrice <= 0) return null;
  const reclaimed = hours * 0.8;
  const remaining = hours - reclaimed;
  const monthlyValue = reclaimed * rate;
  const annualValue = monthlyValue * 12;
  const paybackMonths = Math.round((buildPrice / monthlyValue) * 10) / 10;
  if (![reclaimed, remaining, monthlyValue, annualValue, paybackMonths].every(Number.isFinite) || monthlyValue <= 0) return null;
  return {hours, rate, reclaimed, remaining, monthlyValue, annualValue, paybackMonths};
}

export const roiCopy = {
  title: 'Your potential return on investment',
  subtitle: 'An illustration using 80% less manual time',
  explanation: 'This illustration assumes 80% less manual time, with 20% remaining for review, approvals and exceptions. Discovery assesses what is achievable. Time value is not guaranteed cash savings.',
  exclusions: 'Excludes ongoing software, AI usage and management costs, and ramp-up time. A scenario, not a forecast or guarantee.',
  missing: 'Add your monthly team hours and hourly cost to see this illustration.',
};
