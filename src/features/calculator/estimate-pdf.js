import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { money } from '../../lib/format.js';
import { loadPdfAssets } from '../payments/purchase-pdf.js';
import { discoveryDeliverables, discoveryStages } from './discovery-copy.mjs';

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
  paragraph(`Estimated project price: ${money(result.build)} USD`,true);
  paragraph('Based on your answers. Discovery confirms feasibility, scope and the final fixed-price implementation quotation.');
  autoTable(doc,{startY:y,margin:{left:15,right:15,top:38,bottom:20},styles:{font:'AOC',fontSize:10,cellPadding:3,textColor:[17,24,39]},headStyles:{fillColor:[12,65,248]},head:[['Project breakdown','Estimated price (USD)']],body:result.lines.map((line,i)=>[`${i+1}. ${line.label}`,money(line.amount,2)]),columnStyles:{1:{halign:'right'}},didDrawPage:header});
  y=doc.lastAutoTable.finalY+12;
  paragraph(`Discovery & Implementation Plan: ${money(result.audit)} USD, paid first`,true);
  paragraph('Discovery is the assessment and planning stage. Building and activation follow a separate approved implementation quotation.');
  for(const [title,copy] of discoveryDeliverables)paragraph(`${title}: ${copy}`);
  paragraph(`Illustrative remaining implementation payment after eligible credit: ${money(result.remainingBuild)} USD. The final quotation may change this balance. Discovery is counted once within the current estimate.`);
  paragraph('How the process works',true);
  for(const [title,copy] of discoveryStages)paragraph(`${title}: ${copy}`);
  if(service){paragraph('Discovery terms',true);for(const key of ['delivery','credit','refund'])if(service[key])paragraph(service[key]);}
  else paragraph('Delivery, build-credit and refund terms are provided for review before purchase.');
  paragraph('Your submitted process',true);paragraph(state.description);
  paragraph('Assumptions',true);for(const item of [...result.assumptions,...result.warnings,...result.pending,...result.errors])paragraph(item);
  paragraph('Running costs and potential value',true);paragraph('Platform subscriptions, AI usage, other software and ongoing management are separate. Realistic time savings, human review and ROI are assessed during discovery. No fixed automation or savings percentage is assumed.');
  paragraph(`Rules version: ${result.version}`);
  const count=doc.getNumberOfPages();for(let page=1;page<=count;page++){doc.setPage(page);doc.setFont('AOC','normal');doc.setFontSize(8);doc.setTextColor(55,65,81);doc.text('Estimate only · Always Open Commerce',15,288);doc.text(`Page ${page} of ${count}`,195,288,{align:'right'});}
  return doc;
}
export async function downloadEstimatePdf(state,area,service) {
  createEstimatePdf(state,area,service,await loadPdfAssets()).save('aoc-project-estimate.pdf');
}
