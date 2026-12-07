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
  assert.equal(accordions.length,10,area+' has ten independently expandable sections');
  assert.deepEqual(accordions.filter(tag=>/\bopen=/.test(tag)).map(tag=>tag.match(/id="([^"]+)"/)[1]),['estimate-preview','estimate-roi','estimate-breakdown']);
  assert.ok(html.includes('This is an estimated build price, not a final quote.'));
  assert.ok(html.indexOf('id="estimate-preview"') < html.indexOf('id="estimate-roi"'));
  assert.ok(html.indexOf('id="estimate-roi"') < html.indexOf('id="estimate-breakdown"'));
  assert.ok(html.includes('Reclaiming employee time is not the same as saving cash.'));
  assert.ok(!html.includes('Current workload and potential value'));
  assert.ok(html.includes('id="roi-math" class="roi-math" hidden=""'));
  assert.ok(html.indexOf('This is an estimated build price, not a final quote.')<html.indexOf('Estimated implementation breakdown'));
  assert.ok(html.includes('Discovery &amp; Implementation Plan'));
  assert.ok(html.includes('non-refundable if you choose not to proceed'));
  assert.ok(html.includes('less $300 for the feasibility assessment'));
  assert.ok(html.includes('Proposed workflow and human involvement'));
  assert.ok(html.includes('first required payment within 30 calendar days'));
  assert.equal((html.match(/class="estimate-invoice__item"/g)||[]).length,5);
  const missing=renderToStaticMarkup(React.createElement(EstimateSidebar,{state:{...state,answers:{...state.answers,team_time:null}},area:{label:example.label},service:auditService,onNavigate:()=>{},onRecalculate:()=>{}}));
  assert.ok(missing.includes('Open ROI Predictor'));
  assert.ok(!missing.includes('class="roi-metric-value"'));
  assert.ok(html.includes('Review &amp; Purchase Discovery'));
  assert.ok(html.indexOf('id="estimate-assumptions"') < html.indexOf('class="discovery-next-action"'));
  assert.ok(html.includes('Software, subscriptions and ongoing services'));
  assert.ok(html.includes('Project kickoff and initial Q&amp;A'));
  assert.ok(html.includes('Project coordination and working procedures'));
  assert.ok(html.includes('For future automation projects'));
  assert.equal(result.lines[0].amount,1500);
  assert.equal((html.match(/<summary>/g)||[]).length>=10,true);
 }
 console.log('PASS: all six categories render three open preview/ROI/breakdown sections, seven collapsed sections, preliminary/separate prices, approved refund/credit/human-review copy and five build items including the fixed foundation. Native details preserve accessible independent expansion.');
}finally{await rm(dir,{recursive:true,force:true});}
function modulePaths(){return require('node:module')._nodeModulePaths(process.cwd());}
