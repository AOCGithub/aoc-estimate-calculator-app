import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
import {auditService} from '../../server/payments/audit-service.mjs';
const require=createRequire(import.meta.url);
globalThis.AOCBank=require('../../public/approved-bank.js');
globalThis.AOCPricing=require('../../public/approved-pricing.js');
globalThis.AOCJourneyEngine=require('../../public/journey-engine.js');
const dir=await mkdtemp(path.join(os.tmpdir(),'aoc-estimate-accordion-'));
try{
 await build({entryPoints:['src/features/calculator/EstimateSidebar.jsx'],outfile:path.join(dir,'estimate.cjs'),bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react-dom','react/jsx-runtime'],loader:{'.css':'empty'}});
 // Resolve the application's React rather than a dependency inside the temporary directory.
 const Module=require('node:module');const compiled=new Module(path.join(dir,'estimate.cjs'));compiled.paths=modulePaths();
 compiled._compile(await (await import('node:fs/promises')).readFile(path.join(dir,'estimate.cjs'),'utf8'),path.join(dir,'estimate.cjs'));
 const {EstimateSidebar}=compiled.exports;
 for(const[area,example]of Object.entries(categoryExamples)){
  const result=globalThis.AOCJourneyEngine.calculate({...example.answers,area,process_confirmed:true});
  const state={answers:example.answers,description:example.description,result,exampleId:area,calculationSource:'example',dirty:false};
  const html=renderToStaticMarkup(React.createElement(EstimateSidebar,{state,area:{label:example.label},service:auditService,onNavigate:()=>{},onRecalculate:()=>{}}));
  const accordions=[...html.matchAll(/<details\b[^>]*class="estimate-accordion"[^>]*>/g)].map(match=>match[0]);
  assert.equal(accordions.length,12,area+' has twelve independently expandable sections');
  assert.deepEqual(accordions.filter(tag=>/\bopen=/.test(tag)).map(tag=>tag.match(/id="([^"]+)"/)[1]),['estimate-preview','estimate-roi','estimate-breakdown']);
  assert.ok(html.includes('not a final quote'));
  assert.ok(html.indexOf('id="estimate-preview"') < html.indexOf('id="estimate-roi"'));
  assert.ok(html.indexOf('id="estimate-roi"') < html.indexOf('id="estimate-breakdown"'));
  assert.ok(html.includes('Time value is not guaranteed cash savings.'));
  assert.ok(!html.includes('Current workload and potential value'));
  assert.ok(html.includes('id="roi-math" class="roi-math" hidden=""'));
  assert.ok(html.indexOf('not a final quote')<html.indexOf('Estimated implementation breakdown'));
  assert.ok(html.includes('Separate discovery fee'));
  assert.ok(html.includes('does not qualify for a refund'));
  assert.ok(html.includes('we will refund your discovery fee minus $300'));
  assert.ok(html.includes('human involvement remains necessary'));
  assert.ok(html.includes('first required payment within 30 calendar days'));
  assert.equal((html.match(/class="estimate-invoice__item"/g)||[]).length,5);
  const missing=renderToStaticMarkup(React.createElement(EstimateSidebar,{state:{...state,answers:{...state.answers,team_time:null}},area:{label:example.label},service:auditService,onNavigate:()=>{},onRecalculate:()=>{}}));
  assert.ok(missing.includes('Open ROI Predictor'));
  assert.ok(!missing.includes('class="roi-metric-value"'));
  assert.ok(html.includes('Review and purchase discovery'));
  assert.ok(html.includes('Kickoff and initial Q&amp;A'));
  assert.ok(html.includes('Project coordination: setup emails'));
  assert.ok(html.includes('For subsequent builds'));
  assert.equal(result.lines[0].amount,1500);
  assert.equal((html.match(/<summary>/g)||[]).length>=12,true);
 }
 console.log('PASS: all six categories render three open preview/ROI/breakdown sections, nine collapsed sections, preliminary/separate prices, approved refund/credit/human-review copy and five build items including the fixed foundation. Native details preserve accessible independent expansion.');
}finally{await rm(dir,{recursive:true,force:true});}
function modulePaths(){return require('node:module')._nodeModulePaths(process.cwd());}
