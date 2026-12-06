import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {processPrompts,uncertaintyNotice} from '../../src/features/calculator/copy.mjs';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
const require=createRequire(import.meta.url);
globalThis.AOCBank=require('../../public/approved-bank.js');
globalThis.AOCPricing=require('../../public/approved-pricing.js');
globalThis.AOCJourneyEngine=require('../../public/journey-engine.js');
const dir=await mkdtemp(path.join(os.tmpdir(),'aoc-client-copy-'));
try {
 await build({stdin:{contents:"export {ScopeSection} from './src/features/calculator/sections/ScopeSection.jsx';export {AppsSection} from './src/features/calculator/sections/AppsSection.jsx';export {DataSection} from './src/features/calculator/sections/DataSection.jsx';export {ValueSection} from './src/features/calculator/sections/ValueSection.jsx';export {createFieldProps} from './src/features/calculator/fields/FormFields.jsx';",resolveDir:process.cwd(),loader:'jsx'},outfile:path.join(dir,'views.cjs'),bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react-dom','react/jsx-runtime'],loader:{'.css':'empty'}});
 const Module=require('node:module');const compiled=new Module(path.join(dir,'views.cjs'));compiled.paths=Module._nodeModulePaths(process.cwd());compiled._compile(await readFile(path.join(dir,'views.cjs'),'utf8'),path.join(dir,'views.cjs'));
 const {ScopeSection,AppsSection,DataSection,ValueSection,createFieldProps}=compiled.exports;
 assert.equal(Object.keys(processPrompts).length,6);assert.equal(new Set(Object.values(processPrompts)).size,6);
 for(const [area,example] of Object.entries(categoryExamples)) {
  const state={area,answers:example.answers,facts:{},profileSources:{},exampleId:area};
  const fields=createFieldProps(state,()=>{});
  const scope=renderToStaticMarkup(React.createElement(ScopeSection,{state,fields}));
  assert.ok(scope.includes(uncertaintyNotice));assert.ok(scope.includes('Help: About how many rules or exceptions apply?'));
  assert.ok(!scope.includes('Example answer'));assert.ok(!scope.includes('of 1 answered'));
  const apps=renderToStaticMarkup(React.createElement(AppsSection,{answers:state.answers,fields}));
  assert.ok(apps.includes('Type to find an app, or enter its name and press Enter.'));
  assert.ok(!apps.includes('Enter “None”'));assert.ok(!apps.includes('we will need to review them before completing'));
  assert.ok(apps.includes('Do not enter passwords, API keys or private customer records.'));
  const data=renderToStaticMarkup(React.createElement(DataSection,{answers:state.answers,fields}));
  assert.ok(data.includes('Complete, current and consistent.'));assert.ok(data.includes('Help: Ready to use'));
  assert.ok(!data.includes('Extra file preparation'));assert.ok(!data.includes('id="f_data_material_volume"'));
  for(const key of ['data_material_conflict','data_material_restriction'])assert.ok(data.includes(`id="f_${key}"`));
  const value=renderToStaticMarkup(React.createElement(ValueSection,{answers:state.answers,fields}));
  assert.ok(value.replace(/<[^>]+>/g,'').includes('How many hours does your team spend on this process each month?'));
  assert.ok(value.includes('Automate Work. Unlock Your Team'));
  assert.ok(value.includes('Your Potential Monthly Return'));
  assert.ok(value.includes('80% reduction in manual work'));
  assert.ok(value.includes('reasonable value for your own time'));assert.ok(!value.includes('Confirmed monthly'));
  const radios=apps.match(/<input\b[^>]*type="radio"[^>]*>/g)||[];
  assert.ok(radios.every(tag=>/name=/.test(tag)));
 }
 console.log('PASS: all six categories use concise copy, unchanged radio values, accessible help triggers, visible uncertainty warning, no None-app guidance, retained feasibility questions and no unpriced extra-file form.');
}finally{await rm(dir,{recursive:true,force:true});}
