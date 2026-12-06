import assert from 'node:assert/strict';
import {roiIllustration, directExpenseIllustration, replaceableExpense} from '../../src/features/calculator/roi-illustration.mjs';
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

assert.equal(directExpenseIllustration({}),null);
assert.equal(replaceableExpense({replacement_provider_cost:900},'provider'),null,'saved unknown total is not savings');
assert.equal(replaceableExpense({replacement_provider_cost:900,provider_replaced_portion:'part',provider_removed_amount:125},'provider'),125);
assert.deepEqual(directExpenseIllustration({replacement_provider_cost:125,provider_replaced_portion:'all',software_replaced_cost:75,software_replaced_portion:'all'}),{provider:125,software:75,total:200,complete:true});
assert.deepEqual(directExpenseIllustration({replacement_provider_cost:0,provider_replaced_portion:'all'}),{provider:0,software:null,total:0,complete:false});
assert.equal(replaceableExpense({software_replaced_cost:400,software_replaced_portion:'none'},'software'),0);
