import assert from 'node:assert/strict'
import {estimate,fresh,areas,needsData} from './dist/pricing.mjs'
const cost=s=>estimate(s).total
let count=0
for(let i=0;i<8;i++){
 const a=areas[i],q=fresh(i)
 assert.equal(cost(q),a.low)
 assert.equal(needsData(q),false)
 assert.equal(cost({...q,foundation:'reuse'}),a.low)
 assert.equal(cost({...q,app:'unknown'}),a.low)
 assert.ok(estimate({...q,app:'unknown'}).flags.length)
 for(let [name] of a.features)for(let plan of [3200,4900])for(let spent of [0,1200,plan]){
 const s={...fresh(i,'full'),features:[name],plan,spent}
 const p=estimate(s)
 assert.ok(p.total>a.base)
 assert.equal(p.total,p.applied+p.extra)
 assert.equal(p.left+p.applied,p.available)
 assert.equal(p.available+spent,plan)
 assert.ok(p.left>=0&&p.applied>=0&&p.extra>=0)
 count++
 }
}
let s=fresh(1,'full')
assert.equal(cost(s),750)
s.features=[0,1,2,4,5].map(i=>areas[1].features[i][0])
assert.equal(cost(s),3600)
assert.equal(estimate(s).route,'solutions@alwaysopencommerce.com')
s.partner='member';s.spent=1200;s.services=['video']
let p=estimate(s)
assert.equal(p.route,'support@alwaysopencommerce.com')
assert.equal(p.extra,1750)
assert.equal(cost({...s,rate:30,hours:50}),3750)
assert.equal(estimate({...s,plan:4900,spent:0}).left,1150)
let setup=fresh(1,'setup')
assert.equal(cost({...setup,ai:'chatgpt',services:['video']}),1000)
assert.equal(cost({...setup,google:true}),500)
assert.equal(cost({...setup,ai:'claude',google:true}),3000)
assert.equal(cost({...setup,database:true}),1000)
assert.equal(cost({...setup,database:true,dbMigration:'Import selected data',dbReadiness:'Needs cleanup'}),1700)
assert.equal(cost({...setup,google:true,workspace:'Both'}),800)
assert.equal(estimate({...s,app:'custom',approvals:'staged',risk:'high',rules:'large'}).tier,'Complex')
console.log(count,'feature and budget combinations passed, plus quick, setup, content, ROI, risk and routing assertions.')
