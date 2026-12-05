const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');
const Calculation = require('../../public/journey-calculation.js');
const root = path.resolve(__dirname,'../../dist/client');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'};
(async()=>{
 if(!fs.existsSync(process.env.CHROME_PATH || '/usr/lib/chromium/chromium')){console.log('SKIP: a working Chromium binary is required for visual/mobile browser checks.');return;}
 const {auditService}=await import('../../server/payments/audit-service.mjs');
 const {categoryExamples}=await import('../../src/features/calculator/examples.mjs');
 let writes=[], savedQuote, server, browser;
 const send=(res,data,status=200)=>res.writeHead(status,{'content-type':'application/json'}).end(JSON.stringify(data));
 server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/payments/status')return send(res,{enabled:true,configured:true,service:auditService});
  if(url.pathname==='/api/journey/correct')return send(res,{configured:false});
  if(url.pathname==='/api/voice/session')return send(res,{enabled:false,configured:false});
  if(url.pathname==='/api/journey/analyze')return send(res,{localFallback:true});
  if(url.pathname==='/api/journey/calculate'||url.pathname==='/api/payments/quote-request'){
   let raw='';for await(const chunk of req)raw+=chunk;
   const body=JSON.parse(raw);writes.push([url.pathname,body]);
   if(url.pathname==='/api/journey/calculate')return send(res,Calculation.calculate(body));
   const calculated=Calculation.calculate(body.calculation).result;
   savedQuote={status:'quoted',amount:Math.round(calculated.audit*100),currency:'usd',submissionReference:'11111111-1111-4111-8111-111111111111',
    scope:{description:body.description,answers:body.calculation.answers,result:calculated,area:body.calculation.area},
    order:{reference:'C10-EXAMPLE',version:'C10-2026-12-05-v4',fingerprint:'a'.repeat(64)}};
   return send(res,{quoteRequest:savedQuote});
  }
  if(url.pathname.startsWith('/api/'))return send(res,{enabled:false,configured:false});
  const file=path.resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname);
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  try{res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(fs.readFileSync(file));}
  catch{res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin=`http://127.0.0.1:${server.address().port}`;
 const errors=[];
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/lib/chromium/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  const nav=step=>page.locator(`#sections > button:nth-of-type(${step})`).click();
  const checkNoOverflow=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' has no horizontal overflow');
  fs.mkdirSync('artifacts/discovery-v13',{recursive:true});
  for(const area of Object.keys(categoryExamples)){
   await page.goto(origin);
   await page.getByRole('heading',{name:'Understand the cost before committing to a build.'}).waitFor();
   assert.match(await page.locator('.journey-explainer').innerText(),/written implementation plan/);
   await page.getByRole('button',{name:require('../../public/approved-bank.js').areas.find(a=>a.id===area).label,exact:true}).click();
   await page.getByRole('button',{name:'Describe the work →',exact:true}).click();
   page.once('dialog',dialog=>dialog.accept());
   await page.locator('#load-example').click();
   await page.locator('.description-actions .primary').click();
   assert.equal(await page.locator('#f_people_count').getAttribute('placeholder'),'For example, 3');
   assert.equal(await page.locator('#f_rule_count_band option').filter({hasText:/Not sure/}).count(),1);
   assert.match(await page.locator('.filled').first().innerText(),/Example answer/);
   await nav(5);
   assert.ok(!(await page.locator('#mainPanel').innerText()).includes('$0'));
   assert.equal(await page.locator('#f_data_material_conflict').isVisible(),true);
   assert.equal(await page.locator('#f_data_material_restriction').isVisible(),true);
   await nav(6);await page.getByRole('button',{name:'View your estimate →',exact:true}).click();
   await page.locator('#estimate').waitFor();
   let state=await page.evaluate(()=>globalThis.AOCJourney.getState());
   assert.equal(state.result.lines.length,5);
   assert.equal(state.result.lines.reduce((a,b)=>a+b.amount,0),state.result.build);
   assert.equal(state.result.discoveryIncluded,false);
   assert.equal(await page.locator('.estimate-invoice__item').count(),4);
   assert.ok(!(await page.locator('.estimate-invoice').innerText()).includes('Discovery'));
   assert.deepEqual(await page.locator('.estimate-accordion[open]').evaluateAll(items=>items.map(item=>item.id)),['estimate-preview','estimate-breakdown']);
   await page.locator('#discovery-requirements > summary').click();
   assert.match(await page.locator('.discovery-requirements').innerText(),/complete video walkthrough is required/i);
   await page.locator('#discovery-credit > summary').click();
   assert.match(await page.locator('.discovery-payments').innerText(),/30 calendar days/);
   assert.match(await page.locator('.discovery-payments').innerText(),/first required payment/);
   assert.ok(await page.locator('.discovery-payment-cta').isEnabled());
   await page.locator('#discovery-requirements > summary').click();
   await page.locator('#discovery-credit > summary').click();
   await page.locator('#estimate-preview > summary').focus();
   await page.locator('#estimate-preview > summary').press('Enter');
   assert.equal(await page.locator('#estimate-preview').getAttribute('open'),null);
   await page.locator('#estimate-preview > summary').press('Enter');
   await checkNoOverflow(area+' desktop');
   if(area==='area0'){
    assert.equal(state.result.build,16075);assert.equal(state.result.audit,2411.25);assert.equal(state.result.remainingBuild,13663.75);
    await page.screenshot({path:'artifacts/discovery-v13/desktop-estimate.png',fullPage:true});
    const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'Download estimate PDF',exact:true}).click();
    const download=await downloaded;assert.equal(download.suggestedFilename(),'aoc-project-estimate.pdf');
    await download.saveAs('artifacts/discovery-v13/browser-estimate.pdf');
   }
   await nav(4);
   await page.locator('#f_system_access_review').selectOption('');
   await page.getByRole('button',{name:'Continue →',exact:true}).click();
   assert.equal(await page.evaluate(()=>globalThis.AOCJourney.getState().step),4);
   await page.locator('#f_system_access_review').selectOption('yes');
   await page.getByRole('button',{name:'Continue →',exact:true}).click();
   assert.equal(await page.evaluate(()=>globalThis.AOCJourney.getState().step),4);
   await page.locator('#f_system_review_name').fill('Legacy ERP v8');
   await page.locator('#f_system_review_actions').fill('Retrieve orders and create invoice drafts');
   await nav(7);await page.locator('.technical-review-notice').waitFor();
   assert.equal(await page.evaluate(()=>globalThis.AOCJourney.getState().result.build),state.result.build);
   assert.match(await page.locator('.technical-review-request').getAttribute('href'),/^mailto:support@alwaysopencommerce.com/);
   await nav(4);await page.locator('#f_system_access_review').selectOption('no');
   assert.equal(await page.locator('#f_system_review_name').count(),0);
   assert.equal(await page.evaluate(()=>globalThis.AOCJourney.getState().answers.system_review_name),undefined);
   await nav(7);await page.locator('#estimate').waitFor();
   assert.equal(await page.locator('.technical-review-notice').count(),0);
   state=await page.evaluate(()=>globalThis.AOCJourney.getState());
   await page.setViewportSize({width:390,height:844});
   await checkNoOverflow(area+' mobile');
   if(area==='area0')await page.screenshot({path:'artifacts/discovery-v13/mobile-estimate.png',fullPage:true});
   await page.setViewportSize({width:1440,height:1000});
   await page.locator('.discovery-payment-cta').click();
   assert.match(await page.locator('.payment-step').innerText(),/preview/);
   assert.equal(await page.locator('.g2-purchase').count(),0);
   assert.equal(writes.length,0,'example journey cannot write to APIs');
   // Preserve edited sample inputs while deliberately switching to a real estimate.
   await nav(2);const changed=categoryExamples[area].description+'\nOur team will confirm these sample assumptions.';
   await page.locator('#description').fill(changed);
   await page.getByRole('button',{name:'Use this as my starting point',exact:true}).click();
   const converted=await page.evaluate(()=>globalThis.AOCJourney.getState());
   assert.equal(converted.exampleId,'');assert.equal(converted.description,changed);
   assert.deepEqual(JSON.parse(JSON.stringify(converted.answers,(k,v)=>typeof v==='number'?String(v):v)),JSON.parse(JSON.stringify(state.answers,(k,v)=>typeof v==='number'?String(v):v)));assert.equal(converted.result,null);
   assert.equal(await page.locator('.example-notice').count(),0);
   // Leave-warning exists but does not silently store a draft.
   assert.equal(await page.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;}),true);
   if(area!=='area5')continue;
   // Known restrictions remain visible and prevent progression to purchase.
   await nav(5);await page.locator('#f_data_material_restriction').fill('Restricted');
   await nav(7);await page.locator('#estimate .estimate-alert').filter({hasText:/information restriction/}).waitFor();
   assert.equal(await page.locator('.discovery-payment-cta').isEnabled(),false);
   assert.equal(await page.locator('#sections > button:nth-of-type(8)').isEnabled(),false);
   await nav(5);await page.locator('#f_data_material_restriction').fill('Available');
   await nav(7);await page.locator('.discovery-payment-cta:enabled').waitFor();
   await page.locator('.discovery-payment-cta').click();await page.locator('.g2-purchase').waitFor();
   assert.match(await page.locator('.g2-purchase').innerText(),/complete video walkthrough/i);
   const save=page.getByRole('button',{name:'Save and review discovery order',exact:true});
   assert.equal(await save.isEnabled(),false);
   await page.locator('.g2-purchase__consent input').first().check();
   await save.click();await page.locator('.g2-purchase__agreement input').waitFor();
   assert.equal(await page.getByRole('button',{name:'Continue to Stripe',exact:true}).isEnabled(),false);
   assert.match(await page.locator('.g2-purchase__agreement').innerText(),/video walkthrough/);
   await page.locator('.g2-purchase__agreement input').check();
   assert.equal(await page.getByRole('button',{name:'Continue to Stripe',exact:true}).isEnabled(),true);
   assert.match(await page.locator('.g2-purchase__mode').innerText(),/test mode/);
   await page.screenshot({path:'artifacts/discovery-v13/payment-review.png',fullPage:true});
   // Creating a revised order resets both consents, without altering the saved one.
   await page.getByRole('button',{name:'Use my current estimate for a new discovery order',exact:true}).click();
   assert.equal(await save.isEnabled(),false);
   assert.equal(await page.locator('.g2-purchase__agreement').count(),0);
  }
  assert.deepEqual(errors,[]);
  assert.ok(writes.filter(([p])=>p==='/api/journey/calculate').length>=2);
  assert.equal(writes.filter(([p])=>p==='/api/payments/quote-request').length,1);
  assert.ok(!writes.some(([p])=>p.includes('checkout')));
  console.log('PASS: all six desktop/mobile journeys; four build rows and separate discovery; clear video/credit; no duplicate unknowns; examples convert without loss; known restrictions block payment; PDF download; distinct order consent; no real payments or external writes.');
 } finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exit(1)});
