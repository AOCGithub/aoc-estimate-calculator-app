import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { money } from '../../lib/format.js';
import { loadPdfAssets } from '../payments/purchase-pdf.js';
import { technicalReviewDetails, technicalReviewFeeNotice } from './technical-review.mjs';
import { buildScopeGroups, scopeInclusions } from './build-scope.mjs';
import { summarizeAnswers } from './answer-summary.mjs';
import { roiIllustration, roiCopy, directExpenseIllustration } from './roi-illustration.mjs';
import { discoveryDeliverables, discoveryStages, discoveryRequirements, discoveryCreditSummary, discoveryEstimateNotice, discoveryPurchaseIntro, discoveryQuotationNotice, discoveryDecisionNotice, discoveryNonProceeding, discoveryRefund, discoveryHumanReview, discoveryGuidance, discoveryDelivery, discoveryFeasibilityGuidance } from './discovery-copy.mjs';

export function createEstimatePdf(state, area, service, assets) {
  const result=state.result;
  if (!result || result.build == null || state.dirty || result.errors?.length) throw Error('A current complete project price is required.');
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
  for(const [weight,key] of [['normal','regularFont'],['bold','boldFont']]) {
    doc.addFileToVFS(`AOC-${weight}.ttf`,assets[key]); doc.addFont(`AOC-${weight}.ttf`,'AOC',weight);
  }
  doc.setProperties({title:'Agents & Automations | Audit & Estimate',author:'Always Open Commerce'});
  const navy=[2,11,34],blue=[12,65,248],ink=[17,24,39],muted=[55,65,81];
  let y=38;
  const clean=value=>String(value).replace(/[\u2011\u2013\u2014]/g,'-');
  function header(){
    doc.setFillColor(...navy);doc.rect(0,0,210,26,'F');
    if(assets.logo)doc.addImage(assets.logo,'PNG',15,5,12,12);
    doc.setFont('AOC','bold');doc.setFontSize(13);doc.setTextColor(255,255,255);doc.text('always open commerce',32,13);
    doc.setFont('AOC','normal');doc.setFontSize(8);doc.text(state.exampleId?'ILLUSTRATIVE EXAMPLE - NOT A QUOTATION':'PRELIMINARY ESTIMATE - NOT A FINAL QUOTATION',15,22);
  }
  function newPage(){doc.addPage();header();y=38;}
  function space(height){if(y+height>276)newPage();}
  function heading(value){space(23);doc.setFont('AOC','bold');doc.setFontSize(12);doc.setTextColor(...navy);doc.text(clean(value),15,y);y+=9;}
  function paragraph(value,{bold=false,size=10,color=ink,gap=3}={}){
    doc.setFont('AOC',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);
    for(const line of doc.splitTextToSize(clean(value),180)){space(5);doc.setFont('AOC',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);doc.text(line,15,y);y+=5;}y+=gap;
  }
  function table(head,body,{widths,small=false}={}){
    space(24);
    autoTable(doc,{startY:y,margin:{left:15,right:15,top:36,bottom:22},
      styles:{font:'AOC',fontSize:small?9:10,cellPadding:2.5,textColor:ink,lineColor:[219,225,235],overflow:'linebreak'},
      headStyles:{fontStyle:'bold',fillColor:navy,textColor:[255,255,255]},
      alternateRowStyles:{fillColor:[245,247,252]},
      bodyStyles:{valign:'top'},rowPageBreak:'avoid',head,body,
      columnStyles:widths || {},didDrawPage:header});
    y=doc.lastAutoTable.finalY+8;
  }
  header();heading('Your estimate');
  paragraph(state.analysis?.title || `${area.label} process`,{color:muted});
  // Compact branded preview preserves discovery as a separate purchase.
  space(35);doc.setFillColor(...navy);doc.roundedRect(15,y,180,32,3,3,'F');
  doc.setTextColor(232,239,255);doc.setFont('AOC','normal');doc.setFontSize(9);
  doc.text('Estimated build price',21,y+8);doc.text('Separate discovery fee',119,y+8);
  doc.setFont('AOC','bold');doc.setFontSize(20);doc.setTextColor(255,255,255);doc.text(money(result.build)+' USD',21,y+20);
  doc.setFontSize(14);doc.text(money(result.audit)+' USD',119,y+20);y+=40;
  paragraph('This is an estimated build price, not a final quote. Paid discovery checks feasibility and provides a written implementation plan and a separate build quotation. You then decide whether to proceed.',{size:9.5});
  const roi=roiIllustration(state.answers.team_time,state.answers.blended_hourly_cost,result.build);
  heading(roiCopy.title);
  if(roi){
    table([['Monthly hours reclaimed','Monthly time value','Illustrative payback']],[[`${roi.reclaimed.toLocaleString('en-US',{maximumFractionDigits:1})} hrs of ${roi.hours} hrs`,`${money(roi.monthlyValue)} / month`,`${roi.paybackMonths.toFixed(1)} months`]],{widths:{0:{cellWidth:60},1:{cellWidth:60},2:{cellWidth:60}}});
    paragraph(`${money(roi.annualValue)} in annual working capacity. Payback is before ongoing costs.`,{size:9,bold:true});
    paragraph(roiCopy.explanation,{size:9});
  } else paragraph(roiCopy.missing,{size:9.5});
  heading('Project breakdown');
  table([['Item','Estimated price (USD)']],result.lines.map((line,i)=>[`${i+1}. ${line.label}`,money(line.amount,2)]),{widths:{0:{cellWidth:138},1:{cellWidth:42,halign:'right'}}});
  paragraph(`Estimated implementation total: ${money(result.build)} USD`,{bold:true});
  paragraph('Discovery is purchased separately. The conditional implementation credit is explained in the following pages.',{size:9,color:muted});

  newPage();heading('Discovery & Implementation Plan');
  paragraph(`Separate Discovery & Implementation Plan: ${money(result.audit)} USD`,{bold:true});
  paragraph(service?.description || discoveryPurchaseIntro);
  paragraph(discoveryQuotationNotice);paragraph(discoveryDecisionNotice);
  heading('What you receive');
  table([['Deliverable','What it covers']],discoveryDeliverables,{widths:{0:{cellWidth:52},1:{cellWidth:128}}});
  paragraph(service?.delivery || discoveryDelivery,{bold:true});
  heading('What we need from you');paragraph(discoveryGuidance,{size:9,gap:1});
  table([['Requirement','What to provide']],discoveryRequirements,{widths:{0:{cellWidth:52},1:{cellWidth:128}}});
  paragraph('The video is required for paid discovery, not the free estimate. The delivery timeline starts after all required information and access are received.',{size:9.5});

  newPage();heading('Credit, decisions and feasibility');
  heading('Conditional implementation credit');paragraph(service?.credit || discoveryCreditSummary,{size:9,gap:2});
  table([['Using your current estimate','Amount (USD)']],[[ 'Discovery purchase now',money(result.audit)],['Estimated build balance after eligible credit',money(result.remainingBuild)],['Combined discovery and implementation cost if eligible',money(result.eligibleCombinedTotal ?? result.build)]],{widths:{0:{cellWidth:138},1:{cellWidth:42,halign:'right'}}});
  paragraph('These figures assume the final implementation quotation matches this estimate. Your quotation will show the credit and expiry date. If you do not qualify, discovery remains a separate fee.',{size:9,gap:2});
  heading('If you do not proceed');paragraph(service?.nonProceeding || discoveryNonProceeding.join(' '),{size:9,gap:2});
  heading('Feasibility and our refund commitment');paragraph(service?.refund || discoveryRefund,{size:9,gap:2});paragraph(service?.feasibilityGuidance || discoveryFeasibilityGuidance,{size:9,gap:2});paragraph(service?.humanReview || discoveryHumanReview,{size:9,gap:2});
  const review=technicalReviewDetails(state.answers,result.technicalReview?.fee);
  if(review){heading('This system needs checking before discovery');paragraph(`System: ${review.system || 'Not yet named'}. Required actions: ${review.actions || 'Not provided'}.`);paragraph(`Your estimate assumes this work is technically possible. We have not verified it. Check with your software provider or IT team before purchasing discovery, or request a separate AOC technical feasibility check for ${money(review.fee)} USD.`);paragraph(technicalReviewFeeNotice);}
  heading('How the process works');
  discoveryStages.forEach(([title,copy],i)=>paragraph(`${i+1}. ${title}: ${copy}`,{size:9,gap:2}));

  newPage();heading('What is included in your build');
  const inclusions=scopeInclusions(state.answers);
  for(const [i,group] of buildScopeGroups(state.answers).entries()){
    const line=result.lines.find(item=>item.id===group.id);if(!line)continue;
    heading(`${i+1}. ${group.title}`);
    paragraph(`Estimated allocation: ${money(line.amount,2)} USD`,{bold:true,size:10});
    paragraph(group.summary,{size:9.5});
    for(const item of inclusions[group.id] || [])paragraph(`- ${item}`,{size:9.5,gap:1});
    paragraph(group.included,{size:9,color:muted});
  }
  newPage();heading('Your process and answers');
  paragraph(state.description);
  table([['Question','Your answer']],summarizeAnswers(state.answers),{widths:{0:{cellWidth:83},1:{cellWidth:97}},small:false});
  heading('Assumptions used in this estimate');
  const assumptions=[...new Set([...result.assumptions,...result.warnings,...result.pending,...result.errors])];
  if(!assumptions.length)paragraph('No additional assumptions were returned for these answers. Final feasibility and scope still require discovery.');
  assumptions.forEach(item=>paragraph(`- ${item}`,{size:9.5,gap:1}));
  heading('Separate software and running costs');
  paragraph('Make subscriptions, AI usage, other software and optional ongoing management are separate from the one-time project estimate. You own and pay for your platform accounts.');
  if(result.makeBudget)paragraph(`Illustrative Make usage budget: ${money(result.makeBudget.low)}-${money(result.makeBudget.high)} per month. This is a planning allowance, not a provider quotation; AI-provider costs are additional.`,{size:9.5});
  heading('How the ROI illustration is calculated');
  if(roi){paragraph(`${roi.hours} hours x 80% = ${Number(roi.reclaimed.toFixed(1))} hours reclaimed; ${Number(roi.remaining.toFixed(1))} hours remain for people. ${Number(roi.reclaimed.toFixed(1))} hours x ${money(roi.rate)}/hour = ${money(roi.monthlyValue)} monthly time value. ${money(result.build)} / ${money(roi.monthlyValue)} = ${roi.paybackMonths.toFixed(1)} months.`,{size:9.5});paragraph('Payback is counted from when the automation is live. This illustration assumes discovery is fully credited under the 30-day conditions, so it is counted once in the project investment. Otherwise discovery adds to the investment.',{size:9.5});}
  else paragraph('No ROI figures are shown because monthly hours or hourly cost were not provided.',{size:9.5});
  paragraph(roiCopy.exclusions,{size:9.5});
  const savings=directExpenseIllustration(state.answers);
  paragraph(`Potential direct savings: ${savings ? money(savings.total)+' / month' : 'Not provided'}. Provider and software savings are separate from time value and are not included in the capacity-based payback.${savings && !savings.complete ? ' Based only on the expense provided.' : ''}`,{size:9.5});
  paragraph(`Estimate rules reference: ${result.version}`,{size:8,color:muted});
  const count=doc.getNumberOfPages();
  for(let page=1;page<=count;page++){doc.setPage(page);doc.setDrawColor(219,225,235);doc.line(15,282,195,282);doc.setFont('AOC','normal');doc.setFontSize(8);doc.setTextColor(...muted);doc.text('Estimate only | Always Open Commerce',15,288);doc.text(`Page ${page} of ${count}`,195,288,{align:'right'});}
  return doc;
}
export async function downloadEstimatePdf(state,area,service) {
  createEstimatePdf(state,area,service,await loadPdfAssets()).save('aoc-project-estimate.pdf');
}
