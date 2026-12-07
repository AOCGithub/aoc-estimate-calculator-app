import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { handleAccessVerification, handleJourneyCalculation, handleSetupCalculation, handleAccessStatus } from '../../server/api-handlers.mjs';
import { createClientProfiles, createSupabaseProfileStore } from '../../server/profiles/client-profiles.mjs';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
const require = createRequire(import.meta.url);
const fixture = require('../fixtures/commercial.cjs');
const payload = { area:fixture.area, confirmed:true, answers:Object.fromEntries(Object.entries(fixture).filter(([k])=>!['area','process_confirmed'].includes(k))) };
const env = { AOC_ACCESS_GATE_ENABLED:'true', AOC_INTAKE_ONLY_ENABLED:'true', AOC_ACCESS_REQUESTS_ENABLED:'true', AOC_ESTIMATE_RECORDS_ENABLED:'true', AOC_ACCESS_SESSION_SECRET:'synthetic-shared-gate-secret-32-characters', SUPABASE_URL:'https://shared-storage.example.test', SUPABASE_SECRET_KEY:'sb_secret_synthetic_test_only' };
const origin='https://estimator.example.test';
const identity={name:'Synthetic Gate Test',businessEmail:'gate-test@example.com',entryVersion:'name-email-v1'};
let calls=[],fail=false;
const provider = async (target,options={})=>{
 const url=new URL(target);
 assert.equal(url.origin,env.SUPABASE_URL);
 if(fail) return Response.json({error:'private backend details'}, {status:503});
 calls.push({path:url.pathname,method:options.method,body:options.body?JSON.parse(options.body):null});
 return new Response(null,{status:201});
};
const req=(path,body,cookie='',headers={})=>new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{origin,'content-type':'application/json',cookie,...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
const before=globalThis.fetch;
try{
 globalThis.fetch=provider;
 async function exercise(verify,calculate){
  calls=[];fail=false;
  for(const bad of [{...identity,name:''},{...identity,businessEmail:'bad'}, {...identity,businessEmail:'x@y'}, {...identity,saveData:'true'}]) assert.equal((await verify(req('/api/access/verify',bad),env)).status,400);
  assert.equal(calls.length,0);
  assert.equal((await verify(req('/api/access/verify',identity,'',{origin:'https://other.example.test'}),env)).status,403);
  // New entry always records ONLY name/email, even with saving off and unsolicited fields supplied.
  let response=await verify(req('/api/access/verify',{...identity,saveData:false,company:'Do not retain',website:'https://do-not-retain.example.com',role:'Do not retain',answers:{secret:'not stored'}}),env);
  assert.equal(response.status,200);
  assert.equal((await response.json()).saveData,false);
  assert.deepEqual(calls.map(x=>x.body),[{name:identity.name,company:null,website:null,role:null,business_email:identity.businessEmail,review_status:'pending'}]);
  let cookie=response.headers.get('set-cookie').split(';')[0];
  assert.ok(!cookie.includes(identity.businessEmail));
  response=await calculate(req('/api/journey/calculate',payload,cookie),env);
  assert.equal(response.status,200);
  assert.deepEqual((await response.json()).record,{saved:false,skipped:true});
  assert.equal(calls.length,1,'Opt-out calculation creates no answer/estimate record.');
  // Invalid CAPTCHA never creates an access record.
  const secured={...env,AOC_RECAPTCHA_ENABLED:'true',AOC_RECAPTCHA_SITE_KEY:'synthetic-public',AOC_RECAPTCHA_SECRET_KEY:'synthetic-secret'};
  const denial=await verify(req('/api/access/verify',identity),secured);
  assert.notEqual(denial.status,200);assert.equal(calls.length,1);
  fail=true;
  response=await verify(req('/api/access/verify',identity),env);
  assert.equal(response.status,503);assert.equal(response.headers.get('set-cookie'),null);
  assert.ok(!(await response.text()).includes('private backend'));fail=false;
  response=await verify(req('/api/access/verify',{...identity,saveData:true}),env);
  assert.equal(response.status,200);cookie=response.headers.get('set-cookie').split(';')[0];
  response=await calculate(req('/api/journey/calculate',payload,cookie),env);
  assert.equal(response.status,200);assert.equal((await response.json()).record.saved,true);
  const estimate=calls.find(x=>x.path==='/rest/v1/estimates');assert.ok(estimate);assert.deepEqual(estimate.body.answers,payload.answers);
  assert.ok(calls.find(x=>x.path==='/rest/v1/access_requests'&&x.body.id===estimate.body.access_request_id),'Snapshot linked to server-issued access identity.');
 }
 await exercise(handleAccessVerification,handleJourneyCalculation);
 const workerSource=await readFile('dist/server/index.js','utf8');
 const ctx=vm.createContext({atob,btoa,Response,Request,URL,AbortSignal,crypto:webcrypto,TextEncoder,TextDecoder,FormData,Blob,structuredClone,setTimeout,clearTimeout,console,fetch:provider});
 vm.runInContext(workerSource.replace(/export default\s*\{\s*async fetch/,'globalThis.worker={async fetch'),ctx);
 await exercise((r,e)=>ctx.worker.fetch(r,e),(r,e)=>ctx.worker.fetch(r,e));
 // One saving choice controls creation of the existing private browser profile too.
 calls=[];
 let response=await handleAccessVerification(req('/api/access/verify',{...identity,saveData:false}),env);
 const optout=response.headers.get('set-cookie').split(';')[0];
 const profiles=createClientProfiles({}, {environment:env});
 response=await profiles.handle(req('/api/client-profile',{profile:identity,entryVersion:'name-email-v1',consent:true,confirmed:true},optout));
 assert.equal(response.status,403,'Opt-out session cannot write a reusable profile even with posted consent.');
 response=await handleAccessVerification(req('/api/access/verify',{...identity,saveData:true}),env);
 const optin=response.headers.get('set-cookie').split(';')[0];
 const rows=new Map();
 const store={expire:async()=>{},find:async hash=>rows.get(hash)||null,save:async row=>{rows.set(row.token_hash,row);return true;}};
 response=await createClientProfiles(store,{environment:env}).handle(req('/api/client-profile',{profile:identity,entryVersion:'name-email-v1',consent:true,confirmed:true},optin));
 assert.equal(response.status,200);assert.equal(rows.size,1);assert.ok(response.headers.get('set-cookie').includes('Max-Age=2592000'));
 assert.deepEqual([...rows.values()][0].details,{name:identity.name,businessEmail:identity.businessEmail,company:'',website:'',role:''});
 console.log('PASS: Vercel/Worker two-field gate, minimal access records, validation/CAPTCHA/origin guards, old-policy compatibility, optional snapshots and profile consent.');
}finally{globalThis.fetch=before;}
