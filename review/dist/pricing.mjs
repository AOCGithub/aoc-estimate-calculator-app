import {calculateSetup} from './setup-engine.mjs'
// Each capability is priced once. Risk allowances cover only additional requirements.
export const areas=[
['ShoppingCart','Ecommerce Operations','Product updates, catalog management, pricing and product feeds.','Shopify, Google Sheets','Flag missing product details',300,'Product enrichment',750,'Check product data and prepare improved titles and descriptions in a sheet.','Validate supplier feeds|600;Generate product images|500;Map variants|750;Stage catalog changes|500;Update live prices|900'],
['SquarePen','Content & Publishing','Topic research, drafting, repurposing, editorial review and publishing.','Google Docs, ChatGPT','Notify the team about a new article',250,'Content Machine',750,'Turn one approved topic into a draft in Google Docs. Your team handles design and publishing unless you add those services.','Create social variations|350;Research and verify sources|750;Generate images|500;Apply branded templates|750;Route for editorial approval|750;Create WordPress drafts|500;Publish approved WordPress drafts|500;Publish to social channels|350;Schedule posts|500;Report on performance|1500'],
['Headset','Customer Service & Returns','Inquiries, ticket routing, order updates, returns and escalation.','Help Scout, Shopify','Notify support of a return request',250,'Returns assistant',950,'Classify incoming returns and prepare a draft for human review.','Retrieve order details|500;Check return policy|750;Route exceptions|525;Create shipping labels|650;Issue approved refunds|1200'],
['CircleDollarSign','Finance & Billing','Invoices, payment reminders, reconciliation, expenses and reporting.','Gmail, Google Drive','File invoice attachments',300,'Invoice preparation',950,'Prepare a draft invoice from approved work records for the billing team.','Compile work summaries|750;Reconcile accounts|1500;Apply client rate tables|850;Create accounting drafts|650;Send approved invoices|600'],
['Package','Orders, Inventory & Fulfillment','Inventory monitoring, order routing, shipping, tracking and fulfillment exceptions.','Shopify, Slack','Send a high-value order alert',250,'Order exception routing',950,'Identify delayed orders and send exceptions to the right fulfillment team.','Check inventory levels|500;Route across warehouses|1500;Synchronize stock|1250;Create fulfillment requests|800;Reconcile shipments|900'],
['Handshake','Sales & Customer Relationships','Lead qualification, follow-ups, proposals, CRM updates and sales reporting.','HubSpot, Slack','Notify a rep when a deal closes',250,'Lead qualification',850,'Enrich new leads and draft follow-up notes for sales.','Score leads|500;Deduplicate CRM records|600;Assign territories|750;Generate proposals|950;Send approved follow-ups|500'],
['Users','People & HR','Recruitment, onboarding, leave requests, training and employee records.','Google Forms, Google Sheets','Log training registrations',300,'Onboarding coordinator',900,'Create an onboarding checklist for each confirmed new hire.','Assign onboarding tasks|450;Collect signed forms|650;Track training|500;Schedule reminders|350;Provision approved access|1250'],
['BriefcaseBusiness','Back-office Administration','Forms, approvals, file organization, scheduling, recurring reports and vendor management.','Gmail, Google Sheets','Log approved notifications',250,'Request coordinator',750,'Check incoming requests for missing information and prepare a task for review.','Extract PDF fields|750;Organize supporting files|400;Prepare approval tasks|500;Send reminders|350;Build a recurring report|650']
].map(([icon,name,summary,apps,quick,low,full,base,desc,items],i)=>({icon,name,summary,apps,quick,low,full,base,desc,features:items.split(';').map(x=>{const [label,cost]=x.split('|');return [label,+cost]}),short:[
'List products with missing titles in an existing tracker.','Notify marketing when a new article appears. My team handles all content creation.','Alert support when a return request arrives. No changes to orders.','Save PDF invoice attachments from a known sender in a restricted folder.','When an order exceeds $1,000, send the order number and a link to Slack.','When a deal closes, send a Slack notification to the owner.','Log non-sensitive training registrations in the existing tracker.','Copy reference, date and status from an approved email notification into a tracker.'
][i]}))
export const extras={
 kickoff:['Dedicated kickoff',150],meet:['Kickoff and review meeting',300],video:['Recorded walkthrough',150],sop:['Detailed written SOP',300],map:['Visual workflow diagram',250],tech:['Technical maintenance guide',500],operator:['Operator training',300],team:['Team training and Q&A',500],admin:['Administrator training',750]
}
export const riskKeys=['Update live prices','Issue approved refunds','Synchronize stock','Provision approved access','Create fulfillment requests']
export const tiers=['Quick','Focused','Standard','Advanced','Complex']
export function fresh(area=1,mode='quick'){
 const a=areas[area],setup=mode==='setup',quick=mode==='quick'
 return {area,mode,description:setup?'':quick?a.short:mode==='custom'?'':a.desc,apps:setup?'':quick&&area===1?'WordPress, Slack':a.apps,
 features:[],channels:1,foundation:setup?'configure':'ready',ai:'',google:false,database:false,workspace:'Account setup',docs:false,volume:'Up to 25',readiness:'Ready to use',owner:'Our team provides it',dbGoal:'Create a new database',dbOverlap:'Separate data',dbPrepOwner:'AOC',dbTables:'1–3',dbRelationships:'Independent lists',dbMigration:'No import or migration',dbAccess:'Same access',dbReadiness:'Clean and consistent',dbRecords:'Up to 1,000',dbCutover:'Yes, we can pause updates',
 app:'native',rules:'simple',approvals:'one',action:'review',risk:'low',source:'ready',prep:'client',blocks:[],details:'',teamCount:1,people:1,meeting:'none',training:'none',services:[],partner:'prospect',plan:3200,spent:0,hours:'',rate:'',frequency:'As events happen',monthly:'',solution:'workflow',date:'',notes:'',contact:'',email:'',...(!setup&&area===3&&!quick?{risk:'high',apps:'Hubstaff, Google Sheets, Wave'}:{})}
}
export function needsData(s){return s.mode!=='setup'&&(s.mode!=='quick'||s.features.length>0||s.app!=='native'||s.rules!=='simple'||s.risk!=='low'||s.action!=='review'||s.blocks.length>0||s.source!=='ready'||s.solution==='agent'||s.approvals!=='one'||s.teamCount>1||s.people>4)}
export const hasSetup=s=>s.foundation==='configure'&&(s.ai||s.google||s.database)
export function setupCost(s){
 const list=[s.ai,s.google?'google':'',s.database?'database':''].filter(Boolean)
 return calculateSetup(list,{...s,features:s.ai&&s.docs?['Company knowledge']:[],googleScope:s.workspace==='Both'?['Account setup','Document organization']:[s.workspace],formats:['Google Docs / Sheets'],prepOwner:s.owner,training:'Included handover only',dbGoal:s.dbGoal||'Create a new database',dbDestination:'Supabase',dbPrepOwner:s.dbPrepOwner||'AOC',dbOverlap:s.dbOverlap||'Separate data',dbInterface:'None'})
}
export function estimate(s){
 const area=areas[s.area],items=[],flags=[],setup=s.mode==='setup',f=s.features,add=(step,name,price,key='')=>{if(price)items.push({step,name,price,key})}
 const expanded=f.length||s.mode==='full',high=s.risk==='high'||f.some(k=>riskKeys.includes(k))
 if(!setup){
 add('build',expanded?area.full:s.mode==='custom'?'Single trigger and action':area.quick,expanded?area.base:area.low)
 for(const [label,n] of area.features)if(f.includes(label))add('build',label+(label==='Publish to social channels'?' × '+s.channels:''),label==='Publish to social channels'?s.channels*n:n,label)
 if(s.features.includes('Schedule posts')&&!s.features.some(k=>k.startsWith('Publish')))flags.push('Confirm scheduling destination. Publishing is excluded.')
 if(s.solution==='agent')add('build','Agent decisions and tool checks',1250)
 if(s.app==='unknown'||/^(unknown|not sure)$/i.test(s.apps.trim()))flags.push('Confirm app access and connector capabilities.')
 if(s.app==='api'||s.app==='custom'){add('apps',s.app==='api'?'Additional API mapping':'Custom connector',s.app==='api'?1025:4975);if(s.app==='custom')flags.push('Validate the custom integration and test access.')}
 if(s.foundation==='partial')add('apps','Connect an existing account',250)
 if(s.foundation==='unknown')flags.push('Confirm which connections and setup can be reused.')
 if(s.rules==='unknown')flags.push('Review a sample and confirm the exception rules.')
 add('scope','Additional rules and exceptions',({some:525,many:1500,large:2525})[s.rules])
 add('scope','Additional approval paths',({multiple:525,staged:1475})[s.approvals])
 if(s.approvals==='staged')flags.push('Confirm sign-off owners and escalation order.')
 if(high){add('scope','Sensitive actions and acceptance testing',2025);flags.push('Verify permissions, safeguards and acceptance tests.')}
 if(s.risk==='unknown')flags.push('Confirm impact of errors before execution.')
 if(s.action==='automatic'&&!high&&!f.some(x=>/^Publish |^Send approved/.test(x)))add('scope','Automatic execution controls',350)
 add('scope','Additional team handoffs',475*(s.teamCount-1))
 add('scope','Rollout and user testing',s.people>15?1475:s.people>4?525:0)
 flags.push(...s.blocks)
 if(needsData(s)){
 if(s.source==='unknown')flags.push('Confirm source readiness and preparation owner.')
 if(s.source==='missing')flags.push('Resolve missing instructions or records.')
 const fee=({organize:975,missing:2025})[s.source]||0
 if(fee&&s.prep!=='client'&&!(hasSetup(s)&&(s.ai&&s.docs||s.google&&s.workspace!=='Account setup')&&s.readiness!=='Ready to use'))add('data','Source preparation',s.prep==='shared'?fee/2:fee)
 }
 }
 if(hasSetup(s)){let p=setupCost(s);for(const row of p.lines)add('apps',row.label,row.amount);if(p.reviewRequired||p.flags.length)flags.push('Confirm setup assumptions and any work beyond the package limits.')}
 else if(s.foundation==='configure')flags.push('Select at least one setup service.')
 if(!setup&&(s.mode==='custom'||s.mode==='quick'&&s.description!==area.short&&s.description!==s.quickExample))flags.push('Confirm that the custom description matches these selections.')
 let build=items.reduce((t,x)=>t+x.price,0)
 if(build>=12000||s.teamCount>=3&&s.app==='custom')flags.push('Architecture, dependencies and phased sign-off need a planning review.')
 for(let id of [s.meeting,s.training,...s.services])if(extras[id]&&!(id==='video'&&hasSetup(s)))add('delivery',...extras[id],id)
 const total=items.reduce((t,x)=>t+x.price,0),available=Math.max(0,s.plan-s.spent),applied=Math.min(total,available)
 const tier=setup?'Initial setup':tiers[build>=12000?4:build>=5000?3:build>=2000?2:build>=750?1:0]
 const route=s.partner==='member'?'support@alwaysopencommerce.com':'solutions@alwaysopencommerce.com'
 const cta=s.partner!=='member'?'Ask about partnership':build>=12000||s.app==='custom'||s.blocks.length?'Request a planning review':flags.length||setup||build>=2000?'Request a scoped quote':build>=750?'Request price confirmation':'Request this automation'
 return {items,flags,total,build,tier,available,applied,extra:Math.round((total-applied)*100)/100,left:Math.round((available-applied)*100)/100,cta,route}
}
