import {topics,initTopic,example,infer,reconcile,choices,origins,outputs,volumes,scopeInfo} from './ecommerce.mjs'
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
let s=fresh(),page='home',mobile=false,completed=null,answer=''
const names={build:'Describe your process',scope:'Process and scope',apps:'Apps and software',data:'Documents and data',delivery:'Delivery and support',estimate:'Your estimate',request:'Request a quote'}
const steps=()=>s.mode==='setup'?['apps','delivery','estimate','request']:['build','scope','apps',...(needsData(s)?['data']:[]),'delivery','estimate','request']
const more=(label,content)=>'<details><summary>'+label+'</summary><div class="choices">'+content+'</div></details>'
const field=(key,label,type='text',props='')=>`<label class="field">${label}${type==='textarea'?`<textarea id="${key}" maxlength="4000" ${props}>${esc(s[key])}</textarea>`:`<input id="${key}" type="${type}" value="${esc(s[key])}" ${props}>`}</label>`
const select=(key,label,options)=>`<label class="field">${label}<select id="${key}">${options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${s[key]==v?'selected':''}>${esc(l)}</option>`}).join('')}</select></label>`
const option=(key,value,label,price='',desc='')=>{
 let multi=Array.isArray(s[key]),bool=typeof s[key]==='boolean',on=multi?s[key].includes(value):bool?s[key]:s[key]===value
 return `<label class="option ${on?'on':''}"><input name="${key}" type="${multi||bool?'checkbox':'radio'}" value="${esc(value)}" ${on?'checked':''}><span class="grow">${esc(label)}${desc?`<small>${esc(desc)}</small>`:''}</span><span class="amount">${price}</span></label>`
}
const options=(key,rows)=>rows.map(row=>option(key,...row)).join('')
function home(){
 const card=(id,art,h,p,action)=>btn(id,`<div class="art">${art.map(i=>`<i>${icon(i)}</i>`).join('<b></b>')}</div><h2>${h}</h2><p>${p}</p><span class="primary">${action} ${''}</span>`,'card')
 return `<div class="intro"><div class="eyebrow">Free project estimator</div>${title('What would you like to build?','Choose a service to explore your options and get a preliminary estimate.')}</div><div class="landing">${card('areas',['Mail','Workflow','FileText'],'AI Agents & Automations','Start with a simple alert, set up your AI workspace or connect a process across teams. See your estimate update as you choose.','Explore automations')}${card('legacy',['Package','Store','ShoppingCart'],'Legacy Services','Plan an ecommerce migration, a new store or improvements to your existing site. One-off projects are open to everyone.','View project options')}</div><p class="center">${icon('ShieldCheck')} Private preview. Sample inputs stay in this tab. Requests and payments are disabled.</p>`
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
 quickExample:indices.length?'':description,sample:true,sampleLabel:label,software:0,outside:0,contact:'Sample project lead',email:'review@example.com',date:'Next available start',notes:'Please confirm requirements and the price before beginning work.'}
}
function areaCard(a,i){
 return btn('area:'+i,'<i class="icon">'+icon(a.icon)+'</i><h3>'+a.name+'</h3><small>'+a.summary+'</small><span class="row link">From '+usd(a.low)+'</span>','card')
}
function examplePanel(){
 const topic=topics[s.topic],label=topic?.label||samples[s.area][0],description=topic?.description||samples[s.area][1]
 return '<button class="link" data-act="toggleExample" aria-expanded="false" aria-controls="examplePanel">View Example</button><section id="examplePanel" hidden><div class="note"><h3>'+esc(label)+' example</h3><p>'+esc(description)+'</p>'+btn('useExample','Use this example','secondary')+'<p class="small">Loads sample answers for you to review and edit.</p></div></section>'
}
function categories(){
 return `<div class="row top">${btn('home',''+' All estimators')}<small>AI Agents & Automations</small></div>${title('What would you like to automate?','Choose the business area that best fits your process.')}<div class="areas">${areas.map(areaCard).join("")}</div>
 <div class="start"><i class="icon">${icon('Layers')}</i><div class="grow"><h3>Just need initial setup?</h3><p class="small">Set up ChatGPT Business, Claude Team, Google Workspace or a database. You can also add setup to any build.</p></div>${btn('setup','Estimate setup '+'','secondary')}</div>
 <p class="center">Estimates are free. Custom automations, agents and AI Commerce System builds require an active monthly partnership.</p>`
}
function topicMenu(){
 const card=(a,i)=>btn('topic:'+i,'<i class="icon">'+icon(a.icon)+'</i><h3>'+esc(a.name)+'</h3><small>'+esc(a.summary)+'</small>','card')
 const other=topics[8]
 return '<div class="row top">'+btn('areas','Business areas')+'<small>Ecommerce Operations</small></div>'+title('What would you like to automate?','Choose the closest match to describe your process.')+'<div class="areas">'+topics.slice(0,8).map(card).join('')+'</div>'+btn('topic:8','<i class="icon">'+icon(other.icon)+'</i><div class="grow"><h3>'+other.name+'</h3><small>'+other.summary+'</small></div>','start')
}
function appsText(){
 const list=s.apps.split(',').map(k=>k.trim()).filter(Boolean)
 if(s.features.some(k=>k.includes('WordPress'))&&!list.some(k=>k.toLowerCase()==='wordpress'))list.push('WordPress')
 return list.join(', ')
}

function build(){
 const topic=topics[s.topic],a=topic?{...topic,short:topic.description}:areas[s.area]
 return title('Describe your process',topic?.guide||'Tell us what starts the work, what happens next and what you want to automate.')+
 '<div class="row top"><b>'+a.name+'</b>'+(topic?btn('go:topics','Change selection'):'')+'</div>'+examplePanel()+
 field('description','Your process description','textarea','placeholder="Describe your process here…"')+
 '<div class="row tools">'+(window.SpeechRecognition||window.webkitSpeechRecognition?btn('voice',icon('Mic')+' Dictate'):'')+'</div>'+
 '<p class="small muted">Use sample information only. Leave out passwords and private records.</p>'+
 (s.sample?notice('Illustrative sample loaded. Review or edit the answers before continuing.'):'')+
 more('Optional ROI predictor','<p>Estimate the value of time saved. This does not affect your build price.</p><div class="pair">'+field('hours','Monthly hours','number','min=0')+field('rate','Hourly cost ($)','number','min=0')+'</div>')
}
function modeField(){
 return select('mode','How involved is the process?',[['quick','One straightforward action'],['full','Several steps or handoffs'],['custom','Other or not sure yet']])+
 (s.savedScope?notice((s.mode==='quick'?'<b>Single action</b><p>'+esc(s.description)+'</p>':'')+btn('restoreScope','Restore previous workflow')):'')
}
function confirmScope(mode){
 const quick=mode==='quick',a=areas[s.area],n=s.features.length
 const sampleQuick=s.sample&&s.topic==null
 const desc=sampleQuick?a.short:s.topic!=null&&s.task!=='Not sure yet'?s.task:''
 const apps=sampleQuick?fresh(s.area).apps:s.apps
 const reduced={...s,features:[],additional:[],mode}
 modal(quick?'Simplify your automation?':'Set aside the selected steps?',
 '<p>'+(n?'This removes '+n+' selected '+(n===1?'step':'steps')+' from the estimate. ':'')+'You can restore the previous workflow by choosing “Several steps or handoffs”.</p>'+
 (n?'<ul>'+s.features.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul>':'')+
 (quick?'<label class="field">What single action should it perform?<textarea id="singleTask" maxlength="4000" placeholder="'+esc(a.short)+'">'+esc(desc)+'</textarea></label><label class="field">Apps involved<input id="singleApps" type="text" value="'+esc(apps)+'"></label>':'')+
 notice('Preliminary estimate if you switch <b>'+usd(estimate(reduced).total)+'</b>')+
 '<div class="actions">'+btn('close','Keep current scope','secondary')+btn('switchScope:'+mode,quick?'Simplify automation':'Set aside steps','primary')+'</div>')
}
function switchScope(mode){
 const quick=mode==='quick'
 if(quick&&!$('#singleTask').value.trim()){
 const input=$('#singleTask')
 input.setCustomValidity('Describe one action to continue.')
 input.reportValidity()
 input.oninput=()=>input.setCustomValidity('')
 return
 }
 if(!s.savedScope){
 const keys=['description','apps','features','channels','sampleLabel','inferred','quickExample','autoBase','additional','task','output','origin','destination','livePrice','ecoTitle','frequency','monthly','sources','examples','hours','rate']
 s.savedScope=Object.fromEntries(keys.map(key=>[key,s[key]]))
 }
 s.mode=mode;s.features=[];s.autoBase=false
 if(s.topic!=null)s.additional=[]
 if(quick){
 s.description=$('#singleTask').value.trim()
 s.apps=$('#singleApps').value.trim()
 s.inferred=s.description
 s.quickExample=s.description===areas[s.area].short?s.description:''
 if(s.sample){
 s.sampleLabel=s.description===areas[s.area].short?areas[s.area].quick:'Single action'
 s.hours='';s.rate='';s.monthly='';s.frequency='As events happen';s.sources='';s.examples=''
 }
 }
 if(s.topic!=null)reconcile(s)
 answer='';dialog.close();render()
}
function restoreScope(){
 Object.assign(s,s.savedScope)
 delete s.savedScope
 s.mode='full'
 if(s.topic!=null)reconcile(s)
 answer='Previous workflow restored.'
}
function ecommerceScope(){
 const a=topics[s.topic],extra=choices(s)
 const locked=s.features.some(k=>!s.additional.includes(k))||s.output==='channels'
 return title('Process and scope',a.name)+
 (answer?'<p class="small muted">'+esc(answer)+'</p>':'')+
 select('task',a.question,[...a.tasks,'Not sure yet'])+
 select('origin','Where does the information come from?',origins)+
 select('output','What should happen to the result?',outputs)+
 (s.output==='channels'?field('destination','Which channels?'):'')+
 (s.topic===8&&s.action!=='review'?option('livePrice','yes','Update live prices'):'')+
 select('products','About how many products or SKUs per run?',volumes)+
 (locked?notice('This selection requires a multi-step workflow. Change the task or result above to simplify it.'):modeField())+
 (s.mode==='full'&&extra.length?more('Additional steps',extra.map(k=>option('additional',k,k)).join('')):'')+
 (s.features.some(k=>riskKeys.includes(k))?notice('This action requires sensitive operation testing. The allowance is applied once.'):select('risk','Could an error affect money, inventory, orders or sensitive records?',[['low','No'],['high','Yes, enhanced safeguards required'],['unknown','Not sure, review required']]))+
 scopeDetails()
}
function scope(){
 if(s.topic!=null)return ecommerceScope()
 const a=areas[s.area],f=s.features
 return title('Process and scope','Check the suggested answers and change anything that doesn’t fit.')+
 (answer?'<p class="small muted">'+esc(answer)+'</p>':'')+
 modeField()+
 (s.mode==='full'||f.length?'<p class="small muted">'+a.full+' · '+a.desc+'</p>':'')+
 more('What should it do?'+(f.length?' ('+f.length+' selected)':''),'<p>Choose any additional steps. These use the multi-step workflow.</p>'+
 a.features.map(([k])=>option('features',k,k,'',k==='Publish approved WordPress drafts'?'Also creates a WordPress draft.':'')).join('')+
 (f.includes('Publish to social channels')?field('channels','Social channels','number','min=1 max=30'):''))+
 select('action','What happens before an action is taken?',[['review','Draft, notify or update a simple tracker'],['approved','A person approves the action'],['automatic','Execute automatically within agreed limits']])+
 (s.features.some(k=>riskKeys.includes(k))?notice('This action requires sensitive operation testing. The allowance is applied once.'):select('risk','Could an error affect money, inventory, orders or sensitive records?',[['low','No'],['high','Yes, enhanced safeguards required'],['unknown','Not sure, review required']]))+
 scopeDetails()
}
function scopeDetails(){
 return more('Rules, approvals and team size',
 select('solution','How should decisions be made?',[['workflow','Follow defined steps'],['agent','Let an AI agent choose actions']])+
 select('rules','Additional business rules or exceptions',[['simple','Straightforward rules, up to 10'],['some','11–30 additional rules'],['many','31–100 additional rules'],['large','101 or more'],['unknown','Not sure, review a sample']])+
 select('approvals','Extra approval paths beyond those already selected',[['one','None or one standard review'],['multiple','Different reviewers by situation'],['staged','Multiple approval stages']])+
 `<div class="pair">${field('people','People using it','number','min=1 max=9999')}${field('teamCount','Teams involved','number','min=1 max=100')}</div>`+
 group('Any dependencies?',options('blocks',['Restricted system access','Inconsistent data','Missing approvals or dependencies','Cross-team planning required'].map(x=>[x,x])))+
 (s.blocks.length||s.app==='custom'||s.risk!=='low'||s.features.some(k=>riskKeys.includes(k))?field('details','Systems, actions, owners and constraints to confirm','textarea'):''))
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

 return title('Apps and software','Which apps does the process use?')+
 field('apps','Apps involved','text','placeholder="e.g. Shopify, Slack"')+
 (s.features.some(k=>k.includes('WordPress'))?'<p class="small">WordPress is included.</p>':'')+
 select('foundation','Are the accounts already connected?',[['ready','Yes, ready to use'],['reuse','AOC has already set this up'],['partial','One connection needed'],['configure','Set up a workspace or database'],['unknown','Not sure']])+
 (s.foundation==='configure'?setupFields():'')+
 select('app','What kind of connection is needed?',[['native','Standard integrations'],['api','Extra field mapping'],['custom','Custom or restricted system'],['unknown','Not sure']])+
 select('frequency','How often should it run?',['As events happen','Hourly','Daily','Weekly','Monthly','On demand'])+
 (s.mode==='quick'?select('source','Are the instructions and data ready?',[['ready','Yes, or no preparation needed'],['organize','Needs organizing'],['missing','Information is missing'],['unknown','Not sure']]):'')
}
function data(){
 return title('Documents & data','Check that the information is complete, consistent and available.')+
 select('source','Readiness',[['ready','Ready to use'],['organize','Needs organizing'],['missing','Missing or held by staff'],['unknown','Review with AOC']])+
 (['missing','organize'].includes(s.source)?select('prep','Who will prepare the material?',[['client','Our team will provide it'],['shared','Split the work with AOC'],['aoc','AOC will prepare it']]):'')+
 more('Add source details (optional)', field('sources','Where is it kept?','text','placeholder="e.g. Shared drive and Shopify"')+
 field('examples','Which samples, rules or exceptions can you provide?','textarea')+
 '<p>Use redacted samples only.</p>')
}
function delivery(){
 const extra=(key,ids)=>options(key,[...(key==='services'?[]:[['none',key==='meeting'?'Standard coordination':'No extra training']]),...ids.map(id=>[id,extras[id][0]])])
 return title('Delivery and support','Your build includes testing, basic operating instructions and seven days of launch assistance at no charge.')+
 '<p class="small muted">Additional support after seven days uses regular service hours. Defects follow the agreed warranty.</p>'+
 more('Additional meetings',extra('meeting',['kickoff','meet']))+
 more('Documentation and handover',(hasSetup(s)?'<p>Recorded setup walkthrough included.</p>':'')+extra('services',[...(hasSetup(s)?[]:['video']),'sop','map','tech']))+
 more('Live training',extra('training',['operator','team','admin']))
}
function grouped(r){
 const groups=[['Automation',['build','scope']],['Apps and setup',['apps']],['Data preparation',['data']],['Delivery and training',['delivery']]]
 return groups.map(([label,keys])=>[label,r.items.reduce((t,x)=>t+(keys.includes(x.step)?x.price:0),0)]).filter(x=>x[1])
}
function sidebar(){
 const r=completed
 const value=r?.total?usd(r.total):'To estimate'
 return '<div class="total"><h2>Your build</h2><strong aria-live="polite">'+value+'</strong><br><small>Preliminary estimate · USD</small></div><div class="lines">'+
 (r?.total?grouped(r).map(([label,cost])=>line(label,usd(cost))).join(''):'')+
 '<p class="small muted">'+(page==='estimate'||page==='request'?'Final pricing follows review.':r?.total?'Updates as you change your selections.':'Complete the first section to see an estimate.')+'</p>'+
 (r?.flags.length?'<p class="small">Some details need review.</p>':'')+'</div>'
}
function refreshPrice(){
 if(!completed||!$('aside'))return
 completed=estimate(s)
 $('aside').innerHTML=sidebar()
 $('button.mobile b').innerHTML=(completed.total?usd(completed.total):'Your estimate')+' '+icon('ChevronDown')
}
function roi(){
 let t=Number(s.hours)*.8,v=t*Number(s.rate),cash=Number(s.outside||0)+Number(s.software||0)
 return (cash?notice('Potential direct expense reduction of '+usd(cash)+' per month if fully replaced. Verify before counting savings.'):'')+(t&&v?notice(`Assuming 80% of manual time is reclaimed, you could redirect ${+t.toFixed(1)} hours each month, worth ${usd(v)}. Estimated capacity payback is ${(estimate(s).total/v).toFixed(1)} months before software costs. This is illustrative capacity, not cash savings.`):'')
}
function summary(r){
 return title('Your estimate','Review your selections. This preliminary estimate is free and subject to scope confirmation.')+(s.sample?notice('Illustrative sample · '+esc(s.sampleLabel)+' '+btn('go:build','Edit answers')):'')+

 '<div class="start"><i class="icon">'+icon(s.mode==='setup'?'Layers':areas[s.area].icon)+'</i><div><small>Estimated implementation price</small><h2>'+usd(r.total)+'</h2></div></div>'+
 (r.flags.length?notice('<b>Details to confirm</b><br>'+r.flags.map(esc).join('<br>'),'warn'):'')+
 more('Your project breakdown',grouped(r).map(([k,n])=>line(k,usd(n))).join('')+'<p>Testing, operating instructions and seven days of launch assistance are included.</p>')+
 more('Your process and answers','<pre>'+esc(scopeText())+'</pre><p>'+r.items.map(x=>esc(x.name)).join(' · ')+'</p>')+
 more('Assumptions and running costs','<p>Subscriptions and usage are separate. We confirm access and delivery requirements before work begins.</p>')+
 `${s.mode==='setup'?'':`<details><summary>Optional ROI predictor</summary><div class="pair">${field('hours','Monthly manual hours','number','min=0')}${field('rate','Value per hour ($)','number','min=0')}</div><div class="pair">${field('outside','Replaceable provider cost ($/mo)','number','min=0 step=0.01')}${field('software','Replaceable software ($/mo)','number','min=0 step=0.01')}</div><div id="roi">${roi()}</div></details>`}
 <div class="row top">${btn('print',icon('Download')+' Print / save PDF','secondary')}${btn('go:apps','Review setup')}</div>`+
 '<p class="small muted">Requesting a quote is free. We’ll confirm the scope and price before any work starts.</p>'
}
function request(r){
 return title(r.cta,'Review your request before it goes to AOC Support.')+
 notice('Private review only. Preview the message that would go to <b>'+r.route+'</b>. Nothing will be sent.')+
 field('contact','Contact name (sample only)')+field('email','Business email (sample only)','email')+field('date','Preferred timing (optional)','text')+field('notes','What else should we know?','textarea')+
 group('What happens next?',`<p>${r.tier==='Quick'&&!r.flags.length?'For clear requests we confirm one price covering review, setup as selected and testing.':'We confirm the requirements before providing a fixed price.'}</p><p>Sending information is free. If routine scoping is needed, we agree on a cap first and charge only for approved time used. Substantial planning gets its own deliverables and price for approval.</p><p>We confirm dependencies, exclusions, client inputs, acceptance tests, dates and payment milestones in writing before work starts.</p>`)
}
function scopeText(){
 let setup=s.mode==='setup',a=areas[s.area]
 return [setup?'Initial setup':a.name,scopeInfo(s),s.description,!setup&&'Apps · '+appsText(),!setup&&'Timing · '+s.frequency+(s.monthly?', '+s.monthly+' runs per month':''),!setup&&'Approach · '+s.solution+' / '+s.action+' / '+s.approvals+' review path(s)',!setup&&'Team · '+s.people+' people across '+s.teamCount+' team(s)',!setup&&'Rules · '+s.rules+' / Risk · '+(s.features.some(k=>riskKeys.includes(k))?'high':s.risk)+' / Connector · '+s.app,!setup&&'Information · '+s.source+(s.source==='ready'?'':' / preparation by '+s.prep),!setup&&needsData(s)&&s.sources,!setup&&needsData(s)&&s.examples,s.details,'Setup · '+s.foundation,hasSetup(s)&&[s.ai,s.google&&s.workspace,s.database&&'Database '+s.dbTables+' tables, '+s.dbMigration].filter(Boolean).join(', '),s.area===1&&!setup&&!s.features.some(k=>k.startsWith('Publish'))&&'Publishing stays with your team.'].filter(Boolean).join('\n')
}
function report(){
 const r=estimate(s)

 return ['AOC | Preliminary project estimate (USD)',s.sample?'Illustrative sample':'',scopeText(),r.items.map(x=>x.name).join(', '),...grouped(r).map(([label,n])=>label+'    '+usd(n)),'Estimated total    '+usd(r.total),...r.flags,'Seven days of launch assistance included. Additional assistance uses regular service hours.','Software and usage are separate. This estimate is subject to scope approval.',s.contact,s.email,s.date,s.notes].join('\n')
}
const views={build,apps,scope,data,delivery,estimate:summary,request}
function render(scroll=false){
 let r=estimate(s),all=steps(),i=all.indexOf(page),next=all[i+1]
 if(completed||s.mode==='setup'&&page==='apps')completed=r
 $('#reset').hidden=page==='home'
 if(page==='home')app.innerHTML=home()
 else if(page==='areas')app.innerHTML=categories()
 else if(page==='topics')app.innerHTML=topicMenu()
 else if(page==='legacy')app.innerHTML=`<div class="intro">${title('Legacy Services','One-off ecommerce projects remain open to non-members.')}</div><div class="sheet" style="max-width:680px;margin:auto"><h2>Request a project quote</h2><p>Store builds, platform migrations, CRO and accessibility work are quoted separately. Prepaid on-call support is $1,500 for 10 hours at $150 per hour.</p>${notice('The Legacy estimator is outside this automation preview. For one-off projects, contact solutions@alwaysopencommerce.com.')}<div class="actions">${btn('home','Back to estimators')}</div></div>`
 else {

 const nav=all.map((k,j)=>`<button class="nav ${page===k?'active':''}" data-act="go:${k}" ${page===k?'aria-current="step"':''}><span class="num">${j<i?icon('Check'):j+1}</span>${names[k]}</button>`).join('')
 app.innerHTML=`<div class="layout"><nav>${btn('areas',''+' Business areas')}${nav}<hr><small>Preview only. Nothing is saved or submitted.</small></nav><main class="sheet"><div class="mobilenav">${btn('areas',''+' Business areas')}${selectNav(all)}</div><div class="eyebrow">Step ${i+1} of ${all.length} · ${names[page]}</div>${views[page](r)}<div class="actions">${btn('go:'+(all[i-1]||(s.topic!=null?'topics':'areas')),''+' Back','secondary')}${btn(next?'go:'+next:'preview',(page==='estimate'?r.cta:page==='request'?'Preview request':next==='estimate'?'View estimate':'Continue')+' '+'','primary')}</div></main><aside class="${mobile?'open':''}">${sidebar()}</aside><button class="mobile" aria-expanded="${mobile}" data-act="mobile"><span>${icon('Calculator')} ${mobile?'Close build':'Your build'}</span><b>${completed?.total?usd(completed.total):"Your estimate"} ${icon('ChevronDown')}</b></button></div>`
 
 }
 if(scroll)window.scrollTo(0,0)
}
function selectNav(all){return `<select aria-label="Estimate steps" id="jump">${all.map(k=>`<option value="${k}" ${page===k?'selected':''}>${names[k]}</option>`).join('')}</select>`}
function modal(title,html){dialog.innerHTML=`<div class="pricehead"><h2>${title}</h2>${btn('close','Close '+icon('X'))}</div>${html}`;dialog.showModal()}
function go(to){
 if(page==='build'&&s.mode!=='setup'&&['scope','apps','delivery'].includes(to)&&!s.description.trim())return modal('Describe your process','<p>Enter a short description or choose View Example.</p>')
 if(page==='build'&&s.description.trim()&&s.inferred!==s.description&&!['home','areas','topics','build'].includes(to)){
 if(s.topic!=null){s=infer(s);answer='Suggested from your description using local matching. Check these answers before continuing.'}
 else  if(!s.sample&&s.mode!=='setup'&&s.description!==areas[s.area].short)suggest()
 s.inferred=s.description
 }

 if(['estimate','request','preview'].includes(to)){
 let missing=s.mode!=='setup'&&!s.description.trim()?'build':s.foundation==='configure'&&!hasSetup(s)||s.mode!=='setup'&&!s.apps.trim()?'apps':''
 if(missing){modal('A little more information',`<p>${missing==='build'?'Please describe your process.':s.foundation==='configure'&&!hasSetup(s)?'Select a setup service or change your readiness choice.':'Enter the apps involved or type “Not sure”.'}</p>${btn('go:'+missing,'Review '+names[missing],'primary')}`);return}
 }
 if(to==='preview'){let r=estimate(s);modal('Request preview',`<p class="note">To ${r.route}<br>${r.cta} · No message sent</p><pre>${esc(report())}</pre>${btn('print','Print / save PDF','secondary')}`);return}
 if(dialog.open)dialog.close()
 completed=['home','areas','topics'].includes(to)||(['areas','topics'].includes(page)&&['build','apps'].includes(to))?null:estimate(s)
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
 s=fresh(area,mode);completed=null;answer=''
 if(mode==='custom')s.apps=''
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

 if(s.mode==='custom'&&!matches.length&&/notify|alert|log |copy |save /.test(terms))s.mode='quick'
 if(s.mode==='custom'&&matches.length)s.mode='full'
 answer='Suggested from your description using local matching. Please check the details.'
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile&&!dialog.open){mobile=false;render()}})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const [cmd,k]=el.dataset.act.split(':')
 if(cmd==='switchScope')return switchScope(k)
 if(cmd==='restoreScope'){restoreScope();return render()}
 if(cmd==='close')return dialog.close()
 if(cmd==='home'||cmd==='areas'||cmd==='legacy')return go(cmd)
 if(cmd==='go')return go(k)
 if(cmd==='reset')return modal('Start over?',`<p>Clear this estimate?</p><div class="actions">${btn('close','Keep editing')}${btn('clear','Clear estimate','primary')}</div>`)
 if(cmd==='clear'){s=fresh();answer='';completed=null;$('#print').innerHTML='';return go('home')}
 if(cmd==='area'&&+k===0)return go('topics')
 if(cmd==='topic'){s=initTopic(+k);answer='';return go('build')}
 if(cmd==='toggleExample'){
 const panel=$('#examplePanel')
 panel.hidden=!panel.hidden
 el.setAttribute('aria-expanded',String(!panel.hidden))
 el.textContent=panel.hidden?'View Example':'Hide Example'
 return
 }
 if(cmd==='useExample'&&s.description.trim())return modal('Replace your answers?', '<p>This will replace your description and current selections with the sample.</p><div class="actions">'+btn('close','Keep editing')+btn('replaceExample','Use this example','primary')+'</div>')
 if(cmd==='useExample'||cmd==='replaceExample'){
 if(dialog.open)dialog.close()
 s=s.topic!=null?example(s.topic):sample(s.area)
 s.inferred=s.description
 completed=null;answer='';mobile=false
 return render(true)
 }
 if(cmd==='area'){start(+k,'custom');return go('build')}
 if(cmd==='setup'){start(1,'setup');return go('apps')}

 if(cmd==='voice'){
 let x=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
 x.onresult=e=>{s.description=e.results[0][0].transcript;render()};x.onerror=()=>{answer='Dictation unavailable. Enter your description directly.';render()};x.start();el.textContent='Listening…';x.onend=()=>{el.textContent='Dictate'};return
 }
 if(cmd==='preview')return go('preview')
 if(cmd==='print'){if(dialog.open)dialog.close();$('#print').innerHTML='<h2>Always Open Commerce</h2><pre>'+esc(report())+'</pre>';window.print();return}
 if(cmd==='mobile'){mobile=!mobile;return render()}




 })
function update(el){
 let k=el.name||el.id,v=el.value
 if(k==='jump')return go(v)
 if(k==='risk')s.autoRisk=false
 if(s.savedScope&&(k==='features'||k==='task'||k==='output'))delete s.savedScope
 if(k==='mode'){

 if(v==='full'&&s.savedScope)return restoreScope()
 if(v!=='full'&&(s.features.length||v==='quick'&&(s.mode==='full'||s.savedScope))){
 el.value=s.mode
 confirmScope(v)
 return
 }
 if(v!=='full')s.features=[]
 if(s.topic!=null&&v!=='full')s.additional=[]
 s.mode=v;s.autoBase=false
 answer=''
 }else if(k==='features')toggleFeature(v,el.checked)
 else if(Array.isArray(s[k]))s[k]=el.checked?[...s[k],v]:s[k].filter(x=>x!==v)
 else if(typeof s[k]==='boolean')s[k]=el.checked

 else if(el.type==='number'){s[k]=Math.min(+el.max||1e8,Math.max(+el.min||0,el.step==='0.01'?Math.round(Number(v)*100)/100:Math.floor(+v)))}
 else s[k]=v
 if(hasSetup(s))s.services=s.services.filter(x=>x!=='video')
 if(s.topic!=null){if(k==='task')s.additional=[];if(s.output==='file'||s.output==='review'||s.output==='unknown')s.livePrice=false;reconcile(s)}
}

document.addEventListener('input',e=>{
 const el=e.target
 if(dialog.contains(el))return
 if(['number','textarea','text','email'].includes(el.type)){
 update(el)
 if(el.type==='number')refreshPrice()
 if(['rate','hours','outside','software'].includes(el.id)&&$('#roi'))$('#roi').innerHTML=roi()
 }
})
document.addEventListener('change',e=>{
 const el=e.target
 if(['text','email','textarea'].includes(el.type))return
 const opened=[...document.querySelectorAll('main details')].map(d=>d.open)
 update(el)
 if(el.id==='jump'||dialog.open)return
 if(el.type==='number'){el.value=s[el.id];refreshPrice();return}
 render()
 document.querySelectorAll('main details').forEach((d,i)=>d.open=!!opened[i])
 if(el.id)document.getElementById(el.id)?.focus({preventScroll:true})
 else if(el.name)[...document.getElementsByName(el.name)].find(x=>x.value===el.value)?.focus({preventScroll:true})
})
render()
