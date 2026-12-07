import assert from 'node:assert/strict';
import {resolveServiceLocation} from '../../src/lib/service-routes.mjs';
import {calculatorReturnUrl,isPaymentStatusLocation} from '../../src/features/payments/payment-client.js';
const at=path=>new URL(path,'https://estimate.example');
for(const [path,kind] of [['/','gate'],['/?utm_source=test','gate'],['/estimators','home'],['/estimators/','home'],['/automations','automations'],['/automations/','automations'],['/setup','setup'],['/setup/','setup'],['/legacy-services','legacy'],['/not-real','not-found']])assert.equal(resolveServiceLocation(at(path)).kind,kind);
for(const path of ['/?audit_request=old-order','/?step=2&example=finance','/#access=unit-test-only']) {
 const url=at(path),result=resolveServiceLocation(url);assert.equal(result.kind,'automations');assert.equal(result.replacement,'/automations'+url.search+url.hash);
}
for(const path of ['/payment/status?purchase_reference=unit-test','/?purchase_reference=unit-test','/automations?purchase_reference=unit-test'])assert.equal(isPaymentStatusLocation(at(path)),true);
assert.equal(resolveServiceLocation(at('/?purchase_reference=unit-test')).kind,'payment');
assert.equal(calculatorReturnUrl(at('/payment/status?purchase_reference=unit-test&audit_request=saved-order&checkout_result=cancelled')),'/automations?audit_request=saved-order');
assert.equal(calculatorReturnUrl(at('/payment/status?purchase_reference=unit-test')),'/automations');
console.log('PASS: service paths, unchanged setup route, old root order/invitation links, payment status compatibility and automation return paths.');
