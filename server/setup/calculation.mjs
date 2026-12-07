import {createRequire} from 'node:module';
import {calculateSetup,cleanSetup,requiredSetup,SETUP_VERSION} from '../../shared/setup-engine.mjs';
const options=createRequire(import.meta.url)('../../shared/setup-options.json');
const multi=new Set(['departments','googleScope','features','formats','apps','databaseTypes','dbSources','trainingTopics','toolTraining']);
const textFields=new Set(['people','otherDepartment','otherSource','otherApp','dbName','dbSourceName']);
function invalid(message){throw new Error(message);}
export function validateSetup(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['services','description','answers'].includes(k)))invalid('Invalid setup request.');
 const {services,description,answers}=body;
 if(!Array.isArray(services)||!services.length||services.length>3||new Set(services).size!==services.length||services.some(s=>!['chatgpt','claude','google','database'].includes(s))||services.includes('chatgpt')&&services.includes('claude'))invalid('Choose one AI platform and your optional setup services.');
 if(typeof description!=='string'||description.trim().length<20||description.length>18000)invalid('Describe your setup in 20–18,000 characters.');
 if(!answers||typeof answers!=='object'||Array.isArray(answers))invalid('Review your setup answers.');
 for(const [key,value] of Object.entries(answers)){
  if(!Object.hasOwn(options,key)&&!textFields.has(key)&&!['apps','toolTraining'].includes(key))invalid('Unknown setup field: '+key);
  const values=multi.has(key)?value:[value];
  if(!Array.isArray(values)||values.length>50||values.some(v=>typeof v!=='string'||!v.trim()||v.length>500))invalid('Invalid answer: '+key);
  if(Object.hasOwn(options,key)&&values.some(v=>!options[key].includes(v)))invalid('Choose a listed option for '+key+'.');
  if(multi.has(key)&&new Set(values).size!==values.length)invalid('Repeated answer: '+key);
 }
 const clean=cleanSetup(services,answers);
 for(const step of [2,3])for(const key of requiredSetup(services,clean,step))if(Array.isArray(clean[key])?!clean[key].length:!String(clean[key]??'').trim())invalid('Complete the '+key+' question.');
 if(!/^\d+$/.test(clean.people)||Number(clean.people)<1||Number(clean.people)>10000)invalid('Team size must be a whole number from 1 to 10,000.');
 return {services:[...services],description:description.trim(),answers:clean};
}
export function setupCalculation(body){
 const input=validateSetup(body);
 return {...input,result:calculateSetup(input.services,input.answers),version:SETUP_VERSION};
}
