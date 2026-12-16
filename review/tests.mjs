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
 for(let [name] of a.features)for(const foundation of ['ready','reuse','partial']){
 const state={...fresh(i,'full'),features:[name],foundation}
 const p=estimate(state)
 assert.ok(p.total>a.base)
 assert.equal(p.total,p.items.reduce((sum,x)=>sum+x.price,0))
 assert.equal(cost({...state,foundation:'ready'})+(foundation==='partial'?250:0),p.total)
 assert.ok(!('applied' in p))
 count++
 }
}
let s=fresh(1,'full')
assert.equal(cost(s),750)
s.features=[0,1,2,4,5].map(i=>areas[1].features[i][0])
assert.equal(cost(s),3600)
assert.equal(estimate(s).route,'support@alwaysopencommerce.com')
s.services=['video']
assert.equal(cost(s),3750)
assert.equal(cost({...s,rate:30,hours:50}),3750)
let setup=fresh(1,'setup')
assert.equal(cost({...setup,ai:'chatgpt',services:['video']}),1000)
assert.equal(cost({...setup,google:true}),500)
assert.equal(cost({...setup,ai:'claude',google:true}),3000)
assert.equal(cost({...setup,database:true}),1000)
assert.equal(cost({...setup,database:true,dbMigration:'Import selected data',dbReadiness:'Needs cleanup'}),1700)
assert.equal(cost({...setup,google:true,workspace:'Both'}),800)
assert.equal(estimate({...s,app:'custom',approvals:'staged',risk:'high',rules:'large'}).tier,'Complex')
console.log(count,'feature and setup combinations passed, plus quick, setup, content, ROI, risk and routing assertions.')

import {topics,example,initTopic,volumes,infer,reconcile,scopeInfo} from './dist/ecommerce.mjs'
assert.equal(topics.length,9)
for(const [i,t] of topics.entries()){
 const draft=example(i)
 assert.equal(cost(draft),[1500,750,750,750,1500,1350,750,300,3925][i])
 assert.ok(scopeInfo(draft).includes(t.name)&&draft.apps&&draft.description&&draft.contact)
 assert.equal(cost(initTopic(i)),300)
 for(const products of volumes){
  assert.equal(cost({...draft,products}),cost(draft))
  assert.equal(cost({...draft,products,ai:'chatgpt',docs:true}),cost({...draft,ai:'chatgpt',docs:true}))
 }
 assert.equal(new Set(draft.features).size,draft.features.length)
}
const simple=infer({...initTopic(7),description:'Every Friday check 900 Shopify products for missing descriptions and list the affected SKUs in Google Sheets.'})
assert.equal(simple.products,volumes[1])
assert.equal(simple.frequency,'Weekly')
assert.equal(estimate(simple).total,300)
assert.equal(needsData(simple),false)
const prices=example(3)
assert.equal(cost(reconcile({...prices,output:'automatic'})),3675)
assert.equal(cost(reconcile({...prices,output:'file'})),750)
assert.equal(cost(infer({...example(8),description:'Flag missing details in Shopify.'})),300)
console.log('All ecommerce examples, product counts, setup separation, quick path and price update checks passed.')
