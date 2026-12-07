import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
const root = path.resolve('dist/client');
let mode = 'ok', uploads = 0;
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');
    if (pathname === '/api/voice/session') return res.end(JSON.stringify({ enabled: true, configured: true }));
    if (pathname === '/api/access/status') return res.end(JSON.stringify({ enabled: false, configured: true, authenticated: true }));
    if (pathname === '/api/journey/correct') return res.end(JSON.stringify({ configured: true }));
    if (pathname === '/api/intake/transcribe') {
      const chunks = []; for await (const chunk of req) chunks.push(chunk);
      const form = await new Request('http://localhost' + pathname, { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }).formData();
      const file = form.get('file'); assert.equal(file.type, 'audio/webm'); assert.ok(file.size > 100);
      uploads++;
      res.statusCode = mode === 'fail' ? 502 : 200;
      return res.end(JSON.stringify(mode === 'fail' ? { error: 'Synthetic provider failure.' } : { text: 'We prepare weekly reports.' }));
    }
    return res.end(JSON.stringify({ configured: false }));
  }
  const file = path.resolve(root, ['/','/automations','/automations/'].includes(pathname) ? 'index.html' : '.' + pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try { res.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg':'image/svg+xml', '.ttf':'font/ttf' }[path.extname(file)] || 'application/octet-stream'); res.end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});

let browser;
const checkReadable=async page=>{const dark=await page.locator('main').evaluate(root=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d');return [...root.querySelectorAll('p,li,summary,dt,dd')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden').filter(el=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=getComputedStyle(el).color;ctx.fillRect(0,0,1,1);const c=ctx.getImageData(0,0,1,1).data;return c[3]>0&&Math.max(...c.slice(0,3))<105}).map(el=>el.textContent.slice(0,65))});assert.deepEqual(dark,[],'Readable text');};
const shots='/workspace/scratch/5f47b5e23673/dark-review';
try {
 await mkdir(shots,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox']});
 for(const width of [1440,390]) {
  for(const [area,total] of [['Finance & billing',16075],['Orders, inventory & fulfillment',11525],['Customer service & returns',10050],['Sales & customer relationships',9525],['People & HR',10050],['Back-office administration',6975]]) {
   const page=await browser.newPage({viewport:{width,height:1000}}); page.setDefaultTimeout(8000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+'/automations',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('main').getAttribute('data-step'),null,'Introduction is not a numbered step');
   assert.equal(await page.locator('.content-only-label').textContent(),'How It Works');
   await page.getByRole('button',{name:'Start My Estimate',exact:true}).click();
   if(await page.getByRole('button',{name:area,exact:true}).count()===0) { console.log('ACTUAL AREAS',await page.locator('.area').allTextContents()); throw Error('Missing area '+area); }
   await page.getByRole('button',{name:area,exact:true}).click();
   if(area==='Finance & billing') await capture(page,{path:shots+'/step1-'+width+'.png',fullPage:true});
   await page.locator('.actions .primary').click();
   await page.getByRole('button',{name:'View Example',exact:true}).click();
   await page.getByRole('button',{name:'Use this example',exact:true}).click();
   if(area==='Finance & billing') await capture(page,{path:shots+'/step2-'+width+'.png',fullPage:true});
   await page.locator('.description-actions .primary').click();
   for(let step=3;step<=6;step++) {
    await page.locator('main[data-step="'+step+'"]').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow step '+step+' '+width);await checkReadable(page);
    if(area==='Finance & billing') await capture(page,{path:shots+'/step'+step+'-'+width+'.png',fullPage:true});
    await page.locator('.actions .primary').click();
   }
   await page.locator('main[data-step="7"]').waitFor();
   assert.ok((await page.locator('.estimate-preview-primary strong').innerText()).includes(total.toLocaleString('en-US')),'sample total');
   await page.getByRole('button',{name:/How This Is Calculated/}).click();
   await page.locator('.estimate-invoice__item>summary').first().click();
   if(area==='Finance & billing') await capture(page,{path:shots+'/step7-'+width+'.png',fullPage:true});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow estimate '+width);await checkReadable(page);
   // Verify an actual PDF download, without external providers or payment.
   if(area==='Finance & billing'&&width===1440) {
    const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download PDF',exact:true}).click();assert.ok((await download).suggestedFilename().endsWith('.pdf'));
   }
   await page.locator('.estimate-hero-actions .primary').click();
   const checkout = page.locator('main[data-step="8"]');
   await checkout.waitFor();
   assert.ok(await checkout.getByRole('heading',{name:'Purchase Discovery',exact:true}).isVisible());
   if(width===1440) assert.ok(await page.locator('[data-calculator-nav]').getByRole('button',{name:/Purchase Discovery/}).isVisible());
   const examples = checkout.locator('.discovery-examples');
   const terms = examples.locator('+ details');
   assert.equal(await examples.getAttribute('open'),null);
   assert.equal(await terms.getAttribute('open'),null);
   await examples.locator('summary').press('Enter');
   assert.equal(await terms.getAttribute('open'),null);
   assert.equal(await checkout.locator('.discovery-examples a[target="_blank"]').count(),4);
   assert.ok(await checkout.getByRole('link',{name:'View a Sample Purchase Confirmation'}).isVisible());
   await terms.locator('summary').click();
   assert.ok(await terms.getByRole('heading',{name:'Implementation Credit',exact:true}).isVisible());
   assert.ok(await checkout.getByRole('button',{name:'Proceed to Payment',exact:true}).isDisabled());
   await examples.locator('summary').press('Enter');
   assert.ok(await terms.getByRole('heading',{name:'Implementation Credit',exact:true}).isVisible());
   if(area==='Finance & billing') await capture(page,{path:shots+'/step8-'+width+'.png',fullPage:true});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow checkout '+width);await checkReadable(page);
   assert.deepEqual(errors,[]);console.log('PASS',width,area,total);
   await page.close();
  }
 }
} finally {await browser?.close();await new Promise(r=>server.close(r));}

async function capture(page,options){await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});await page.screenshot(options);}
