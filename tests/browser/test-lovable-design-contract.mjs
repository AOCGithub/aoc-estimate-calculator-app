import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const fixture=JSON.parse(await readFile('tests/fixtures/lovable-dark-design.json','utf8'));
const root=path.resolve('dist/client');
const api=pathname=>pathname==='/api/access/status'?{enabled:false,configured:true,authenticated:true}:pathname==='/api/voice/session'?{enabled:true,configured:true}:{configured:false};
const server=http.createServer(async(req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;if(pathname.startsWith('/api/')){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(api(pathname)))}const file=path.resolve(root,pathname==='/'?'index.html':'.'+pathname);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.writeHead(404).end()}});
const differences=[];let comparisons=0,browser;
const read=async(page,selector,props)=>page.locator(selector).first().evaluate((el,props)=>{const cs=getComputedStyle(el),out={},canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d');for(const p of props){let v=cs[p];if(p==='fontFamily')v=v.split(',')[0].replaceAll('"','').trim();if(p.endsWith('Color')||p==='color'){ctx.clearRect(0,0,1,1);ctx.fillStyle=v;ctx.fillRect(0,0,1,1);v=[...ctx.getImageData(0,0,1,1).data].join(',')}out[p]=v}return out},props);
async function check(page,step,width){for(const record of fixture.records.filter(r=>r.step===step&&r.width===width)){const actual=await read(page,record.selector,Object.keys(record.expected));for(const [key,expected]of Object.entries(record.expected)){comparisons++;if(actual[key]!==expected)differences.push({width,step,name:record.name,property:key,expected,actual:actual[key]})}}}
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(8000);
  if(process.env.AOC_VISUAL_TARGET)await page.route('**/api/**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify(api(new URL(route.request().url()).pathname))}));
  await page.goto(process.env.AOC_VISUAL_TARGET||'http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  await check(page,1,width);
  if(width===390)await page.getByRole('button',{name:/Step 1 of 8/}).click();
  await page.locator('.content-only-tab:visible').click();await check(page,'content',width);
  await page.locator('.content-only-page .discovery-requirements>summary').click();
  const contentText=await page.locator('.content-only-page .discovery-requirements').innerText();assert.ok(contentText.includes('A complete video walkthrough'));
  await page.getByRole('button',{name:'Back to estimator',exact:true}).click();
  await page.getByRole('button',{name:'Finance & billing',exact:true}).click();await page.locator('.actions .primary').click();
  await page.getByRole('button',{name:'View Example',exact:true}).click();await page.getByRole('button',{name:'Use this example',exact:true}).click();await check(page,2,width);await page.locator('.description-actions .primary').click();
  for(let step=3;step<=6;step++){await page.locator('main[data-step="'+step+'"]').waitFor();await check(page,step,width);await page.locator('.actions .primary').click()}
  await page.locator('main[data-step="7"]').waitFor();await check(page,7,width);
  await page.locator('.estimate-hero-actions .primary').click();await page.locator('main[data-step="8"]').waitFor();await check(page,8,width);
  await page.close();
 }
 console.log(JSON.stringify(differences,null,2));assert.equal(differences.length,0,'Approved Lovable computed styles must match');console.log('PASS:',comparisons,'rendered font, weight, size, line height, spacing, color and component checks against approved Lovable reference.');
}finally{await browser?.close();await new Promise(r=>server.close(r))}
