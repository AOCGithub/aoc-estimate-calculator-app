import assert from 'node:assert/strict';
import {roiIllustration} from '../../src/features/calculator/roi-illustration.mjs';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
import Engine from '../../public/journey-engine.js';
const r=roiIllustration(40,50,16075);
assert.equal(r.reclaimed,32);assert.equal(r.remaining,8);assert.equal(r.monthlyValue,1600);assert.equal(r.annualValue,19200);assert.equal(r.paybackMonths,10);
for(const bad of [null,undefined,'',' ',0,-1,'no',Infinity]) {
 assert.equal(roiIllustration(bad,50,16075),null);assert.equal(roiIllustration(40,bad,16075),null);
}
assert.equal(roiIllustration(40,50,null),null);
assert.equal(roiIllustration(40,50,Infinity),null);
for(const [area,example] of Object.entries(categoryExamples)) {
 const input={...example.answers,area,process_confirmed:true};const result=Engine.calculate(input);
 const before=JSON.stringify(result);const roi=roiIllustration(input.team_time,input.blended_hourly_cost,result.build);
 assert.ok(roi.monthlyValue>0);assert.equal(roi.paybackMonths,Math.round(result.build/roi.monthlyValue*10)/10);
 assert.equal(JSON.stringify(result),before);assert.equal(result.payback,null,'illustration does not become a verified engine forecast');
}
console.log('PASS: illustrative 80/20 time value, correct payback, missing/invalid inputs and six-category price isolation.');
