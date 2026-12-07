import {useCallback,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Brand} from '../../components/Brand.jsx';
import {Icon} from '../../components/Icon.jsx';
import {InfoTooltip} from '../../components/InfoTooltip.jsx';
import {LiveContext} from '../../components/LiveContext.jsx';
import {RestartDialog} from '../../components/RestartDialog.jsx';
import {StepNavigation} from '../calculator/StepNavigation.jsx';
import {MobileStepNavigation} from '../calculator/MobileStepNavigation.jsx';
import {SetupDictation} from './SetupDictation.jsx';
import {setupIcons} from './icons.mjs';
import './setup.css';
const titles=['Setup services','Describe Your Setup','Team & starting point','Scope & training','Your Estimate','Discovery & Implementation Plan'];
export default function SetupCalculator({access}){
 const root=useRef(null),api=useRef(null),main=useRef(null);
 const [view,setView]=useState({step:0,intro:true,services:[],tips:[]});
 const [mobileOpen,setMobileOpen]=useState(false),[restartOpen,setRestartOpen]=useState(false);
 const closeMobile=useCallback(()=>setMobileOpen(false),[]);
 const scroll=useCallback(()=>{requestAnimationFrame(()=>{main.current?.focus({preventScroll:true});window.scrollTo({top:0});});},[]);
 const update=useCallback(next=>setView(next),[]);
 const descriptionChanged=useCallback(description=>setView(previous=>({...previous,description})),[]);
 const applyTranscript=useCallback(text=>api.current?.setDescription(text),[]);
 const voiceActive=useCallback(active=>api.current?.setDictationActive(active),[]);
 useEffect(()=>{document.title='AI Foundational Setup Estimator · Always Open Commerce';let cancelled=false;
  import('./runtime.mjs').then(({mountSetup})=>{if(!cancelled)api.current=mountSetup(root.current,{saveData:access.saveData,icons:setupIcons,onRender:update,onNavigate:scroll,onDescriptionChange:descriptionChanged});});
  return()=>{cancelled=true;api.current?.destroy();api.current=null;};
 },[access.saveData,update,scroll,descriptionChanged]);
 const navigation={currentStep:view.step+1,contentOnly:view.intro,hasArea:!!view.services.length,hasDescription:true,hasEstimate:view.step>=4,titles,isUnavailable:index=>index>view.step,onNavigate:step=>api.current?.navigate(step-1),onShowContent:()=>api.current?.showIntro()};
 const restart=()=>{setRestartOpen(false);api.current?.restart();};
 const endSession=async()=>{await access.logout();};
 return <div className="estimator-shell setup-estimator">
  <header className="app-header"><Brand inverse/><LiveContext/>
   <button type="button" className="mobile-steps-toggle" aria-expanded={mobileOpen} aria-controls="mobile-calculator-steps" onClick={()=>setMobileOpen(true)}><Icon name="menu"/>{view.intro?'How it works':`Step ${view.step+1} of 6`}</button>
   <div className="header-session-actions"><button type="button" className="quiet" onClick={()=>setRestartOpen(true)}>Start over</button>{access.enabled&&<button type="button" className="quiet" onClick={endSession}>End session</button>}</div>
   {!view.intro&&<progress className="mobile-progress" value={view.step+1} max="6" aria-hidden="true"/>}
  </header>
  <div className="calculator-layout">
   <aside className="audit-navigation" aria-label="Free audit journey"><div className="audit-navigation__intro"><Brand inverse/><p className="estimator-product-title">AI Foundational Setup Estimator</p></div><StepNavigation {...navigation}/></aside>
   <main ref={main} tabIndex={-1} data-step={view.intro?undefined:view.step+1} data-content-only={view.intro||undefined} className={`calculator-main calculator-main--ready${!view.intro&&view.step>=4?' calculator-main--final':''}`}><div className="calculator-workspace">
    <div className="workspace-session-actions"><button type="button" className="quiet" onClick={()=>setRestartOpen(true)}>Start over</button>{access.enabled&&<button type="button" className="quiet" onClick={endSession}>End session</button>}</div>
    <div ref={root} className="setup-content"/>
    <footer><span>Always Open Commerce · USD · Estimates only</span><span>setup-2026-12-07-v1</span></footer>
   </div></main>
  </div>
  <MobileStepNavigation open={mobileOpen} onClose={closeMobile} onRestart={()=>setRestartOpen(true)} onEndSession={endSession} canEndSession={access.enabled} productTitle="AI Foundational Setup Estimator" {...navigation}/>
  <RestartDialog open={restartOpen} onCancel={()=>setRestartOpen(false)} onConfirm={restart}/>
  {view.dictationTarget&&createPortal(<SetupDictation description={view.description||''} onChange={applyTranscript} onActive={voiceActive}/>,view.dictationTarget)}
  {view.tips.map((tip,index)=>createPortal(<InfoTooltip label={tip.label}>{tip.text}</InfoTooltip>,tip.element,index))}
 </div>;
}
