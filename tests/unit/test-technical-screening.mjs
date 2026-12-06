import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
import {technicalReviewDetails,technicalReviewRequestUrl} from '../../src/features/calculator/technical-review.mjs';
const require=createRequire(import.meta.url);
const C=require('../../public/journey-calculation.js');
const Contract=require('../../public/journey-contract.js');
globalThis.AOCBank=require('../../public/approved-bank.js');
globalThis.AOCPricing=require('../../public/approved-pricing.js');
globalThis.AOCJourneyEngine=require('../../public/journey-engine.js');
const dir=await mkdtemp(path.join(os.tmpdir(),'aoc-technical-screening-'));
try{
 await build({stdin:{contents:"export {AppsSection} from './src/features/calculator/sections/AppsSection.jsx';export {EstimateSidebar} from './src/features/calculator/EstimateSidebar.jsx';export {createFieldProps} from './src/features/calculator/fields/FormFields.jsx';",resolveDir:process.cwd(),loader:'jsx'},outfile:path.join(dir,'views.cjs'),bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react-dom','react/jsx-runtime'],loader:{'.css':'empty'}});
 const Module=require('node:module');const compiled=new Module(path.join(dir,'views.cjs'));compiled.paths=Module._nodeModulePaths(process.cwd());compiled._compile(await readFile(path.join(dir,'views.cjs'),'utf8'),path.join(dir,'views.cjs'));
 const {AppsSection,EstimateSidebar,createFieldProps}=compiled.exports;
 const emptyFields=createFieldProps({answers:{},facts:{}},()=>{});
 const unknownHtml=renderToStaticMarkup(emptyFields.select('steps_band','Stages',[[1,'Simple'],['','Not sure yet']]));
 const unknownInputs=unknownHtml.match(/<input\b[^>]*>/g)||[];
 assert.equal(unknownInputs.filter(tag=>tag.includes('checked=')).length,1);
 assert.ok(unknownInputs.some(tag=>tag.includes('value=""')&&tag.includes('checked=')),'blank-valued Not sure retains its visible selection');
 const unansweredHtml=renderToStaticMarkup(emptyFields.select('system_access_review','System restrictions',[['no','No'],['yes','Yes'],['unknown','Not sure']]));
 assert.ok(!unansweredHtml.includes('checked='),'a required unanswered question must not silently choose an answer');
 for(const[area,example]of Object.entries(categoryExamples)){
  const answers={...example.answers};
  const result=globalThis.AOCJourneyEngine.calculate({...answers,area,process_confirmed:true});
  const baseline=result.build;
  for(const value of ['no','unknown','yes']){
   const selected={...answers,system_access_review:value,system_review_name:'Legacy ERP v8',system_review_actions:'Retrieve orders and create invoice drafts'};
   const priced=globalThis.AOCJourneyEngine.calculate({...selected,area,process_confirmed:true});
   assert.equal(priced.build,baseline);assert.equal(priced.audit,result.audit);assert.deepEqual(priced.lines,result.lines);
   assert.equal(priced.auditPurchasable,true,'a complete Yes answer is advisory, not a forced paid-check gate');
   assert.equal(Boolean(priced.technicalReview),value==='yes');
   const state={answers:selected,facts:{},profileSources:{},description:example.description,result:priced,dirty:false,calculationSource:'example',exampleId:area};
   const fields=createFieldProps(state,()=>{});
   const appHtml=renderToStaticMarkup(React.createElement(AppsSection,{answers:selected,fields}));
   assert.match(appHtml,/<fieldset[^>]*id="f_system_access_review"/);
   assert.equal((appHtml.match(/<input\b[^>]*>/g)||[]).filter(tag=>tag.includes('type="radio"') && tag.includes('name="system_access_review"') && tag.includes('required=""')).length,3);
   assert.equal(appHtml.includes('id="f_system_review_name"'),value==='yes');
   if(value==='yes')assert.match(appHtml,/<input[^>]*id="f_system_review_actions"[^>]*required=""/);
   const html=renderToStaticMarkup(React.createElement(EstimateSidebar,{state,area:{label:example.label},onNavigate:()=>{},onRecalculate:()=>{}}));
   assert.equal(html.includes('class="technical-review-notice"'),value==='yes');
   if(value==='yes'){
    assert.ok(html.indexOf('id="estimate-preview"')<html.indexOf('class="technical-review-notice"'));
    assert.ok(html.indexOf('class="technical-review-notice"')<html.indexOf('id="estimate-breakdown"'));
    assert.ok(html.includes('Request a $300 technical feasibility check'));
    assert.ok(html.includes('no payment is taken here'));
    assert.ok(html.includes('including a finding that the required actions are not supported'));
    assert.ok(html.includes('mailto:support@alwaysopencommerce.com'));
   }
  }
  const missing={...answers};delete missing.system_access_review;
  const incomplete=globalThis.AOCJourneyEngine.calculate({...missing,area,process_confirmed:true});
  assert.equal(incomplete.build,baseline);assert.equal(incomplete.auditPurchasable,false);
  assert.ok(incomplete.pending.some(text=>text.includes('system access question')));
  const yesMissing=globalThis.AOCJourneyEngine.calculate({...answers,area,process_confirmed:true,system_access_review:'yes'});
  assert.equal(yesMissing.build,baseline);assert.equal(yesMissing.auditPurchasable,false);
  assert.equal(yesMissing.pending.filter(text=>text.includes('Apps and software')).length,2);
  const schemaIds=Contract.schema(area).properties.facts.items.properties.id.enum;
  for(const id of ['system_access_review','system_review_name','system_review_actions']){
   assert.ok(Contract.fields(area).some(field=>field.id===id));assert.ok(!schemaIds.includes(id),'AI cannot decide manual screening');
  }
  assert.throws(()=>C.calculate({area,confirmed:true,answers:{system_access_review:'maybe'}}),/Invalid choice/);
 }
 const hostile={system_access_review:'yes',system_review_name:'ERP & cc=someone@example.com',system_review_actions:'Read orders\nNo automatic payments'};
 const url=new URL(technicalReviewRequestUrl(technicalReviewDetails(hostile)));
 assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'support@alwaysopencommerce.com');assert.equal(url.searchParams.get('cc'),null);
 assert.ok(url.searchParams.get('body').includes(hostile.system_review_actions));assert.ok(url.searchParams.get('subject').includes('$300'));
 assert.equal(technicalReviewDetails({system_access_review:'no',system_review_name:'stale'}),null);
 console.log('PASS: all six categories require a manual system check; Yes requires details and shows an uncollapsed advisory; No/Not sure hide it; full estimates and discovery fees stay unchanged; email request is encoded with no automatic charge; missing answers cannot purchase discovery.');
}finally{await rm(dir,{recursive:true,force:true});}
