// The subcategory narrows the questions. Only actual work enters the pricing engine.
import {areas,fresh} from './pricing.mjs'
export const topics=[
 ['ShoppingCart','Product Creation & Updates','New products, listing changes and attributes.','Which product details should change? Tell us where the details come from and who approves them.','What should happen to product records?',['Create draft products','Update existing fields','Create and update products'],[2,3],
 'Draft new products','Each week, create draft products for 60 new SKUs from Google Sheets. Map sizes and colors to variants in Shopify. Merchandising approves before publishing.','Google Sheets, Shopify',0,'sheet','review','60','Weekly',[2]],
 ['SquarePen','Product Content & Enrichment','Descriptions, titles, SEO metadata and translations.','Tell us what to write or improve, which product facts to use and where the copy should go.','What content do you need?',['Write product descriptions','Improve titles and metadata','Translate existing copy','Fill missing specifications'],[3],
 'Product descriptions','Use approved specifications in Google Sheets to draft descriptions for 120 products each month. Save the drafts in Google Docs for review.','Google Sheets, Google Docs, ChatGPT',0,'sheet','file','120','Monthly',[]],
 ['FolderOpen','Product Images & Media','Image generation, resizing, file names and organization.','Where do the files arrive, what needs to change and where should finished files go?','What should happen to the images?',['Resize and rename files','Organize images by SKU','Generate product images','Remove backgrounds'],[3],
 'Image preparation','When images arrive for 40 products in Google Drive, resize them, rename them by SKU and save copies in an approved folder. Our team uploads them.','Google Drive',0,'sheet','file','40','As events happen',[]],
 ['CircleDollarSign','Pricing & Promotions','Price updates, margin rules, sales and discounts.','Where do your prices come from? Explain the calculation, timing and whether anyone needs to approve changes.','What should happen to prices?',['Compare prices and flag changes','Apply a markup or margin rule','Prepare a promotion','Schedule price changes'],[0],
 'Supplier price review','Every Monday, compare a supplier price file with 450 Shopify products. Apply our markup and save proposed changes in Google Sheets for approval. Leave live prices unchanged.','Shopify, Google Sheets',1,'supplier','file','450','Weekly',[]],
 ['Boxes','Catalog Management','Categories, collections, variants and relationships.','Tell us how products are grouped, which rules apply and where catalog changes should appear.','How should the catalog be organized?',['Assign categories or collections','Map variants','Group related products','Standardize attributes'],[3],
 'Variant mapping','Every week, group 800 Shopify SKUs by parent product and map size and color variants. Send the proposed groups to merchandising for review.','Shopify, Google Sheets',1,'store','review','800','Weekly',[]],
 ['Database','Supplier & Product Feeds','Supplier imports, field mapping, feeds and sync.','Which feeds do you receive, how often, and what should happen to unmatched records?','What should the feed workflow do?',['Validate supplier feeds','Import and map fields','Export a product feed','Synchronize supplier records'],[0,2,3],
 'Supplier feed validation','Every day, validate supplier feeds for 2,500 products against BigCommerce. Flag missing identifiers and send rejected rows to Google Sheets.','BigCommerce, Google Sheets',0,'supplier','file','2500','Daily',[]],
 ['Store','Marketplace & Channel Management','Listings across storefronts and marketplaces.','Which stores or marketplaces are involved? Tell us what changes by channel and who publishes the listings.','What should change by channel?',['Prepare marketplace listings','Adapt required attributes','Check listing errors','Synchronize listings'],[2,3],
 'Channel listing drafts','Each week, adapt attributes for 300 products from Shopify to Amazon and eBay. Prepare draft listings for channel managers to approve.','Shopify, Amazon, eBay',1,'store','review','300','Weekly',[]],
 ['ListChecks','Product Data Quality','Missing information, duplicates and inconsistencies.','What should we check, what counts as an error and how should your team see the results?','What should we check?',['Find missing details','Find duplicate records','Check inconsistent values','Validate required formats'],[0],
 'Missing descriptions','Every Friday, check 900 Shopify products for missing descriptions and list the affected SKUs in Google Sheets. No changes to products.','Shopify, Google Sheets',0,'store','file','900','Weekly',[],true],
 ['CircleHelp','Other / Multiple Areas / Not Sure','Describe one workflow that spans several areas or doesn’t fit above.','Describe what starts the process, the information you use and what the finished result should look like.','What work is involved?',['Check product information','Combine several sources','Create or update content','Coordinate multiple operations'],[0,1,2,3,4],
 'Catalog cleanup','Each week, validate a feed of 200 supplier records, map variants, improve titles, generate product images and stage changes for merchandising approval. Keep live prices unchanged.','Shopify, Google Sheets, Google Drive, ChatGPT',3,'multiple','review','200','Weekly',[0,1,2,3]]
].map(([icon,name,summary,guide,question,tasks,extra,label,description,apps,task,origin,output,count,frequency,selected,quick])=>({icon,name,summary,guide,question,tasks,extra,label,description,apps,task,origin,output,count,frequency,selected,quick}))
export const origins=[['store','Our ecommerce platform'],['sheet','Files, documents or spreadsheets'],['supplier','Supplier or external system'],['ai','AI-generated material'],['multiple','Multiple sources'],['unknown','Not sure yet']]
export const outputs=[['file','Save a file, sheet or report'],['review','Prepare a draft for review'],['approved','Update after approval'],['automatic','Automatically update live records'],['channels','Publish or sync across channels'],['unknown','Not sure yet']]
export const volumes=['Fewer than 100','100–1,000','1,001–10,000','More than 10,000','Not sure yet']
export const volumeOf=n=>!n?volumes[4]:volumes[n<100?0:n<=1000?1:n<=10000?2:3]
const labels=areas[0].features.map(x=>x[0])
export function initTopic(topic){
 return {...fresh(0,'custom'),topic,apps:'',task:'Not sure yet',origin:'unknown',output:'unknown',products:volumes[4],additional:[],destination:'',livePrice:false,ecoTitle:topics[topic].name}
}
export function choices(s){
 return topics[s.topic].extra.map(i=>labels[i]).filter(k=>k!==s.task&&k!==labels[4])
}
export function reconcile(s){
 const live=['approved','automatic','channels'].includes(s.output)
 s.action=s.output==='approved'?'approved':['automatic','channels'].includes(s.output)?'automatic':'review'
 const extras=new Set(s.additional.filter(k=>choices(s).includes(k)))
 if(labels.includes(s.task))extras.add(s.task)
 if(s.topic===3&&live)extras.add(labels[4])
 if(s.topic===8&&s.livePrice&&live)extras.add(labels[4])
 s.additional=s.additional.filter(k=>choices(s).includes(k))
 s.features=[...extras]
 if(s.features.length||s.output==='channels')s.mode='full'
 s.ecoTitle=labels.includes(s.task)?'Multi-step workflow':s.task==='Not sure yet'?topics[s.topic].name:s.task
 return s
}
export function example(i){
 const a=topics[i]
 return reconcile({...initTopic(i),sample:true,sampleLabel:a.label,description:a.description,apps:a.apps,task:a.tasks[a.task],origin:a.origin,output:a.output,products:volumeOf(+a.count),frequency:a.frequency,additional:a.selected.map(j=>labels[j]),mode:a.quick?'quick':'full',quickExample:a.quick?a.description:'',people:i===8?3:2,services:i===8?['sop']:[],rules:i===8?'some':'simple',sources:origins.find(x=>x[0]===a.origin)[1],examples:'A redacted source record and its expected result.',contact:'Sample project lead',email:'review@example.com',date:'Next available start',notes:'Please confirm the scope before work begins.',hours:a.quick?4:20,rate:32,inferred:a.description})
}
export function infer(s){
 const d=s.description.toLowerCase()
 const clean=d.split(/[.;\n]/).filter(t=>!/\b(no|not|never|without|manually|unchanged|don.t)\b/.test(t)).join(' ')
 const a=topics[s.topic]
 const matches=[
 [/new sku|new product|create draft/,/update|change/,/create and update/],
 [/description/,/title|metadata/,/translat/,/specification/],
 [/resiz|renam/,/organi[sz]/,/generat.*image|create.*image/,/background/],
 [/compare|flag|alert/,/markup|margin/,/promot|discount/,/schedule/],
 [/categor|collection/,/variant|parent sku/,/related/,/standard/],
 [/validat|check/,/import|map field/,/export/,/synch?/],
 [/prepare/,/adapt|attribute/,/error/,/sync/],
 [/missing|blank/,/duplicat/,/inconsisten/,/format/],
 [/check/,/combine/,/content/,/multiple/]
 ][s.topic]
 const idx=matches.reduce((j,re,i)=>re.test(clean)?i:j,-1)
 const apps=['Shopify','BigCommerce','WooCommerce','Magento','Amazon','eBay','Google Docs','Google Sheets','Google Drive','ChatGPT','Dropbox','Slack','Gmail','Excel','Etsy','Walmart','Microsoft Teams'].filter(x=>d.includes(x.toLowerCase()))
 const n=d.match(/(\d[\d,]*)\s*(?:(?:shopify|bigcommerce|woocommerce|magento|amazon|ebay|new|existing|supplier)\s+)*(?:products?|skus?|listings?|records?|items?)\b/)
 const live=/automatically (update|publish|change)|update live|publish live|change live/.test(clean)
 const output=/across channels|sync (to|across)|publish to multiple/.test(clean)?'channels':/after approval|once approved/.test(clean)?'approved':live?'automatic':/save|spreadsheet|report|google sheets|folder|export/.test(clean)?'file':/review|approv|draft/.test(clean)?'review':'unknown'
 const origin=/multiple sources|several sources/.test(clean)?'multiple':/supplier|vendor/.test(clean)?'supplier':/shopify|woocommerce|bigcommerce|magento|store|catalog/.test(clean)?'store':/sheet|file|drive|document|csv/.test(clean)?'sheet':/ai.generated/.test(clean)?'ai':'unknown'
 const mode=/markup|margin|translat|generat|map variants|several|multiple|then|sync|enrich|adapt|resize.*rename/.test(clean)?'full':/missing|flag|list |alert|notify|save|copy|log /.test(clean)?'quick':'custom'
 const frequency=/weekly|every (monday|tuesday|wednesday|thursday|friday|week)/.test(d)?'Weekly':/daily|every day/.test(d)?'Daily':/monthly/.test(d)?'Monthly':/hourly/.test(d)?'Hourly':'As events happen'
 const additional=choices({...s,task:''}).filter(k=>clean.includes(k.toLowerCase()))
 return reconcile({...(s.sample?initTopic(s.topic):s),description:s.description,task:a.tasks[idx]||'Not sure yet',mode,origin,output,products:volumeOf(Number(n?.[1].replaceAll(',',''))),frequency,additional,apps:apps.join(', '),livePrice:/update live prices/.test(clean),sample:false,quickExample:mode==='quick'?s.description:'',inferred:s.description})
}
export function scopeInfo(s){
 if(s.topic==null)return ''
 return [topics[s.topic].name,s.task,origins.find(x=>x[0]===s.origin)[1],outputs.find(x=>x[0]===s.output)[1],s.destination&&s.output==='channels'?s.destination:'','Products · '+s.products].filter(Boolean).join('\n')
}
