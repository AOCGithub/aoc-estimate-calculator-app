export const ESTIMATORS_PATH = '/estimators';

// Resolve the service before access-gate imports consume a legacy invitation hash.
export function resolveServiceLocation(location) {
  const path = location.pathname.replace(/\/$/, '') || '/';
  const query = new URLSearchParams(location.search);
  if (path === '/payment/status' || path === '/' && query.has('purchase_reference')) return { kind: 'payment' };
  if (path === '/' && (['audit_request', 'checkout_result', 'step', 'example'].some(key => query.has(key))
    || new URLSearchParams(location.hash.slice(1)).has('access'))) {
    return { kind: 'automations', replacement: '/automations' + location.search + location.hash };
  }
  return { kind: ({ '/': 'gate', [ESTIMATORS_PATH]: 'home', '/automations': 'automations', '/setup': 'setup', '/legacy-services': 'legacy' })[path] || 'not-found' };
}

export const serviceRoute = typeof window === 'undefined' ? null : resolveServiceLocation(window.location);
if (serviceRoute?.replacement) window.history.replaceState(window.history.state, '', serviceRoute.replacement);
