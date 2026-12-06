import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {categoryExamples} from '../../src/features/calculator/examples.mjs';
import Engine from '../../public/journey-engine.js';
import {createEstimatePdf} from '../../src/features/calculator/estimate-pdf.js';
import {money} from '../../src/lib/format.js';
import {auditService} from '../../server/payments/audit-service.mjs';
const assets=Object.fromEntries(await Promise.all([['regularFont','public/fonts/noto-sans/NotoSans-Regular.ttf'],['boldFont','public/fonts/noto-sans/NotoSans-Bold.ttf'],['logo','public/favicon.png']].map(async([key,path])=>[key,(await readFile(path)).toString('base64')])));
for(const [area,example] of Object.entries(categoryExamples)){
 const result=Engine.calculate({...example.answers,area,process_confirmed:true});
 const state={exampleId:area,description:example.description,answers:example.answers,result,dirty:false};
 const before=JSON.stringify(state);
 const doc=createEstimatePdf(state,{label:example.label},auditService,assets);
 assert.equal(JSON.stringify(state),before);
 const task=getDocument({data:new Uint8Array(doc.output('arraybuffer'))});const pdf=await task.promise;
 let text='';
 for(let p=1;p<=pdf.numPages;p++){
  const page=await pdf.getPage(p);const content=await page.getTextContent();const viewport=page.getViewport({scale:1});
  for(const item of content.items.filter(item=>item.str?.trim())){
   const [,,,,x,y]=item.transform;
   assert.ok(x>=0&&x+item.width<=viewport.width+2,area+' text within PDF width: '+item.str);
   assert.ok(y>=0&&y<=viewport.height,area+' text within PDF height');
  }
  const pageText=content.items.map(item=>item.str||'').join(' ');
  assert.ok(pageText.length>350,area+' no near-empty overflow pages');
  text+=pageText;
 }
 assert.ok(text.includes('ILLUSTRATIVE EXAMPLE'));
 assert.ok(text.includes('Discovery & Implementation Plan'));
 assert.ok(text.includes('A complete video walkthrough'));
 assert.ok(text.includes('30 calendar days'));
 assert.ok(text.includes('first required payment'));
 assert.ok(text.includes('Separate Discovery & Implementation Plan'));
 assert.equal(result.discoveryIncluded,false);
 assert.ok(text.includes(money(result.build)));
 assert.ok(text.includes(money(result.audit)));
 assert.ok(text.includes(money(result.remainingBuild)));
 assert.equal(result.lines.length,5);
 assert.ok(text.includes('Initial Setup & Automation Foundation'));
 assert.ok(text.includes('Kickoff and initial Q&A'));
 assert.ok(text.includes('Project coordination: setup emails'));
 assert.ok(text.includes('For subsequent builds'));
 assert.equal(result.lines.find(line=>line.id==='foundation').amount,1500);
 assert.equal(result.lines.reduce((sum,line)=>sum+line.amount,0),result.build);
 assert.ok(text.includes('How the process works'));
 assert.ok(text.includes(auditService.refund));
 assert.ok(text.includes('80%'));
 assert.ok(text.includes('Illustrative payback'));
 assert.ok(text.includes('Time value is not guaranteed cash savings'));
 assert.ok(!text.includes('No fixed automation or savings percentage is assumed'));
 for(const title of ['Core Process Build','Additional Implementation Complexity','Documents & Data Preparation','Approvals, Testing & Team Handover']) assert.ok(text.includes(title));
 assert.ok(text.includes('Before') || text.includes('before ongoing costs'));
 assert.ok(text.indexOf('Your potential return on investment') < text.indexOf('Project breakdown'));
 assert.ok(!text.includes('.json'));
 assert.ok(pdf.numPages>=2&&pdf.numPages<=9);
 await task.destroy();
 const flaggedAnswers={...example.answers,system_access_review:'yes',system_review_name:'Legacy ERP v8',system_review_actions:'Retrieve orders and create draft invoices'};
 const flaggedResult=Engine.calculate({...flaggedAnswers,area,process_confirmed:true});
 assert.equal(flaggedResult.build,result.build);assert.equal(flaggedResult.audit,result.audit);
 const flaggedDoc=createEstimatePdf({...state,answers:flaggedAnswers,result:flaggedResult},{label:example.label},auditService,assets);
 const flaggedTask=getDocument({data:new Uint8Array(flaggedDoc.output('arraybuffer'))});const flaggedPdf=await flaggedTask.promise;
 let flaggedText='';
 for(let pageNumber=1;pageNumber<=flaggedPdf.numPages;pageNumber++){
  const page=await flaggedPdf.getPage(pageNumber);const content=await page.getTextContent();const bounds=page.getViewport({scale:1});
  for(const item of content.items.filter(item=>item.str?.trim())){const [,,,,x,y]=item.transform;assert.ok(x>=0&&x+item.width<=bounds.width+2);assert.ok(y>=0&&y<=bounds.height);}
  flaggedText+=content.items.map(item=>item.str||'').join(' ');
 }
 assert.ok(flaggedText.includes('This system needs checking before discovery'));
 assert.ok(flaggedText.includes('Legacy ERP v8'));assert.ok(flaggedText.includes('$300'));
 assert.ok(flaggedText.includes('including a finding that the required actions are not supported'));
 await flaggedTask.destroy();
}
assert.throws(()=>createEstimatePdf({result:{build:1000},dirty:true},{},null,assets));
console.log('PASS: six branded estimate PDFs preserve amounts, terms and descriptions; explicit scenario ROI; text stays on-page; stale results cannot download.');
