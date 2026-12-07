import {useEffect,useRef} from 'react';
import './setup.css';
export default function SetupCalculator({access}){
 const ref=useRef(null);
 useEffect(()=>{document.title='AI Foundational Setup Estimator · Always Open Commerce';let cancelled=false,cleanup;import('./runtime.mjs').then(({mountSetup})=>{if(!cancelled)cleanup=mountSetup(ref.current,{saveData:access.saveData});});return()=>{cancelled=true;cleanup?.();};},[access.saveData]);
 return <div className="setup-calculator" ref={ref}/>;
}
