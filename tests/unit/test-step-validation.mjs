import assert from 'node:assert/strict';
import {firstStepIssue, requiredFields} from '../../src/features/calculator/validation.mjs';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
const owningStep = {people_count:3,department_count:3,consequential:3,systems:4,workspace_context:4,
 ai_account_context:4,system_access_review:4,system_review_name:4,system_review_actions:4,
 documentation_readiness:5,data_information_location:5,data_preparation_level:5,data_preparation_owner:5};
for (const [area, example] of Object.entries(categoryExamples)) {
 const base = {area,description:example.description,answers:{...example.answers}};
 assert.equal(firstStepIssue(base),null,`${area} complete sample may proceed`);
 // Every required answer must block both Continue and direct jumps to the estimate.
 for (const id of requiredFields(base)) {
  for(const value of [undefined,null,'','   ']) {
   const state={...base,answers:{...base.answers,[id]:value}};
   const step=owningStep[id];
   assert.equal(firstStepIssue(state,step),null,`${id} must not block entry to its own step`);
   assert.equal(firstStepIssue(state,step+1)?.id,id,`${area} ${id} blocks Continue`);
   assert.equal(firstStepIssue(state,8)?.step,step,`${area} ${id} cannot bypass via sidebar`);
  }
 }
 for(const id of ['people_count','department_count'])for(const value of [0,-1,1.5,'abc'])
  assert.equal(firstStepIssue({...base,answers:{...base.answers,[id]:value}},4)?.id,id);
 const yes={...base,answers:{...base.answers,system_access_review:'yes',system_review_name:'Legacy ERP',system_review_actions:'Read orders'}};
 assert.equal(firstStepIssue(yes),null);
 for(const id of ['system_review_name','system_review_actions'])
  assert.equal(firstStepIssue({...yes,answers:{...yes.answers,[id]:''}},5)?.id,id);
 const unknown={...base,answers:{...base.answers,system_access_review:'unknown',workspace_context:'unknown',ai_account_context:'unknown',data_preparation_level:'unknown'}};
 assert.equal(firstStepIssue(unknown),null,'explicit Not sure choices are valid');
 assert.equal(firstStepIssue({...base,answers:{...base.answers,action_mode:'automatic',consequential:null}},4)?.id,'consequential');
 assert.equal(firstStepIssue({...base,answers:{...base.answers,action_mode:'draft',consequential:null}},4),null);
 assert.equal(firstStepIssue({...base,answers:{...base.answers,team_time:null,blended_hourly_cost:null}},7),null,'optional ROI answers remain optional');
 assert.equal(firstStepIssue({...base,area:''},2)?.step,1);
 assert.equal(firstStepIssue({...base,description:'short'},3)?.step,2);
}
console.log('PASS: required fields block Continue and sidebar skips at the owning step in all six categories; conditional fields, counts, explicit uncertainty and optional fields covered.');
