import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { money } from '../../lib/format.js';
import { loadPdfAssets } from '../payments/purchase-pdf.js';
import { technicalReviewDetails, technicalReviewFeeNotice } from './technical-review.mjs';
import { scopeInclusions } from './build-scope.mjs';
import { summarizeAnswers } from './answer-summary.mjs';
import { discoveryDeliverables, discoveryStages, discoveryRequirements, discoveryCreditSummary, discoveryEstimateNotice, discoveryPurchaseIntro, discoveryQuotationNotice, discoveryDecisionNotice, discoveryNonProceeding, discoveryRefund, discoveryHumanReview, discoveryGuidance } from './discovery-copy.mjs';

export function createEstimatePdf(state, area, service, assets) {
  const result=state.result;
  if (!result || result.build == null || state.dirty) throw Error('A current complete project price is required.');
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
  for(const [weight,key] of [['normal','regularFont'],['bold','boldFont']]) {
    doc.addFileToVFS(`AOC-${weight}.ttf`,assets[key]); doc.addFont(`AOC-${weight}.ttf`,'AOC',weight);
  }
  doc.setProperties({title:'AOC Project Estimate',author:'Always Open Commerce'});
  let y=40;
  function header(){
    doc.setFillColor(2,11,34);doc.rect(0,0,210,28,'F');
    if(assets.logo)doc.addImage(assets.logo,'PNG',15,7,13,13);
    doc.setFont('AOC','bold');doc.setFontSize(14);doc.setTextColor(255,255,255);doc.text('always open commerce',33,16);
    doc.setFontSize(9);doc.text(state.exampleId?'ILLUSTRATIVE EXAMPLE':'PRELIMINARY PROJECT ESTIMATE',15,24);
  }
  function space(height){if(y+height>275){doc.addPage();header();y=40;}}
  function paragraph(value,bold=false){
    doc.setFont('AOC',bold?'bold':'normal');doc.setFontSize(bold?11:10);doc.setTextColor(17,24,39);
    const lines=doc.splitTextToSize(String(value),180);
    for(const line of lines){space(6);doc.text(line,15,y);y+=6;}y+=3;
  }
  header();paragraph(state.analysis?.title || `${area.label} process`,true);
  paragraph(`Estimated implementation price: ${money(result.build)} USD`,true);
  paragraph(discoveryEstimateNotice);
  const review=technicalReviewDetails(state.answers,result.technicalReview?.fee);
  if(review){paragraph('This system needs checking before discovery',true);paragraph(`System: ${review.system || 'Not yet named'}. Required actions: ${review.actions || 'Not provided'}.`);paragraph('Your estimate assumes this work is technically possible. We have not verified it. Check these actions with your software provider or IT team before purchasing discovery, or request a separate AOC technical feasibility check for '+money(review.fee)+' USD.');paragraph(technicalReviewFeeNotice);}
  autoTable(doc,{startY:y,margin:{left:15,right:15,top:38,bottom:20},styles:{font:'AOC',fontSize:10,cellPadding:3,textColor:[17,24,39]},headStyles:{fillColor:[12,65,248]},head:[['Implementation breakdown','Estimated price (USD)']],body:result.lines.map((line,i)=>[`${i+1}. ${line.label}`,money(line.amount,2)]),columnStyles:{1:{halign:'right'}},didDrawPage:header});
  y=doc.lastAutoTable.finalY+12;
  paragraph(`Estimated implementation total: ${money(result.build)} USD`,true);
  if(result.lines.some(line=>line.id==='foundation')){
    paragraph('Initial Setup & Automation Foundation: what is included',true);
    for(const item of scopeInclusions(state.answers).foundation)paragraph(item);
    paragraph('This foundation supports future automation projects. For subsequent builds, we assess what can be reused and charge only for additional setup required. Software subscriptions are paid separately.');
  }
  paragraph(`Separate Discovery & Implementation Plan: ${money(result.audit)} USD`,true);
  paragraph(service?.description || discoveryPurchaseIntro);
  paragraph(discoveryQuotationNotice);paragraph(discoveryDecisionNotice);
  for(const [title,copy] of discoveryDeliverables)paragraph(`${title}: ${copy}`);
  paragraph('What we need from you',true);paragraph(discoveryGuidance);
  for(const item of service?.requiredFromClient || discoveryRequirements.map(([title,copy])=>`${title}: ${copy}`))paragraph(item);
  paragraph('The video and supporting information are required for paid discovery, not for the free estimate. The delivery timeline starts after we confirm all required information has been received.');
  paragraph('Conditional implementation credit',true);
  paragraph(service?.credit || discoveryCreditSummary);
  paragraph(`Estimated build balance after eligible credit: ${money(result.remainingBuild)} USD. Estimated combined discovery and implementation cost if eligible: ${money(result.eligibleCombinedTotal ?? result.build)} USD. If you do not qualify, discovery remains a separate fee. The final quotation may change these estimates.`);
  paragraph('How the process works',true);
  for(const [title,copy] of discoveryStages)paragraph(`${title}: ${copy}`);
  paragraph('If you do not proceed',true);paragraph(service?.nonProceeding || discoveryNonProceeding.join(' '));
  paragraph('Feasibility and our refund commitment',true);paragraph(service?.refund || discoveryRefund);paragraph(service?.humanReview || discoveryHumanReview);
  if(service?.delivery){paragraph('Delivery timeline',true);paragraph(service.delivery);}
  paragraph('Your submitted process',true);paragraph(state.description);
  paragraph('Your answers',true);for(const [label,value] of summarizeAnswers(state.answers))paragraph(`${label}: ${value}`);
  paragraph('Assumptions',true);for(const item of [...result.assumptions,...result.warnings,...result.pending,...result.errors])paragraph(item);
  paragraph('Running costs and potential value',true);paragraph('Platform subscriptions, AI usage, other software and ongoing management are separate. Realistic time savings, human review and ROI are assessed during discovery. No fixed automation or savings percentage is assumed.');
  paragraph(`Rules version: ${result.version}`);
  const count=doc.getNumberOfPages();for(let page=1;page<=count;page++){doc.setPage(page);doc.setFont('AOC','normal');doc.setFontSize(8);doc.setTextColor(55,65,81);doc.text('Estimate only · Always Open Commerce',15,288);doc.text(`Page ${page} of ${count}`,195,288,{align:'right'});}
  return doc;
}
export async function downloadEstimatePdf(state,area,service) {
  createEstimatePdf(state,area,service,await loadPdfAssets()).save('aoc-project-estimate.pdf');
}
