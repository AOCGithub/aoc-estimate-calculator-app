const assert = require('node:assert/strict');
const Engine = require('../../public/journey-engine.js');
const Calculation = require('../../public/journey-calculation.js');
const base = { area:'area0', solution:'workflow', steps_band:1, variation_band:1,
  app_work_level:'basic', approval_depth:'simple', rule_count:5, systems:['ERP'],
  people_count:2, department_count:1, action_mode:'draft', consequential:'no',
  documentation_readiness:'Clear and current', data_preparation_level:'clean',
  data_information_location:'Shared files', data_preparation_owner:'Our team',
  workspace_context:'google_workspace', system_access_review:'unknown', ai_account_context:'chatgpt_business',
  team_time:40, blended_hourly_cost:30, process_confirmed:true };
const calc = changes => Engine.calculate({...base,...changes});
assert.equal(calc({}).build,3000,'simple ERP lookup stays in the base allowance');
assert.equal(calc({systems:['ERP','Gmail','Sheets','Slack']}).build,3000,'app count is not a build charge');
assert.equal(calc({app_work_level:'standard'}).build,4000);
assert.equal(calc({app_work_level:'advanced'}).build,6000);
assert.equal(calc({app_work_level:'custom'}).build,8000);
assert.equal(calc({steps_band:2}).pricingFactors.core,3500);
assert.equal(calc({steps_band:3}).pricingFactors.core,6000);
for (const [count,fee] of [[0,0],[10,0],[11,500],[30,500],[31,1500],[100,1500],[101,2500],[150,2500]]) {
  assert.equal(calc({rule_count:count}).pricingFactors.ruleWork,fee);
}
assert.equal(calc({rule_count:150,variation_band:4}).pricingFactors.ruleWork,2500,'rule count and variation overlap; use the higher allowance once');
assert.equal(calc({consequential:'yes'}).pricingFactors.safeguards,2000,'sensitive drafts need safeguards too');
assert.equal(calc({approval_depth:'multiple'}).build,3500);
assert.equal(calc({approval_depth:'complex'}).build,4500);
assert.equal(calc({people_count:8}).build,3500);
assert.equal(calc({department_count:2}).build,3500);
assert.equal(calc({data_preparation_level:'partial'}).build,4000);
assert.equal(calc({team_time:400}).build,3000,'ROI hours never multiply build fees');
assert.equal(calc({blended_hourly_cost:500}).build,3000,'client wage does not set the price');
assert.equal(calc({rule_count:null,variation_band:3}).pricingFactors.ruleWork,1500);
assert.equal(calc({app_work_level:'unknown'}).pricingFactors.appWork,3000);
assert.ok(calc({app_work_level:'unknown'}).assumptions.some(item=>item.includes('App-specific work')));
for (const invalid of [-1,1.2,'bad',Number.MAX_SAFE_INTEGER+1]) assert.ok(calc({rule_count:invalid}).errors.length);
const benchmark=calc({steps_band:3,variation_band:4,rule_count:150,app_work_level:'advanced',consequential:'yes',data_preparation_level:'partial',documentation_readiness:'Partial documentation'});
assert.equal(benchmark.build,16000,'owner billing benchmark calibrates near $15k');
assert.equal(benchmark.audit,2400);
assert.equal(benchmark.remainingBuild,13600);
assert.equal(benchmark.audit+benchmark.remainingBuild,benchmark.build);
assert.deepEqual(benchmark.lines.map(line=>line.amount),[1500,4200,5800,1300,3200]);
assert.equal(benchmark.lines.reduce((sum,line)=>sum+line.amount,0),16000);
assert.equal(benchmark.launchSupport,null);
assert.ok(!benchmark.lines.some(line=>/connections|Launch Support/.test(line.label)));
for (const area of ['area0','area1','area2','area3','area4','area5']) {
  const {area:ignored,process_confirmed,...answers}={...base,area};
  const direct=Engine.calculate({...answers,area,process_confirmed:true});
  const server=Calculation.calculate({area,confirmed:true,answers}).result;
  assert.deepEqual(server,direct,area+' browser/server parity');
  assert.equal(server.lines.length,5);
}
assert.throws(()=>Calculation.calculate({area:'area0',confirmed:true,answers:{rule_count:1.5}}),/whole number/);
assert.throws(()=>Calculation.calculate({area:'area0',confirmed:true,answers:{app_work_level:'enterprise'}}),/Invalid choice/);
console.log('PASS: v9 effort drivers, billing calibration, threshold boundaries, no double counting, ROI independence and six-area server parity.');
// Owner's standing estimate policy: unknown is a disclosed middle allowance.
for (const [band, amount] of [['up_to_10',0],['11_30',500],['31_100',1500],['101_plus',2500],['unknown',1500]]) {
  assert.equal(calc({rule_count_band:band}).pricingFactors.ruleWork,amount);
}
assert.equal(calc({rule_count:null,variation_band:1}).pricingFactors.ruleWork,1500);
assert.equal(calc({rule_count_band:'unknown',variation_band:4}).pricingFactors.ruleWork,2500);
assert.equal(calc({rule_count_band:'up_to_10',rule_count:150}).pricingFactors.ruleWork,0,'explicit new range supersedes legacy numeric evidence');
assert.equal(calc({rule_count:5,variation_band:null}).pricingFactors.ruleWork,1500);
const unknowns=calc({steps_band:null,rule_count:null,variation_band:null,app_work_level:'unknown',approval_depth:'unknown',consequential:null,data_preparation_level:'unknown',documentation_readiness:'Not sure'});
assert.equal(unknowns.pricingFactors.core,3500);
assert.equal(unknowns.pricingFactors.appWork,3000);
assert.equal(unknowns.pricingFactors.ruleWork,1500);
assert.equal(unknowns.pricingFactors.preparation,1000);
assert.equal(unknowns.pricingFactors.additionalApprovals,500);
assert.equal(unknowns.pricingFactors.safeguards,1000);
assert.equal(calc({data_preparation_level:'unknown',documentation_readiness:'Mostly staff knowledge'}).pricingFactors.preparation,2000,'known source difficulty keeps the higher allowance');
assert.equal(unknowns.cash,null,'unknown savings are never invented');
for(const area of ['area0','area1','area2','area3','area4','area5']){
 const {area:ignored,process_confirmed,...answers}={...base,rule_count_band:'unknown'};
 assert.equal(Calculation.calculate({area,confirmed:true,answers}).result.pricingFactors.ruleWork,1500);
}
assert.throws(()=>Calculation.calculate({area:'area0',confirmed:true,answers:{rule_count_band:'100_plus'}}),/Invalid choice/);
console.log('PASS: v10 ranges, middle-tier defaults, higher-known requirements and no invented savings.');

for (const input of [base, {...base,rule_count_band:'unknown'}, {...base,steps_band:3,consequential:'yes'}]) {
  const result=Engine.calculate(input);
  assert.equal(result.estimateDisplay,'single-price');
  assert.equal(result.low,result.build);
  assert.equal(result.high,result.build);
  assert.ok(result.lines.every(line=>line.amount>0),'every work group has a monetary allocation');
  assert.equal(result.lines.reduce((sum,line)=>sum+line.amount,0),result.build);
}
assert.equal(Object.values(require('../../public/approved-pricing.js').simplified.baseAllocation).reduce((sum,value)=>sum+value,0),1);
console.log('PASS: one project price, five positive allocated amounts and no duplicate charge.');
