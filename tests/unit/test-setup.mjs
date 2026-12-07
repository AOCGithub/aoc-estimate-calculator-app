import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {calculateSetup,SETUP_VERSION} from '../../shared/setup-engine.mjs';
import {setupCalculation} from '../../server/setup/calculation.mjs';
import {handleSetupCalculation} from '../../server/api-handlers.mjs';
const foundation={people:'8',departments:['Sales','Operations'],chatgptStatus:'Starting fresh',googleStatus:'Improving existing',googleScope:['Document organization'],features:['Projects & instructions','Company knowledge'],projects:'2–5',readiness:'Ready to use',formats:['Google Docs / Sheets'],volume:'Up to 25',training:'Included handover only'};
const database={people:'8',departments:['Operations'],dbGoal:'New database',dbDestination:'Supabase (recommended)',databaseTypes:['Customers / contacts'],dbTables:'1–3',dbRelationships:'Independent lists',dbMigration:'No import or migration',dbAccess:'Everyone has the same access',dbInterface:'Database dashboard',training:'Included handover only'};
const maxFoundation={...foundation,readiness:'Mostly in people’s heads',volume:'101–250',prepOwner:'AOC helps prepare it',training:'Two live sessions (3 hours total)'};
const maxDatabase={...database,dbGoal:'Improve existing database',dbDestination:'Another database',dbName:'Postgres',dbTables:'21+',dbRelationships:'Several connected tables',dbMigration:'Migrate an existing database',dbSources:['Sheets / Excel / CSV'],dbRecords:'100,000+',dbReadiness:'Several sources need combining',dbPrepOwner:'AOC helps prepare it',dbCutover:'No, it must stay in use',dbAccess:'Different roles need different access'};
assert.equal(calculateSetup(['chatgpt'],foundation).total,1000);
assert.equal(calculateSetup(['chatgpt','google'],foundation).total,3000);
assert.equal(calculateSetup(['chatgpt','google'],maxFoundation).total,5000);
assert.equal(calculateSetup(['database'],database).total,1000);
assert.equal(calculateSetup(['database'],maxDatabase).total,5000);
const all={...maxFoundation,...maxDatabase,training:maxFoundation.training,dbOverlap:'Separate records and documents'};
const max=calculateSetup(['chatgpt','google','database'],all);assert.equal(max.total,10000);assert.equal(max.discovery,2000);assert.equal(max.lines.reduce((n,l)=>n+l.amount,0),10000);
const body={services:['chatgpt','google'],description:'Set up our team AI and organize company documents.',answers:foundation};
assert.equal(setupCalculation(body).result.total,3000);assert.equal(setupCalculation(body).version,SETUP_VERSION);
assert.throws(()=>setupCalculation({...body,result:{total:1}}),/Invalid/);
assert.throws(()=>setupCalculation({...body,services:['chatgpt','claude']}),/Choose/);
assert.throws(()=>setupCalculation({...body,answers:{...foundation,training:'Free'}}),/listed/);
assert.throws(()=>setupCalculation({...body,answers:{...foundation,people:'0'}}),/Team size/);
assert.throws(()=>setupCalculation({...body,answers:{...foundation,departments:[]}}),/Complete/);
assert.equal(calculateSetup(['chatgpt','google'],{...foundation,apps:['One','Two','Three']}).total,3000);
assert.equal(calculateSetup(['chatgpt','google'],{...foundation,chatgptStatus:'Improving existing'}).total,3000);
const base='https://estimate.example',secret='setup-unit-test-secret-32-characters-long',requestId='10000000-0000-4000-8000-000000000001';
function request(payload=body,saveData=false){const p=Buffer.from(JSON.stringify({version:1,expires:Date.now()+100000,mode:'intake',saveData,...(saveData?{requestId}:{})})).toString('base64url'),sig=createHmac('sha256',secret).update(p).digest('base64url');return new Request(base+'/api/setup/calculate',{method:'POST',headers:{origin:base,'content-type':'application/json',cookie:'aoc_estimator_access='+p+'.'+sig},body:JSON.stringify(payload)});}
const env={AOC_ACCESS_GATE_ENABLED:'true',AOC_INTAKE_ONLY_ENABLED:'true',AOC_ACCESS_SESSION_SECRET:secret,AOC_ESTIMATE_RECORDS_ENABLED:'true',AOC_ACCESS_REQUESTS_ENABLED:'true',SUPABASE_URL:'https://example.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_test'};
assert.equal((await handleSetupCalculation(new Request(base+'/api/setup/calculate',{method:'POST',headers:{origin:base}}),env)).status,401);
const original=globalThis.fetch;let writes=[];
globalThis.fetch=async(url,options)=>{writes.push({url,row:JSON.parse(options.body)});return new Response(null,{status:201});};
try{
 let res=await handleSetupCalculation(request(),env);let result=await res.json();assert.equal(res.status,200);assert.equal(result.record.skipped,true);assert.equal(writes.length,0);
 res=await handleSetupCalculation(request(body,true),env);result=await res.json();assert.equal(result.record.saved,true);assert.equal(writes.length,1);assert.match(writes[0].url,/setup_estimates$/);assert.equal(writes[0].row.access_request_id,requestId);assert.equal(writes[0].row.result.total,3000);assert.equal(writes[0].row.description,body.description);
 globalThis.fetch=async()=>new Response(null,{status:503});result=await(await handleSetupCalculation(request(body,true),env)).json();assert.equal(result.result.total,3000);assert.equal(result.record.saved,false);assert.match(result.record.error,/could not be saved/);
}finally{globalThis.fetch=original;}
console.log('PASS: Setup base prices, separate caps, no duplicate app fees, server validation, shared access, saving consent, isolated records and honest write failure.');
