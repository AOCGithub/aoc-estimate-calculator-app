import { InfoTooltip } from '../../components/InfoTooltip.jsx';

export function VoiceInput({ voice, disabled }) {
  const labels = { idle: 'Start Dictation', connecting: 'Cancel microphone setup', listening: 'Stop dictation', finishing: 'Cancel transcription' };
  const messages = { connecting: 'Opening your microphone. Wait for Recording before speaking.',
    listening: voice.soundDetected ? 'Recording. Microphone input detected. Press Stop when you finish.' : voice.meterAvailable && voice.seconds >= 10 ? 'No input level detected yet. Check the microphone selected below after stopping.' : 'Recording. Speak naturally, then press Stop. Text appears after transcription.',
    finishing: 'Turning your recording into text. Your microphone is off. Please wait.' };
  const status = messages[voice.phase] || voice.notice
    || (!voice.secure ? 'Microphone access is unavailable on this page. You can still type your description.'
      : !voice.supported ? 'Dictation is not supported in this browser. You can still type.'
        : !voice.ready ? 'Voice is unavailable. You can still type.' : 'Up to 2 minutes per recording.');
  return (
    <div className="process-dictation-controls">
      <div className="process-dictation-bar">
      <button type="button" className="voice-toggle" aria-pressed={voice.phase === 'listening'}
        disabled={disabled || (!voice.active && (!voice.supported || !voice.ready))}
        onClick={() => voice.active ? voice.stop() : voice.start()}>
        <svg className="dictation-button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
        </svg>
        {labels[voice.phase]}
        {voice.active && <span className="voice-time" aria-hidden="true">{Math.floor(voice.seconds / 60)}:{String(voice.seconds % 60).padStart(2, '0')}</span>}
      </button>
      <p id="voice-help" className="helper">Speak naturally, press Stop and review your text. Prefer to type? Enter your description directly below.</p>
      </div>
      {(voice.active || voice.notice || !voice.secure || !voice.supported || !voice.ready) && <p className="helper live-voice__status" role="status">{status}</p>}
      <div className="process-microphone-controls">
        {voice.microphoneLabel && <p className="helper">Microphone: <strong>{voice.microphoneLabel}</strong></p>}
        {voice.devices?.length > 0 && <div className="process-microphone-choice">
          <label htmlFor="dictation-microphone">Change microphone</label>
          <select id="dictation-microphone" value={voice.deviceId} disabled={disabled || voice.active}
            onChange={event => voice.selectDevice(event.target.value)}>
            <option value="">Use browser default</option>
            {voice.devices.map(device => <option key={device.id} value={device.id}>{device.label}</option>)}
          </select>
        </div>}
        <InfoTooltip label="Dictation privacy">Up to 2 minutes per recording. Audio is sent to OpenAI for transcription. This app does not save recordings. After a failed transcription, audio stays temporarily in this tab so you can retry; leaving this step discards it. Review names and numbers before continuing.</InfoTooltip>
      </div>
      {voice.canRetry && <button type="button" className="voice-retry" onClick={voice.retry} disabled={disabled}>Retry transcription</button>}
      {voice.error && <p className="helper error" role="alert">{voice.error}</p>}
    </div>
  );
}
