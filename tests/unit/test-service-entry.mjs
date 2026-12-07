// Exercise the real application route boundary with controlled access states.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import React from 'react';
import { renderToString } from 'react-dom/server';
const require = createRequire(import.meta.url);
const result = await build({ entryPoints: ['src/App.jsx'], bundle: true, write: false,
  platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/*'],
  loader: { '.css': 'empty' }, define: { 'import.meta.env.VITE_AOC_STRIPE_TEST_HANDOFF_ENABLED': '"false"' },
  plugins: [{ name: 'controlled-access', setup(builder) {
    builder.onResolve({ filter: /useAccessGate\.js$/ }, () => ({ path: 'access-state', namespace: 'test' }));
    builder.onResolve({ filter: /useClientProfile\.js$/ }, () => ({ path: 'profile-state', namespace: 'test' }));
    builder.onLoad({ filter: /.*/, namespace: 'test' }, ({ path }) => ({ contents: path === 'access-state'
      ? 'export function useAccessGate(){return globalThis.testAccess;}'
      : 'export function useClientProfile(){return {enabled:false,working:false};}' }));
  }}] });
function render(path, authenticated, configured = true, loading = false, inspect) {
  const location = { pathname: path, search: '', hash: '' };
  const effects = [];
  const replacements = [];
  const context = vm.createContext({
    require: id => id === 'react' ? { ...React, useEffect: effect => effects.push(effect) } : require(id),
    module: { exports: {} }, exports: {}, console,
    document: { title: '' }, window: { location, history: { replaceState(_state, _unused, url) { replacements.push(url); } } },
    URLSearchParams, URL, setTimeout, clearTimeout,
    testAccess: { enabled: true, authenticated, configured, loading, intakeOnly: true,
      recordsEnabled: true, savingAvailable: true } });
  context.exports = context.module.exports;
  vm.runInContext(result.outputFiles[0].text, context);
  const html = renderToString(React.createElement(context.module.exports.default));
  for (const effect of effects) effect();
  inspect?.(replacements, context.document.title);
  return html;
}
for (const path of ['/', '/estimators', '/automations', '/setup', '/legacy-services']) {
  for (const configured of [true, false]) {
    const html = render(path, false, configured);
    assert.match(html, /Your Business Details/, path + ' requires entry');
    assert.match(html, /id="access-businessEmail"[^>]*required=""/, 'Business email remains required');
    assert.equal((html.match(/required=""/g) || []).length, 2, 'Only name and email are required');
    assert.equal((html.match(/type="checkbox"/g) || []).length, 1, 'One optional saving choice, real CAPTCHA is separate');
    assert.doesNotMatch(html, /Design preview|Demo only|access-company|access-website|access-role|remember-client-profile/);
    for (const path of ['https://alwaysopencommerce.com/', 'https://alwaysopencommerce.com/pricing/', 'https://alwaysopencommerce.com/contact-us/']) assert.ok(html.includes('href="' + path + '"'));
    assert.doesNotMatch(html, /class="service-options"|This estimator is not available yet/, 'No service content before entry');
    if (!configured) assert.match(html, /class="primary gate-submit" disabled=""/, 'Unavailable gate stays closed');
  }
  assert.doesNotMatch(render(path, false, true, true), /class="service-options"/, 'No selector flash while checking access');
}
render('/', false, true, false, (replacements, title) => {
  assert.deepEqual(replacements, []);
  assert.equal(title, 'Estimator Access · Always Open Commerce');
});
assert.match(render('/', true, true, false, (replacements, title) => {
  assert.deepEqual(replacements, ['/estimators']);
  assert.equal(title, 'Project Estimators | Always Open Commerce');
}), /<h1>What Would You Like to Build\?<\/h1>/, 'Returning visitors proceed directly to the estimator selection');
const home = render('/estimators', true, true, false, replacements => assert.deepEqual(replacements, []));
assert.match(home, /<h1>What Would You Like to Build\?<\/h1>/);
assert.deepEqual([...home.matchAll(/<a\b[^>]* href="([^"]+)"/g)].map(match => match[1]), ['/setup', '/automations', '/legacy-services']);
assert.deepEqual([...home.matchAll(/<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(match => match[1]),
  ['AI Foundational Setup', 'AI Agents &amp; Automations', 'Legacy Services', 'AI Commerce™']);
for (const label of ['Estimate Your Setup', 'Estimate Your Automation', 'Estimate Your Project']) {
  assert.ok(home.includes(label));
}
assert.match(home, /Not available as a first build\./);
assert.doesNotMatch(home, /Your Business Details|New to AI\?/);
const legacy = render('/legacy-services', true);
assert.match(legacy, /This estimator is not available yet/);
assert.match(legacy, /href="\/estimators">View all estimators/);
console.log('PASS: shared gate covers every service route, loading and configuration failure stay closed, authenticated selector retains all four options.');
