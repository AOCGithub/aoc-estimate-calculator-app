import {areas,extras,estimate,fresh,needsData,hasSetup,riskKeys} from './pricing.mjs'
import {icons} from './icons.mjs'
const $=q=>document.querySelector(q),app=$('#app'),dialog=$('#dialog')
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const usd=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2})
const btn=(act,label,cls='link')=>`<button class="${cls}" data-act="${esc(act)}">${label}</button>`
const line=(label,x,cl='')=>`<div class="line ${cl}"><span>${label}</span><b>${x}</b></div>`
const title=(h,p='')=>`<div class="title"><h1>${h}</h1><p>${p}</p></div>`
const group=(h,html)=>`<div class="group"><h3>${h}</h3><div class="choices">${html}</div></div>`
const notice=(msg,cls='note')=>`<div class="${cls}">${msg}</div>`
let s=fresh(),page='home',mobile=false,previous=0,answer=''
const names={build:'Your workflow',apps:'Apps & setup',scope:'Process & risk',data:'Documents & data',delivery:'Delivery & support',estimate:'Your estimate',request:'Next steps'}
const steps=()=>s.mode==='setup'?['apps','delivery','estimate','request']:['build','apps','scope',...(needsData(s)?['data']:[]),'delivery','estimate','request']
const field=(key,label,type='text',props='')=>`<label class="field">${label}${type==='textarea'?`<textarea id="${key}" maxlength="4000" ${props}>${esc(s[key])}</textarea>`:`<input id="${key}" type="${type}" value="${esc(s[key])}" ${props}>`}</label>`
const select=(key,label,options)=>`<label class="field">${label}<select id="${key}">${options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${s[key]==v?'selected':''}>${esc(l)}</option>`}).join('')}</select></label>`
const option=(key,value,label,price='',desc='')=>{
 let multi=Array.isArray(s[key]),bool=typeof s[key]==='boolean',on=multi?s[key].includes(value):bool?s[key]:s[key]===value
 return `<label class="option ${on?'on':''}"><input name="${key}" type="${multi||bool?'checkbox':'radio'}" value="${esc(value)}" ${on?'checked':''}><span class="grow">${esc(label)}${desc?`<small>${esc(desc)}</small>`:''}</span><span class="amount">${price}</span></label>`
}
const options=(key,rows)=>rows.map(row=>option(key,...row)).join('')
function home(){
 const card=(id,art,h,p,action)=>btn(id,`<div class="art">${art.map(i=>`<i>${icon(i)}</i>`).join('<b></b>')}</div><h2>${h}</h2><p>${p}</p><span class="primary">${action} ${''}</span>`,'card')
 return `<div class="intro"><div class="eyebrow">Free project estimator</div>${title('What would you like to build?','Choose a service to explore your options and get a preliminary estimate.')}</div><div class="landing">${card('areas',['Mail','Workflow','FileText'],'AI Agents & Automations','Start with a simple alert, set up your AI workspace or connect a process across teams. See the price change as you build.','Explore automations')}${card('legacy',['Package','Store','ShoppingCart'],'Legacy Services','Plan an ecommerce migration, a new store or improvements to your existing site. One-off projects are open to everyone.','View project options')}</div><p class="center">${icon('ShieldCheck')} Private preview. Sample inputs stay in this tab. Requests and payments are disabled.</p>`
}
const samples=[
 ['Catalog cleanup','Each week, check 200 supplier records against our catalog. Flag inconsistent variants, improve product titles, generate draft images and stage the changes for merchandising approval. Keep live prices unchanged.','Shopify, Google Sheets, Google Drive, ChatGPT','Weekly',4,20,32,3,'Supplier feed and catalog export','A parent product with three sizes, a missing SKU and one discontinued variant.',[0,1,2,3],{services:['sop'],rules:'some'}],
 ['Content Machine','Turn an approved brief into a researched blog draft, social variations and images. Route everything to the editor and create a WordPress draft. Our team publishes manually.','Google Docs, ChatGPT, WordPress','Weekly',4,16,35,2,'Approved briefs and brand guidelines in Google Drive','One approved article, a style guide and a list of approved sources.',[0,1,2,4,5],{}],
 ['Return eligibility','For each incoming return request, retrieve the order, check the return window and prepare a response. Route exceptions to a supervisor. Staff decide whether to issue a refund.','Help Scout, Shopify, Slack','As events happen',180,28,27,4,'Return policy and sample tickets','One standard return, one late return and one final-sale item.',[0,1,2],{training:'operator'}],
 ['Work summaries and invoices','At month end, group work logs by client, apply approved rates and reconcile totals. Route draft invoices and work summaries to finance for review. Never send invoices or collect payments.','Hubstaff, Google Sheets, Wave','Monthly',40,55,40,4,'Client rate sheets and approved work logs','Redacted work logs, one capped budget and a rate exception.',[0,1,2,3],{approvals:'multiple',rules:'large',teamCount:2,details:'Finance verifies each total. Account managers review disputed work before release.',services:['map','sop'],meeting:'meet'}],
 ['Multi-warehouse fulfillment','Reconcile inventory across warehouses, route shipments and prepare fulfillment requests. Require operations approval before updating stock. Stop on conflicting counts or missing SKUs.','Shopify, ERP, ShipStation, Slack','Hourly',720,120,36,12,'Warehouse exports, ERP records and shipping logs','Two conflicting counts and a split shipment with one backordered item.',[0,1,2,3,4],{app:'custom',teamCount:3,approvals:'staged',blocks:['Restricted system access','Inconsistent data'],rules:'many',source:'missing',prep:'aoc',action:'approved',details:'IT must verify ERP write access. Warehouse leads confirm the source of truth before operations signs off.'}],
 ['Sales lead follow-up','When a qualified inquiry arrives, enrich and score the lead, check for duplicates, assign a territory and draft a proposal. Sales approves all outbound communication.','HubSpot, Gmail, Google Docs','As events happen',90,24,35,3,'Territory matrix and CRM field definitions','A repeat inquiry, a missing postcode and an approved proposal.',[0,1,2,3],{rules:'some',services:['video']}],
 ['Employee onboarding','When HR confirms a hire, assign onboarding tasks, collect signed forms and track training. Restrict records to authorized staff. HR approves each release.','Google Workspace, Hubstaff Tasks, DocuSign','As events happen',8,15,30,3,'Restricted onboarding folder','A redacted checklist, role-specific training plan and missing-form example.',[0,1,2],{risk:'high',action:'approved',details:'HR owns the restricted folder. Verify permissions with redacted records before launch.',training:'team'}],
 ['Approved notification tracker','When an approved notification arrives, copy its reference, date and status into the existing tracker. Ignore duplicates and leave incomplete messages for review.','Gmail, Google Sheets','As events happen',100,4,25,1,'Approved notifications and the existing spreadsheet','One approved notification and a duplicate.',[],{}]
]
function sample(i){
 const [label,description,apps,frequency,monthly,hours,rate,people,sources,examples,indices,extra]=samples[i]
 const state=fresh(i,indices.length?'full':'quick')
 return {...state,description,apps,frequency,monthly,hours,rate,people,sources,examples,features:indices.map(j=>areas[i].features[j][0]),...extra,
 quickExample:indices.length?'':description,sample:true,sampleLabel:label,partner:'member',spent:0,plan:3200,software:0,outside:0,contact:'Sample project lead',email:'review@example.com',date:'Next available start',notes:'Please confirm requirements and the price before beginning work.'}
}
function sampleNav(){
 const a=areas[s.area]
 return '<section class="note"><b>Illustrative sample · '+esc(s.sampleLabel)+'</b><p>'+esc(s.description)+'</p><div class="row">'+btn('go:build','Edit answers')+btn('sample:'+s.area,'Reset example')+btn('sample:'+((s.area+1)%8),'Next example')+btn('areas','All examples')+'</div></section>'
}
function sampleCard(a,i){
 return '<article class="card example-card">'+btn('area:'+i,'<i class="icon">'+icon(a.icon)+'</i><h3>'+a.name+'</h3><small>'+a.summary+'</small><span class="row link">From '+usd(a.low)+'</span>','open-area')+
 '<small>'+samples[i][0]+' · '+usd(estimate(sample(i)).total)+'</small><button class="secondary" data-act="sample:'+i+'" aria-label="Preview this example for '+esc(a.name)+'">Preview this example</button></article>'
}
function categories(){
 return `<div class="row top">${btn('home',''+' All estimators')}<small>AI Agents & Automations</small></div>${title('What would you like to automate?','Choose an area to build your own estimate or preview a completed example.')}<div class="areas">${areas.map(sampleCard).join("")}</div>
 <div class="start"><i class="icon">${icon('Layers')}</i><div class="grow"><h3>Just need initial setup?</h3><p class="small">Set up ChatGPT Business, Claude Team, Google Workspace or a database. You can also add setup to any build.</p></div>${btn('setup','Estimate setup '+'','secondary')}</div>
 <p class="center">Estimates are free. Custom automations, agents and AI Commerce System builds require an active monthly partnership.</p>`
}
function appsText(){
 const list=s.apps.split(',').map(k=>k.trim()).filter(Boolean)
 if(s.features.some(k=>k.includes('WordPress'))&&!list.some(k=>k.toLowerCase()==='wordpress'))list.push('WordPress')
 return list.join(', ')
}
function build(){
 const a=areas[s.area],f=s.features
 return title(a.name,'Pick the closest starting point and adjust what the automation handles.')+
 btn('sample:'+s.area,'Preview this example','link top')+
 group('Where should we start?',options('mode',[['quick',a.quick,usd(a.low),'One trigger, one straightforward action.'],['full',a.full,usd(a.base),a.desc],['custom','Describe my own process','From '+usd(a.low),'Start with one action. We’ll confirm your requirements.']]))+
 (fast()?notice('<b>Quick estimate</b><br>Assumes '+esc(s.apps)+', working connections, one straightforward rule and no sensitive actions. Testing, basic instructions and launch assistance are included.<br><br>'+btn('go:estimate','These details fit. View estimate '+'','secondary')):'')+
 field('description','Describe the process','textarea','placeholder="What starts it, what should happen and who reviews the result?"')+
 `<div class="row top">${btn('suggest',icon('Sparkles')+' Suggest selections')}${window.SpeechRecognition||window.webkitSpeechRecognition?btn('voice',icon('Mic')+' Dictate'):''}</div><p class="small muted">Use sample information only. Suggestions use local keyword matching in this review.</p>${answer?notice(esc(answer)):''}`+
 select('solution','What should the system do?',[['workflow','Follow defined steps'],['agent','Use an AI agent to choose actions (+$1,250)']])+
 group('What else should it do?',`<p class="small">${s.mode==='full'?'Choose only the work AOC should automate.':'Adding capabilities switches to the '+a.full+' base at '+usd(a.base)+' in place of the single action.'}</p>`+
 a.features.map(([k,n])=>option('features',k,k,'+'+usd(n)+(k==='Publish to social channels'?' each':''),k==='Publish approved WordPress drafts'?'Includes the prerequisite WordPress draft connection as a separate $500 item.':riskKeys.includes(k)?'Also requires sensitive action testing.':'')).join(''))+
 (f.includes('Publish to social channels')?field('channels','How many social channels?','number','min=1 max=30'):'')+
 (s.area===1?notice('You can stop at a Google Doc. Leave design, scheduling and publishing unchecked if your team handles them.'):'' )
}
function setupFields(){
 let out=select('ai','AI workspace',[['','No AI workspace setup'],['chatgpt','ChatGPT Business'],['claude','Claude Team']])+`<div class="choices">${option('google',true,'Google Workspace')}${option('database',true,'Database setup')}</div>`
 if(s.google)out+=select('workspace','Google Workspace services',['Account setup','Document organization','Both'])
 if(s.ai)out+=`<div class="choices">${option('docs',true,'Organize company knowledge')}</div>`
 if(s.ai&&s.docs||s.google&&s.workspace!=='Account setup')out+=select('volume','Source files',['Up to 25','26–100','101–250','251+'])+select('readiness','Company knowledge',['Ready to use','Needs organizing or formatting','Mostly in people’s heads'])+(s.readiness==='Ready to use'?'':select('owner','Who prepares the material?',['Our team provides it','Shared effort','AOC']))
 if(s.database)out+=select('dbGoal','Database starting point',['Create a new database','Improve existing database'])+select('dbTables','Database tables',['1–3','4–10','11–20','21+'])+select('dbRelationships','Relationships',['Independent lists','Simple links between tables','Several connected tables','Help us determine this'])+select('dbAccess','Database permissions',['Same access','Different roles need different access'])+select('dbMigration','Existing records',['No import or migration','Import selected data','Migrate an existing database'])+(s.dbMigration==='No import or migration'&&s.dbGoal!=='Improve existing database'?'':select('dbRecords','Records',['Up to 1,000','1,001–10,000','10,001–50,000','50,001–100,000','100,000+'])+select('dbReadiness','Data quality',['Clean and consistent','Needs cleanup','Several sources need combining'])+(s.dbReadiness==='Clean and consistent'?'':select('dbPrepOwner','Who prepares database records?',['AOC','Our team provides it','Shared effort'])+((s.ai&&s.docs||s.google&&s.workspace!=='Account setup')?select('dbOverlap','Same records as company knowledge?',['Separate data','Same information / preparation']):''))+select('dbCutover','Can you pause updates?',['Yes, we can pause updates','No, it must stay in use','We need help planning this']))
 return out+notice('Setup includes a recorded walkthrough and maintenance notes. Combined AI and Google setup includes shared planning and knowledge structure. Database estimates assume Supabase and exclude a new user interface.')
}
function apps(){
 if(s.mode==='setup')return title('Initial setup','Choose only what you need to establish or improve.')+setupFields()+field('description','Anything else we should know?','textarea')
 return title('Apps & setup','Reuse existing connections. App count alone does not set the price.')+
 field('apps','Applications involved','text','placeholder="e.g. Shopify, Slack"')+
 (s.features.some(k=>k.includes('WordPress'))?notice('WordPress is included with your selected capabilities.'):'' )+group('What is already in place?',options('foundation',[['ready','Everything is connected','Included'],['reuse','AOC set this up previously','Reuse'],['partial','Connect one existing account','+$250'],['configure','Set up a workspace or database'],['unknown','Help me check','Review']]))+
 (s.foundation==='configure'?setupFields():'')+
 select('app','Any extra integration work beyond the selected features?',[['native','No additional work'],['api','Additional API field mapping (+$1,025)'],['custom','Custom connector (+$4,975, requires review)'],['unknown','Not sure, confirm access first']])+
 select('frequency','When should it run?',['As events happen','Hourly','Daily','Weekly','Monthly','On demand'])+
 field('monthly','Approximate runs per month (optional)','number','min=0')+
 notice('Subscriptions and usage are separate. We’ll confirm connector access, run volume and provider costs before quoting.')
}
function scope(){
 return title('Process & risk','Tell us about requirements beyond your selected capabilities. Standard checks and testing are included.')+
 select('rules','Additional business rules or exceptions',[['simple','Straightforward rules, up to 10'],['some','11–30 additional rules (+$525)'],['many','31–100 additional rules (+$1,500)'],['large','101 or more (+$2,525)'],['unknown','Not sure, review a sample']])+
 select('action','What happens before an action is taken?',[['review','Draft, notify or update a simple tracker'],['approved','A person approves the action'],['automatic','Execute automatically within agreed limits']])+
 select('approvals','Extra approval paths beyond those already selected',[['one','None or one standard review'],['multiple','Different reviewers by situation (+$525)'],['staged','Multiple approval stages (+$1,475)']])+
 (s.features.some(k=>riskKeys.includes(k))?notice('This action requires sensitive operation testing. The allowance is applied once.'):select('risk','Could an error affect money, inventory, orders or sensitive records?',[['low','No'],['high','Yes, enhanced safeguards required (+$2,025)'],['unknown','Not sure, review required']]))+
 `<div class="pair">${field('people','People using it','number','min=1 max=9999')}${field('teamCount','Teams involved','number','min=1 max=100')}</div>`+
 group('Any dependencies?',options('blocks',['Restricted system access','Inconsistent data','Missing approvals or dependencies','Cross-team planning required'].map(x=>[x,x])))+
 (s.blocks.length||s.app==='custom'||s.risk!=='low'||s.features.some(k=>riskKeys.includes(k))?field('details','Systems, actions, owners and constraints to confirm','textarea'):'')+
 select('source','What information does the workflow need?',[['ready','Ready to use or no preparation needed'],['organize','Source documents need organizing'],['missing','Important instructions or data are missing'],['unknown','Not sure']])
}
function data(){
 return title('Documents & data','Check that the information is complete, consistent and available.')+
 select('source','Readiness',[['ready','Ready to use'],['organize','Needs organizing'],['missing','Missing or held by staff'],['unknown','Review with AOC']])+
 (['missing','organize'].includes(s.source)?select('prep','Who will prepare the material?',[['client','Our team will provide it'],['shared','Split the work with AOC'],['aoc','AOC will prepare it']]):'')+
 field('sources','Where is it kept?','text','placeholder="e.g. Shared drive and Shopify"')+
 field('examples','Which samples, rules or exceptions can you provide?','textarea')+
 notice('Use redacted samples. We assume the same material when workspace preparation is already included. Separate data sets require confirmation.')
}
function delivery(){
 const extra=(key,ids)=>options(key,[...(key==='services'?[]:[['none',key==='meeting'?'Asynchronous coordination':'No extra training','Included']]),...ids.map(id=>[id,extras[id][0],'+'+usd(extras[id][1])])])
 return title('Delivery & support','Testing, necessary safeguards, standard coordination and basic operating instructions are included.')+
 group('Additional meetings',extra('meeting',['kickoff','meet']))+
 group('Documentation & handover',(hasSetup(s)?notice('Recorded setup walkthrough included.'):'')+extra('services',[...(hasSetup(s)?[]:['video']),'sop','map','tech']))+
 group('Live training',extra('training',['operator','team','admin']))+
 notice('<b>Seven days of launch assistance included</b><br>We don’t deduct partnership hours for launch assistance during those seven days. After that, additional help uses regular partnership hours. Defect corrections follow the agreed warranty terms.')
}
function breakdown(r,edit=false){
 return r.items.map(({step,name,price,key})=>line(edit?btn('go:'+step,esc(name),''):esc(name),usd(price)+(edit&&key?`<button class="remove" aria-label="Remove ${esc(name)}" data-act="remove:${esc(key)}">${icon('X')}</button>`:''))).join('')+
 (s.mode!=='setup'&&['ready','reuse'].includes(s.foundation)?line('Existing setup','$0'):'')+line('7-day launch assistance','Included')
}
const allocation=r=>line('Available budget',usd(r.available))+line('Budget applied',usd(r.applied))+line('Remaining for other work',usd(r.left))+line('Extra for approval',usd(r.extra),'sum')
function budget(r){
 return `<div class="budget"><h3>${s.partner==='member'?'Your monthly budget':'Partnership example'}</h3>${select('partner','Partnership status',[['prospect','Exploring a partnership'],['member','Active monthly partner']])}${select('plan','Monthly service budget',[[3200,'$3,200 • 40 hrs at $80'],[4900,'$4,900 • 70 hrs at $70']])}${field('spent','Already allocated ($)','number','min=0 step=0.01 max='+s.plan)}<div id="allocation">${allocation(r)}</div><small>Same benefits. Hours shown assume all funds go to eligible hourly work. Projects, setup and training draw from the same budget. AOC verifies the balance.</small></div>`
}
function sidebar(r){
 let delta=r.total-previous
 return `<div class="total"><div class="pricehead"><h2>Your build</h2><span class="chip">${r.tier}</span></div><div class="pricehead"><strong aria-live="polite">${r.total?usd(r.total):'Select setup'}</strong>${previous&&delta?`<span class="delta">${delta>0?'+':'−'}${usd(Math.abs(delta))}</span>`:''}</div><small>${r.flags.length?'Provisional subtotal • review needed':'Preliminary estimate • USD'}</small></div><div class="lines">${breakdown(r,true)}${r.flags.length?notice(r.flags.map(esc).join('<br>'),'warn'):''}</div>${budget(r)}`
}
function roi(){
 let t=Number(s.hours)*.8,v=t*Number(s.rate),cash=Number(s.outside||0)+Number(s.software||0)
 return (cash?notice('Potential direct expense reduction of '+usd(cash)+' per month if fully replaced. Verify before counting savings.'):'')+(t&&v?notice(`Assuming 80% of manual time is reclaimed, you could redirect ${+t.toFixed(1)} hours each month, worth ${usd(v)}. Estimated capacity payback is ${(estimate(s).total/v).toFixed(1)} months before software costs. This is illustrative capacity, not cash savings.`):'')
}
function fast(){
 return s.mode==='quick'&&s.description===areas[s.area].short&&!needsData(s)&&s.foundation==='ready'&&s.teamCount===1&&s.people<=4&&!s.services.length&&s.meeting==='none'&&s.training==='none'
}
function summary(r){
 return title('Your estimate','Review your selections. This preliminary estimate is free and subject to scope confirmation.')+(s.sample?sampleNav():'')+
 `<div class="start"><i class="icon">${icon(s.mode==='setup'?'Layers':areas[s.area].icon)}</i><div><h3>${s.mode==='setup'?'Initial setup':areas[s.area].name}</h3><p class="small">${r.tier} · ${s.mode==='setup'?'Workspace and data services':esc(appsText())}</p></div></div>${breakdown(r)}${line('Full project estimate',usd(r.total),'sum')}<div id="summaryBudget">${notice('<b>'+(s.partner==='member'?'Proposed allocation':'Illustration only')+'</b>'+allocation(r))}</div>`+
 (r.flags.length?notice('<b>Before we quote</b><br>'+r.flags.map(esc).join('<br>')+'<br>Unresolved work could change this subtotal.','warn'):'')+
 `<details><summary>Scope, responsibilities and testing</summary><pre>${esc(scopeText())}</pre><p>Testing covers the agreed workflow, exceptions and handover. Larger builds may require architecture review, founder oversight and phase-by-phase approval. The quote specifies responsibilities, dependencies, exclusions, acceptance tests, dates and payment milestones.</p></details>
 <details><summary>Software & operating costs</summary><p>Plan and usage fees are separate. You own your accounts. ${s.monthly?esc(s.monthly)+' estimated runs per month. ':''}We’ll check the required plans, run volume and AI usage with you.</p></details>
 ${s.mode==='setup'?'':`<details><summary>Optional ROI predictor</summary><div class="pair">${field('hours','Monthly manual hours','number','min=0')}${field('rate','Value per hour ($)','number','min=0')}</div><div class="pair">${field('outside','Replaceable provider cost ($/mo)','number','min=0 step=0.01')}${field('software','Replaceable software ($/mo)','number','min=0 step=0.01')}</div><div id="roi">${roi()}</div></details>`}
 <div class="row top">${btn('print',icon('Download')+' Print / save PDF','secondary')}${btn('go:apps','Review setup')}</div>`+
 notice('No payment is due. Nothing is reserved or deducted until you approve the work. Portal estimates and quote tracking are planned.')
}
function request(r){
 return title(r.cta,s.partner==='member'?'Review your request before it goes to AOC Support.':'Custom builds are available to active monthly partners. Explore a partnership from $3,200 per month.')+
 notice('Private review only. Preview the message that would go to <b>'+r.route+'</b>. Nothing will be sent.')+
 field('contact','Contact name (sample only)')+field('email','Business email (sample only)','email')+field('date','Preferred timing (optional)','text')+field('notes','What else should we know?','textarea')+
 group('What happens next?',`<p>${r.tier==='Quick'&&!r.flags.length?'For clear requests we confirm one price covering review, setup as selected and testing.':'We confirm the requirements before providing a fixed price.'}</p><p>Sending information is free. If routine scoping is needed, we agree on a cap first and charge only for approved time used. Substantial planning gets its own deliverables and price for approval.</p><p>We confirm dependencies, exclusions, client inputs, acceptance tests, dates and payment milestones in writing before work starts.</p>`)
}
function scopeText(){
 let setup=s.mode==='setup',a=areas[s.area]
 return [setup?'Initial setup':a.name,s.description,!setup&&'Apps · '+appsText(),!setup&&'Timing · '+s.frequency+(s.monthly?', '+s.monthly+' runs per month':''),!setup&&'Approach · '+s.solution+' / '+s.action+' / '+s.approvals+' review path(s)',!setup&&'Team · '+s.people+' people across '+s.teamCount+' team(s)',!setup&&'Rules · '+s.rules+' / Risk · '+(s.features.some(k=>riskKeys.includes(k))?'high':s.risk)+' / Connector · '+s.app,!setup&&'Information · '+s.source+(s.source==='ready'?'':' / preparation by '+s.prep),!setup&&needsData(s)&&s.sources,!setup&&needsData(s)&&s.examples,s.details,'Setup · '+s.foundation,hasSetup(s)&&[s.ai,s.google&&s.workspace,s.database&&'Database '+s.dbTables+' tables, '+s.dbMigration].filter(Boolean).join(', '),s.area===1&&!setup&&!s.features.some(k=>k.startsWith('Publish'))&&'Publishing stays with your team.'].filter(Boolean).join('\n')
}
function report(){
 const r=estimate(s)
 return ['AOC | Preliminary project estimate (USD)',s.sample?'Illustrative sample • '+s.sampleLabel:'',new Date().toLocaleDateString('en-US'),'',scopeText(),'',...r.items.map(x=>x.name+'    '+usd(x.price)),'Total estimate    '+usd(r.total),'',s.partner==='member'?'Proposed partner allocation':'Illustration only • monthly partnership required for builds','Plan '+usd(s.plan)+' / previously allocated '+usd(s.spent),'Available '+usd(r.available)+' / applied '+usd(r.applied),'Remaining '+usd(r.left)+' / additional approval '+usd(r.extra),...r.flags.map(x=>'Review needed • '+x),'','Seven days of launch assistance included. Further help uses regular partnership hours. Defects follow the agreed warranty.','Software and usage are separate. Testing, basic instructions and safeguards included.','No payment, budget reservation or work starts with this request. Subject to confirmation of scope, dates, responsibilities, testing, exclusions and payment milestones.',s.contact,s.email,s.date,s.notes].join('\n')
}
const views={build,apps,scope,data,delivery,estimate:summary,request}
function render(scroll=false){
 let r=estimate(s),all=steps(),i=all.indexOf(page),next=all[i+1]
 $('#reset').hidden=page==='home'
 if(page==='home')app.innerHTML=home()
 else if(page==='areas')app.innerHTML=categories()
 else if(page==='legacy')app.innerHTML=`<div class="intro">${title('Legacy Services','One-off ecommerce projects remain open to non-members.')}</div><div class="sheet" style="max-width:680px;margin:auto"><h2>Request a project quote</h2><p>Store builds, platform migrations, CRO and accessibility work are quoted separately. Prepaid on-call support is $1,500 for 10 hours at $150 per hour.</p>${notice('The Legacy estimator is outside this automation preview. For one-off projects, contact solutions@alwaysopencommerce.com.')}<div class="actions">${btn('home','Back to estimators')}</div></div>`
 else {

 const nav=all.map((k,j)=>`<button class="nav ${page===k?'active':''}" data-act="go:${k}" ${page===k?'aria-current="step"':''}><span class="num">${j<i?icon('Check'):j+1}</span>${names[k]}</button>`).join('')
 app.innerHTML=`<div class="layout"><nav>${btn('areas',''+' Business areas')}${nav}<hr><small>Preview only. Nothing is saved or submitted.</small></nav><main class="sheet"><div class="mobilenav">${btn('areas',''+' Business areas')}${selectNav(all)}</div><div class="eyebrow">Step ${i+1} of ${all.length} · ${names[page]}</div>${views[page](r)}<div class="actions">${btn('go:'+(all[i-1]||'areas'),''+' Back','secondary')}${btn(next?'go:'+next:'preview',(page==='estimate'?r.cta:page==='request'?'Preview request':next==='estimate'?'View estimate':'Continue')+' '+'','primary')}</div></main><aside class="${mobile?'open':''}">${sidebar(r)}</aside><button class="mobile" aria-expanded="${mobile}" data-act="mobile"><span>${icon('Calculator')} ${mobile?'Close build':'Your build'}</span><b>${usd(r.total)} ${icon('ChevronDown')}</b></button></div>`
 previous=r.total
 }
 if(scroll)window.scrollTo(0,0)
}
function selectNav(all){return `<select aria-label="Estimate steps" id="jump">${all.map(k=>`<option value="${k}" ${page===k?'selected':''}>${names[k]}</option>`).join('')}</select>`}
function modal(title,html){dialog.innerHTML=`<div class="pricehead"><h2>${title}</h2>${btn('close','Close '+icon('X'))}</div>${html}`;dialog.showModal()}
function go(to){
 if(['estimate','request','preview'].includes(to)){
 let missing=s.mode!=='setup'&&!s.description.trim()?'build':s.foundation==='configure'&&!hasSetup(s)||s.mode!=='setup'&&!s.apps.trim()?'apps':''
 if(missing){modal('A little more information',`<p>${missing==='build'?'Please describe your process.':s.foundation==='configure'&&!hasSetup(s)?'Select a setup service or change your readiness choice.':'Enter the apps involved or type “Not sure”.'}</p>${btn('go:'+missing,'Review '+names[missing],'primary')}`);return}
 }
 if(to==='preview'){let r=estimate(s);modal('Request preview',`<p class="note">To ${r.route}<br>${r.cta} · No message sent</p><pre>${esc(report())}</pre>${btn('print','Print / save PDF','secondary')}`);return}
 if(dialog.open)dialog.close()
 mobile=false;page=to;render(true)
}
function toggleFeature(k,on){
 let f=new Set(s.features)
 if(on)f.add(k);else f.delete(k)
 if(k==='Publish approved WordPress drafts'&&on)f.add('Create WordPress drafts')
 if(k==='Create WordPress drafts'&&!on)f.delete('Publish approved WordPress drafts')
 s.features=[...f]
 if(!on&&!s.features.length&&s.autoBase){
 const a=areas[s.area]
 if(s.description===a.desc)s.description=a.short
 if(s.apps===fresh(s.area,'full').apps)s.apps=fresh(s.area).apps
 s.mode='quick';s.autoBase=false
 if(s.area===3&&s.autoRisk)s.risk='low'
}
 if(on&&s.mode==='quick'){
 s.autoBase=true;s.autoRisk=s.risk==='low'
 const a=areas[s.area]
 if(s.description===a.short)s.description=a.desc
 if(s.apps===fresh(s.area).apps)s.apps=fresh(s.area,'full').apps
 s.mode='full'
 if(s.area===3)s.risk='high'
 }
}
function start(area,mode){
 let {plan,spent,partner}=s
 s={...fresh(area,mode),plan,spent,partner};answer='';previous=0
}
function suggest(){
 let d=s.description.toLowerCase(),a=areas[s.area]
 if(!d.trim())return modal('Describe your process','<p>Enter a short example first.</p>')
 let terms=d.split(/[.,;\n]/).filter(p=>!/\b(no|not|without|manually|ourselves|my team|our team|don.t)\b/.test(p)).join(' ')
 let matches=a.features.filter(([k])=>k.toLowerCase().split(' ').filter(w=>w.length>3&&terms.includes(w)).length>=2)
 if(s.area===1){
 let hints=[/social (copy|posts|variations|content)/,/research/,/generate images|create images/,/branded/,/editorial approval/,/wordpress drafts?/,/publish .*wordpress/,/publish .*social/,/schedul/,/performance/]
 matches=a.features.filter((x,i)=>hints[i].test(terms))
 }
 if(s.area===1&&/blog|content machine|generate .*draft/.test(terms)&&s.mode==='custom')s.mode='full'
 if(matches.length)for(let [k] of matches)toggleFeature(k,true)
 if(/agent|decide which tool/.test(terms))s.solution='agent'
 if(/issue refunds|transfer funds|write stock|grant access/.test(terms))s.risk='high'
 let apps=['Google Sheets','Shopify','Slack','Help Scout','HubSpot','Gmail','Google Docs','WordPress','LinkedIn','Google Drive','Wave','ChatGPT','Claude','ShipStation'].filter(x=>terms.includes(x.toLowerCase()))
 if(apps.length)s.apps=apps.join(', ')
 answer=(matches.length?'Added matching selections. Review the highlighted options below.':'No extra capabilities selected automatically.')+' Check the apps, risk and scope before continuing.'
 render()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile&&!dialog.open){mobile=false;render()}})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const [cmd,k]=el.dataset.act.split(':')
 if(cmd==='close')return dialog.close()
 if(cmd==='home'||cmd==='areas'||cmd==='legacy')return go(cmd)
 if(cmd==='go')return go(k)
 if(cmd==='reset')return modal('Start over?',`<p>Clear this estimate and its sample budget?</p><div class="actions">${btn('close','Keep editing')}${btn('clear','Clear estimate','primary')}</div>`)
 if(cmd==='clear'){s=fresh();return go('home')}
 if(cmd==='area'){start(+k,+k===1?'full':'quick');return go('build')}
 if(cmd==='setup'){start(1,'setup');return go('apps')}
 if(cmd==='suggest')return suggest()
 if(cmd==='voice'){
 let x=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
 x.onresult=e=>{s.description=e.results[0][0].transcript;render()};x.onerror=()=>{answer='Dictation unavailable. Enter your description directly.';render()};x.start();el.textContent='Listening…';x.onend=()=>{el.textContent='Dictate'};return
 }
 if(cmd==='preview')return go('preview')
 if(cmd==='print'){if(dialog.open)dialog.close();$('#print').innerHTML='<h2>Always Open Commerce</h2><pre>'+esc(report())+'</pre>';window.print();return}
 if(cmd==='mobile'){mobile=!mobile;return render()}
 if(cmd==='sample'){
 s=sample(Number(k));previous=0;answer=''
 return go('estimate')
 }
 if(cmd==='remove'){
 if(s.features.includes(k))toggleFeature(k,false)
 else if(s.meeting===k)s.meeting='none'
 else if(s.training===k)s.training='none'
 else s.services=s.services.filter(x=>x!==k)
 render()
 }
})
function update(el){
 let k=el.name||el.id,v=el.value
 if(k==='jump')return go(v)
 if(k==='risk')s.autoRisk=false
 if(k==='mode'){
 if(s.sample){start(s.area,v);return}
 s.autoBase=false
 const current=areas[s.area],old=s.description
 const n=fresh(s.area,v)
 if(old&&![current.short,current.desc].includes(old))n.description=old
 Object.assign(s,{mode:v,features:[],description:n.description,apps:s.apps===current.apps||s.apps===fresh(s.area).apps?n.apps:s.apps})
 if(s.area===3)s.risk=n.risk
 answer=''
 }else if(k==='features')toggleFeature(v,el.checked)
 else if(Array.isArray(s[k]))s[k]=el.checked?[...s[k],v]:s[k].filter(x=>x!==v)
 else if(typeof s[k]==='boolean')s[k]=el.checked
 else if(k==='plan'){s.plan=+v;s.spent=Math.min(s.spent,s.plan)}
 else if(el.type==='number'){s[k]=Math.min(+el.max||1e8,Math.max(+el.min||0,el.step==='0.01'?Math.round(Number(v)*100)/100:Math.floor(+v)))}
 else s[k]=v
 if(hasSetup(s))s.services=s.services.filter(x=>x!=='video')
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.type==='number'){
 update(el)
 if(el.id==='spent'){
 let r=estimate(s);$('#allocation').innerHTML=allocation(r);if($('#summaryBudget'))$('#summaryBudget').innerHTML=notice((s.partner==='member'?'Proposed allocation':'Illustration only')+allocation(r))
 }else if(['rate','hours','outside','software'].includes(el.id))$('#roi').innerHTML=roi()
 else if(el.id!=='monthly'){let r=estimate(s);$('aside').innerHTML=sidebar(r);$('.mobile b').textContent=usd(r.total)}
 }else if(['textarea','text','email'].includes(el.type)){
 update(el)
 if(el.id==='description'&&page==='build'&&!fast()){
 const skip=document.querySelector('main .note [data-act="go:estimate"]')
 if(skip)skip.parentNode.hidden=true
 }
 }
})
document.addEventListener('change',e=>{
 const el=e.target
 if(['text','email','textarea'].includes(el.type))return
 update(el)
 if(el.id==='jump')return
 if(el.type==='number'){
 el.value=s[el.id]
 if(['people','teamCount'].includes(el.id)){
 const sel=$('#jump')
 if(sel)sel.innerHTML=steps().map(k=>'<option value="'+k+'" '+(page===k?'selected':'')+'>'+names[k]+'</option>').join('')
 }
 return
 }
 let old=$('aside')?.scrollTop||0,focus=el.id,radio=el.name,value=el.value
 if(page==='data'&&!needsData(s))return go('scope')
 render()
 if(focus)document.getElementById(focus)?.focus({preventScroll:true})
 else if(radio)[...document.getElementsByName(radio)].find(x=>x.value===value)?.focus({preventScroll:true})
 if($('aside'))$('aside').scrollTop=old
})
render()
