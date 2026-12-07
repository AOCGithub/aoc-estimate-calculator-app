import {useEffect} from 'react';
import {useLiveDictation} from '../description/useLiveDictation.js';
import {VoiceInput} from '../description/VoiceInput.jsx';

// Share the working estimator's microphone selection, recording, transcription,
// retry, privacy and cleanup behavior. No browser SpeechRecognition fallback.
export function SetupDictation({description,onChange,onActive}){
 const voice=useLiveDictation({description,area:'setup',onChange});
 useEffect(()=>{onActive(voice.active);return()=>onActive(false);},[voice.active,onActive]);
 return <VoiceInput voice={voice} disabled={false}/>;
}
