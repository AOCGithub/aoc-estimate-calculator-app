export const SETUP_VERSION='setup-2026-12-07-v1';
function context(services,data){
const state={services,data,step:0};
const names={chatgpt:'ChatGPT Business',claude:'Claude Team',google:'Google Workspace',database:'Database Setup'};
const get=k=>state.data[k]??'',arr=k=>Array.isArray(get(k))?get(k):[],has=s=>state.services.includes(s),ai=()=>has('chatgpt')?'chatgpt':has('claude')?'claude':null;
const needsDocs=()=>!!ai()&&arr('features').includes('Company knowledge')||has('google')&&arr('googleScope').includes('Document organization');
function needsApps(){return !!ai()&&arr('features').some(v=>['App connections'].includes(v))||needsDocs()&&arr('formats').includes('Business apps')||hasDatabaseData()&&arr('dbSources').includes('Business apps');}
function cleanData(){let d=cleanDatabaseData({...state.data});if(Array.isArray(d.features))d.features=d.features.filter(x=>['Workspace & team access','Projects & instructions','Company knowledge','App connections','Custom GPTs','Skills'].includes(x));for(const s of Object.keys(names))if(!has(s))delete d[s+'Status'];if(!ai())for(const k of ['features','projects','reusable','advanced','toolTraining'])delete d[k];if(!has('google'))delete d.googleScope;if(!needsDocs())for(const k of ['readiness','formats','volume','prepOwner','otherSource'])delete d[k];else{if(!arr('formats').some(x=>['Google Docs / Sheets','Word / Excel','PDFs','Dropbox','OneDrive','Local computers / hard drives','Other'].includes(x)))delete d.volume;if(!arr('formats').includes('Other'))delete d.otherSource;if(get('readiness')==='Ready to use')delete d.prepOwner;}if(!needsApps()){delete d.apps;delete d.otherApp;}if(!arr('apps').includes('Other'))delete d.otherApp;if(!arr('departments').includes('Other'))delete d.otherDepartment;if(!has('google')||!arr('googleScope').includes('Account setup'))delete d.emailWork;if(!has('database')){delete d.databaseTypes;delete d.records;}if(!arr('features').includes('Projects & instructions'))delete d.projects;if(!arr('features').some(x=>['Custom GPTs','Skills'].includes(x)))delete d.reusable;if(['No training','Included handover only'].includes(get('training'))){delete d.trainingTopics;delete d.advanced;delete d.toolTraining;}if(!arr('trainingTopics').includes('Advanced tools'))delete d.advanced;return Object.fromEntries(Object.entries(d).filter(([k,v])=>v!==''&&(!Array.isArray(v)||v.length)));}
const DATABASE_KEYS=['dbGoal','dbDestination','dbName','databaseTypes','dbTables','dbRelationships','dbMigration','dbSources','dbSourceName','dbRecords','dbReadiness','dbPrepOwner','dbCutover','dbAccess','dbInterface','dbOverlap'];
const hasDatabaseData=()=>has('database')&&(get('dbMigration')&&get('dbMigration')!=='No import or migration'||get('dbGoal')==='Improve existing database');
const hasDatabaseMigration=()=>has('database')&&!!get('dbMigration')&&get('dbMigration')!=='No import or migration';
function suggestedTableBand(){return arr('databaseTypes').length>3?'4–10':'1–3';}
function databaseRequirements(){if(!has('database'))return [];let r=['dbDestination','databaseTypes','dbTables','dbRelationships','dbMigration','dbAccess','dbInterface'];if(['Keep our existing database','Another database'].includes(get('dbDestination')))r.push('dbName');if(hasDatabaseData()){r.push('dbSources','dbRecords','dbReadiness');if(arr('dbSources').some(x=>['Existing database','Other'].includes(x)))r.push('dbSourceName');if(get('dbReadiness')&&get('dbReadiness')!=='Clean and consistent')r.push('dbPrepOwner');if(needsDocs())r.push('dbOverlap');if(hasDatabaseMigration())r.push('dbCutover');}return r;}
function cleanDatabaseData(d){delete d.databaseStatus;delete d.records;if(!has('database')){for(const k of DATABASE_KEYS)delete d[k];return d;}if(!['Keep our existing database','Another database'].includes(d.dbDestination))delete d.dbName;if(!hasDatabaseData()){for(const k of ['dbSources','dbSourceName','dbRecords','dbReadiness','dbPrepOwner','dbCutover','dbOverlap'])delete d[k];}else{if(!arr('dbSources').some(x=>['Existing database','Other'].includes(x)))delete d.dbSourceName;if(d.dbReadiness==='Clean and consistent')delete d.dbPrepOwner;if(!hasDatabaseMigration())delete d.dbCutover;if(!needsDocs())delete d.dbOverlap;}return d;}
function calculateDatabase(d,trainingAmount=0){const v=k=>d[k]??'',a=k=>Array.isArray(d[k])?d[k]:[],lines=[],flags=[];let reviewRequired=false;function add(label,amount,reason){if(amount)lines.push({label,amount:Math.round(amount),reason});}function review(t){reviewRequired=true;flags.push(t);}
add('Database foundation',1000,'Initial database structure or review, basic permissions, verification, recorded handover, and maintenance notes. Provider subscriptions excluded.');
const band=v('dbTables')==='Help us determine this'?suggestedTableBand():v('dbTables');
add('Database table design',({'1–3':0,'4–10':400,'11–20':900,'21+':1400})[band]||0,'Design and verification allowance based on the table band. This is not a per-row charge.');
add('Database relationships',({'Independent lists':0,'Simple links between tables':150,'Several connected tables':400,'Help us determine this':150})[v('dbRelationships')]||0,'Map and verify links between tables; unresolved structure uses a provisional allowance.');
if(v('dbGoal')==='Improve existing database')add('Existing database review',200,'Review the current schema and permissions before making changes.');
add('Database import / migration',({'No import or migration':0,'Import selected data':300,'Migrate an existing database':500})[v('dbMigration')]||0,'Plan the transfer, map fields, and reconcile the agreed source and destination records.');
if(hasDatabaseData()){
add('Database record validation',({'Up to 1,000':0,'1,001–10,000':150,'10,001–50,000':350,'50,001–100,000':600,'100,000+':900})[v('dbRecords')]||0,'Transfer and validation allowance for total rows across the included tables.');
const cleanup=({'Clean and consistent':0,'Needs cleanup':400,'Several sources need combining':800})[v('dbReadiness')]||0;
const share=v('dbPrepOwner')==='Our team provides it'?0:v('dbPrepOwner')==='Shared effort'?.5:1;
const overlapping=needsDocs()&&v('dbOverlap')==='Same information / preparation';
if(overlapping)flags.push('Shared source preparation is included under company documentation and is not charged again as database cleanup. Mapping and transfer checks remain separate tasks.');
else add('Database data preparation',cleanup*share,'Cleanup and source consolidation multiplied by AOC’s share: customer 0%, shared 50%, AOC 100%.');
if(hasDatabaseMigration())add('Database cutover planning',({'Yes, we can pause updates':0,'No, it must stay in use':300,'We need help planning this':200})[v('dbCutover')]||0,'Plan a bounded cutover. Keeping systems synchronized indefinitely is not included.');
}
if(v('dbAccess')==='Different roles need different access')add('Database access roles',250,'Configure and test different agreed access roles.');
if(v('dbDestination')==='Another database')add('Other database platform review',300,'Provisional review allowance for a named alternative to Supabase. Feasibility is confirmed in discovery.');
if(trainingAmount)add('Shared live training',trainingAmount,'Allocated to the database only when no AI or Google Workspace service is selected. Training is charged once across the estimate.');
if(v('dbTables')==='21+')review('More than 20 tables requires an agreed first phase within the $5,000 database budget.');
if(v('dbTables')==='Help us determine this'||v('dbRelationships')==='Help us determine this')review('The table design is provisional and must be confirmed during discovery.');
if(v('dbRecords')==='100,000+')review('More than 100,000 records requires a defined import volume and validation scope.');
if(v('dbCutover')==='No, it must stay in use')review('A live migration requires a cutover plan and an agreed migration window. Ongoing synchronization is excluded.');
if(v('dbInterface')==='We need a new interface')review('A new application or user interface is excluded from database setup pricing. It must be scoped separately.');
if(v('dbInterface')==='An existing app')review('Compatibility with the existing app needs review. Custom app integration work is excluded.');
if(v('dbDestination')==='Another database')review('Confirm the selected alternative database and supported migration method.');
if(v('dbGoal')==='Move to another database'&&v('dbMigration')==='No import or migration')review('You selected a move without transferring data. Confirm that an empty replacement database is intended.');
const raw=lines.reduce((sum,l)=>sum+l.amount,0),total=Math.min(5000,raw);if(raw>5000){add('Database package ceiling adjustment',5000-raw,'Database implementation stays within $5,000; reduce, phase, or exclude work that does not fit the agreed budget.');review('Database scope has reached its $5,000 ceiling. Confirm the deliverables that fit before implementation.');}
return{total,raw,lines,flags,reviewRequired};}
function price(){
const d=cleanData(),a=k=>Array.isArray(d[k])?d[k]:[],v=k=>d[k]??'',lines=[],flags=[];
function add(label,amount,reason){if(amount)lines.push({label,amount:Math.round(amount),reason});}
const combined=!!ai()&&has('google');
if(combined)add(names[ai()]+' + Google Workspace foundation',3000,'Combined package: setup or review, agreed Projects and basic instructions, company knowledge structure, access guidance, recorded handover, and maintenance notes.');
else {if(ai())add(names[ai()]+' foundation',1000,'AI workspace setup or review, agreed Projects and basic instructions, prepared company knowledge, recorded handover, and maintenance notes.');if(has('google'))add('Google Workspace foundation',a('googleScope').includes('Account setup')&&a('googleScope').includes('Document organization')?800:500,'Existing standalone Google base retained: account setup or document organization; both use the combined Google base.');}

if(needsDocs()){
const hasFiles=a('formats').some(x=>['Google Docs / Sheets','Word / Excel','PDFs','Dropbox','OneDrive','Local computers / hard drives','Other'].includes(x));
const volume=hasFiles?({'Up to 25':0,'26–100':250,'101–250':500,'251+':500})[v('volume')]||0:0;
if(v('readiness')==='Ready to use')add('Prepared information review',volume,'Review and place the agreed material. No cleanup or missing-knowledge fee is added.');
else {const condition=v('readiness')==='Mostly in people’s heads'?500:v('readiness')==='Needs organizing or formatting'?250:0;const share=v('prepOwner')==='Our team provides it'?0:v('prepOwner')==='Shared effort'?.5:1;add('Shared documentation preparation',(condition+volume)*share,'Condition plus volume, multiplied by AOC’s share: customer-prepared 0%, shared 50%, AOC-prepared 100%. Charged once across all selected services.');}
if(v('readiness')==='Mostly in people’s heads')flags.push('Missing knowledge must be supplied or captured with your team. The discovery plan sets an agreed preparation scope.');
}
const training=({'Included handover only':0,'One live session (90 minutes)':500,'Two live sessions (3 hours total)':1000,'No training':0,'Recorded walkthrough':0,'Live training':500,'Recorded + live training':500})[v('training')]||0;
const hasFoundations=!!ai()||has('google');
if(hasFoundations)add('Live team training',training,'One 90-minute session is $500; two sessions are $1,000. Recorded setup handover is included. All selected topics share that time; there are no per-feature training fees.');
let reviewRequired=false;
function review(message){reviewRequired=true;flags.push(message);}
if(Number(v('people'))>25)review('More than 25 users: confirm the small-team rollout and training audience. No per-user surcharge is added.');
if(v('volume')==='251+')review('More than 250 files: agree which documents are included before implementation. This is not unlimited file preparation.');
if(['6–10','11+'].includes(v('projects')))review('More than five Projects: agree a focused initial set or phases within the package. No per-Project surcharge is added.');
if(['4–5','6+'].includes(v('reusable')))review('More than three reusable GPTs or Skills: confirm which simple configurations fit the initial package. Custom agent builds are excluded.');
if(a('formats').includes('Business apps'))flags.push('Your team provides exports or authorized access to the agreed information. Nonstandard data extraction is reviewed before it is included; app names and counts do not add fees.');
if(a('toolTraining').some(x=>['Custom MCP apps','Custom MCP connectors'].includes(x)))flags.push('MCP is a training topic only. Your team completes connector configuration and authorization; no MCP setup fee is included.');
if(v('emailWork')==='Email migration')review('Email migration is excluded from the instant setup price. Review it separately or defer it; no migration allowance is silently added.');

const foundationRaw=lines.reduce((sum,line)=>sum+line.amount,0),foundationTotal=Math.min(5000,foundationRaw);
if(foundationRaw>5000){add('AI / Workspace package ceiling adjustment',5000-foundationRaw,'AI and Google Workspace work is capped at $5,000 for a bounded scope.');review('AI / Google Workspace work has reached its $5,000 ceiling. Confirm priorities and phase work that does not fit.');}
const db=has('database')?calculateDatabase(d,hasFoundations?0:training):{total:0,raw:0,lines:[],flags:[],reviewRequired:false};
lines.push(...db.lines);flags.push(...db.flags);reviewRequired=reviewRequired||db.reviewRequired;
if(has('database')&&hasFoundations&&training)flags.push('The live training fee appears once under the AI / Workspace package. Database topics share the same selected session time.');
const total=foundationTotal+db.total,cap=has('database')&&hasFoundations?10000:5000;
return {total,discovery:Math.round(total*.2*100)/100,remaining:Math.round(total*.8*100)/100,lines,flags,reviewRequired,cap,beforeCap:foundationRaw+db.raw,foundationTotal,databaseTotal:db.total,hasFoundations};
}
function required(){let r=[];if(state.step===2){r=['people','departments',...state.services.filter(s=>s!=='database').map(s=>s+'Status')];if(has('google'))r.push('googleScope');if(has('database'))r.push('dbGoal');if(arr('departments').includes('Other'))r.push('otherDepartment');}if(state.step===3){if(ai()){r.push('features');if(arr('features').includes('Projects & instructions'))r.push('projects');if(arr('features').some(x=>['Custom GPTs','Skills'].includes(x)))r.push('reusable');}if(needsDocs()){r.push('readiness','formats');if(arr('formats').includes('Other'))r.push('otherSource');if(arr('formats').some(x=>['Google Docs / Sheets','Word / Excel','PDFs','Dropbox','OneDrive','Local computers / hard drives','Other'].includes(x)))r.push('volume');if(get('readiness')&&get('readiness')!=='Ready to use')r.push('prepOwner');}if(needsApps())r.push('apps');if(has('google')&&arr('googleScope').includes('Account setup'))r.push('emailWork');r.push(...databaseRequirements());r.push('training');}return r;}
return {price,cleanData,required(step){state.step=step;return required();}};
}
export function calculateSetup(services,answers){return context(services,answers).price();}
export function cleanSetup(services,answers){return context(services,answers).cleanData();}
export function requiredSetup(services,answers,step){return context(services,answers).required(step);}
