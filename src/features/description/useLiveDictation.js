import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SECONDS = 120;
const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];

function stopMicrophone(session) {
  clearInterval(session.clock);
  clearInterval(session.meter);
  session.stream?.getTracks().forEach(track => { track.onended = null; track.stop(); });
  session.source?.disconnect();
  session.audioContext?.close().catch(() => {});
}

function release(session) {
  clearTimeout(session.timeout);
  session.controller?.abort();
  if (session.recorder) {
    session.recorder.ondataavailable = null;
    session.recorder.onstop = null;
    session.recorder.onerror = null;
    if (session.recorder.state !== 'inactive') session.recorder.stop();
  }
  stopMicrophone(session);
  session.chunks = [];
}

// Keep the public hook name stable for DescriptionSection. Audio is held in memory
// only, then sent to the existing authenticated transcription endpoint on Stop.
export function useLiveDictation({ description, area, onChange }) {
  const latest = useRef({ description, area, onChange });
  latest.current = { description, area, onChange };
  const current = useRef(null);
  const retryAudio = useRef(null);
  const selectedDevice = useRef('');
  const [status, setStatus] = useState({ ready: false, phase: 'idle', seconds: 0, error: '', notice: '', soundDetected: false, meterAvailable: false, canRetry: false, devices: [], deviceId: '', microphoneLabel: '' });
  const secure = window.isSecureContext;
  const supported = Boolean(secure && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

  const finish = useCallback((notice = '', error = '', retainAudio = false) => {
    const session = current.current;
    if (!session) return;
    current.current = null;
    release(session);
    if (!retainAudio) retryAudio.current = null;
    setStatus(state => ({ ...state, phase: 'idle', notice, error, canRetry: retainAudio && Boolean(retryAudio.current) }));
  }, []);

  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    if (supported) fetch('/api/voice/session', { credentials: 'same-origin', signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!disposed) setStatus(state => ({ ...state, ready: Boolean(response.ok && data.enabled && data.configured),
          error: response.ok ? '' : 'Dictation could not be checked. Refresh this page or type your description.' }));
      }).catch(error => {
        if (!disposed && error.name !== 'AbortError') setStatus(state => ({ ...state, error: 'Dictation could not be checked. Refresh this page or type your description.' }));
      });
    const leave = () => {
      if (document.hidden && current.current?.phase !== 'finishing') finish('Dictation cancelled when you left this tab. Your existing text is unchanged.');
    };
    document.addEventListener('visibilitychange', leave);
    return () => {
      disposed = true;
      controller.abort();
      document.removeEventListener('visibilitychange', leave);
      const session = current.current;
      current.current = null;
      if (session) release(session);
      retryAudio.current = null;
    };
  }, [finish, supported]);

  async function transcribe(session, blob) {
    if (current.current !== session) return;
    session.phase = 'finishing';
    session.controller = new AbortController();
    retryAudio.current = blob;
    setStatus(state => ({ ...state, phase: 'finishing', error: '', notice: '', canRetry: false }));
    session.timeout = setTimeout(() => {
      if (current.current === session) finish('', 'Transcription timed out. Retry transcription without recording again, or type your description.', true);
    }, 60000);
    try {
      const form = new FormData();
      const type = blob.type.split(';')[0];
      const extension = type === 'audio/mp4' ? 'm4a' : type === 'audio/ogg' ? 'ogg' : 'webm';
      // Remove codec parameters so the existing server MIME allowlist accepts the recording.
      form.append('file', new Blob([blob], { type }), 'description.' + extension);
      const response = await fetch('/api/intake/transcribe', { method: 'POST', credentials: 'same-origin', body: form, signal: session.controller.signal });
      const data = await response.json();
      if (current.current !== session) return;
      if (!response.ok || typeof data.text !== 'string') {
        throw new Error(response.status === 401 ? 'Your session has expired. Sign in again before retrying dictation.'
          : response.status === 429 ? 'Transcription is temporarily busy. Retry transcription shortly.'
            : data.error || 'Could not transcribe this recording. Retry transcription or type your description.');
      }
      const text = data.text.trim();
      if (!text) return finish('', 'No speech was recognized. Check your selected microphone and try recording again.');
      const prefix = latest.current.description;
      const combined = prefix + (prefix && !/\s$/u.test(prefix) ? '\n\n' : '') + text;
      latest.current.onChange(combined.slice(0, 18000));
      finish(combined.length > 18000 ? 'Description limit reached. The last words were shortened; review your text.'
        : 'Dictation added. Review names, numbers and wording before continuing.');
    } catch (error) {
      if (current.current !== session) return;
      finish('', error instanceof TypeError ? 'Could not reach transcription. Retry transcription without recording again.'
        : error.message || 'Could not transcribe this recording. Retry transcription or type your description.', true);
    }
  }

  function stop() {
    const session = current.current;
    if (!session) return;
    if (session.phase !== 'listening') return finish('Dictation cancelled. Your existing text is unchanged.');
    session.phase = 'finishing';
    setStatus(state => ({ ...state, phase: 'finishing' }));
    clearInterval(session.clock);
    // Stop the recorder first, allowing its final dataavailable event to complete.
    session.recorder.stop();
    stopMicrophone(session);
  }

  async function start() {
    if (current.current || !supported || !status.ready || latest.current.description.length >= 18000) return;
    retryAudio.current = null;
    const session = { phase: 'connecting', chunks: [], bytes: 0 };
    current.current = session;
    setStatus(state => ({ ...state, phase: 'connecting', seconds: 0, error: '', notice: '', soundDetected: false, meterAvailable: false, canRetry: false }));
    session.timeout = setTimeout(() => {
      if (current.current === session) finish('', 'Microphone access timed out. Allow microphone access in your browser, then try again.');
    }, 30000);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: selectedDevice.current ? { deviceId: { exact: selectedDevice.current } } : true, video: false,
      });
      if (current.current !== session) { stream.getTracks().forEach(track => track.stop()); return; }
      clearTimeout(session.timeout);
      session.stream = stream;
      const audioTrack = stream.getAudioTracks()[0];
      if (!audioTrack) throw new Error('no_microphone');
      setStatus(state => ({ ...state, microphoneLabel: audioTrack.label || 'Browser default microphone' }));
      navigator.mediaDevices.enumerateDevices?.().then(devices => {
        if (current.current !== session) return;
        setStatus(state => ({ ...state, devices: devices.filter(device => device.kind === 'audioinput'
          && device.deviceId && !['default', 'communications'].includes(device.deviceId))
          .map(device => ({ id: device.deviceId, label: device.label || 'Microphone' })) }));
      }).catch(() => {});
      const mimeType = MIME_TYPES.find(type => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw new Error('unsupported_recording');
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64000 });
      session.recorder = recorder;
      recorder.ondataavailable = event => {
        if (current.current !== session || !event.data.size) return;
        session.chunks.push(event.data);
        session.bytes += event.data.size;
        if (session.bytes > MAX_BYTES) finish('', 'Recording is too large. Please make a shorter recording.');
      };
      recorder.onerror = () => finish('', 'Your microphone could not record. Check your input device and try again.');
      recorder.onstop = () => {
        if (current.current !== session) return;
        const blob = new Blob(session.chunks, { type: recorder.mimeType || mimeType });
        session.chunks = [];
        if (!blob.size) return finish('', 'No audio was captured. Check your microphone and record again.');
        transcribe(session, blob);
      };
      stream.getAudioTracks().forEach(track => { track.onended = () => {
        if (current.current === session && session.phase === 'listening') stop();
      }; });
      // Metering is a local hint only; it never stores or logs microphone audio.
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const context = new AudioContext();
        session.audioContext = context;
        context.resume().catch(() => {});
        if (current.current !== session) { context.close().catch(() => {}); return; }
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        session.source = context.createMediaStreamSource(stream);
        session.source.connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        session.meter = setInterval(() => {
          if (current.current !== session) return;
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
          // Remember any detected input for this recording. Pauses must not
          // incorrectly report that a working microphone has stopped capturing.
          session.soundDetected ||= rms > 0.002;
          const soundDetected = Boolean(session.soundDetected);
          setStatus(state => ({ ...state, soundDetected, meterAvailable: context.state === 'running' }));
        }, 200);
      } catch { /* Recording remains usable when local metering is unsupported. */ }
      if (current.current !== session) return;
      recorder.start(1000);
      session.phase = 'listening';
      session.started = Date.now();
      setStatus(state => ({ ...state, phase: 'listening' }));
      session.clock = setInterval(() => {
        if (current.current !== session) return;
        const seconds = Math.floor((Date.now() - session.started) / 1000);
        setStatus(state => ({ ...state, seconds }));
        if (seconds >= MAX_SECONDS) stop();
      }, 1000);
    } catch (error) {
      if (current.current !== session) return;
      const denied = ['NotAllowedError', 'SecurityError'].includes(error.name);
      finish('', denied ? 'Microphone permission was denied. Allow it in your browser and try again.'
        : error.message === 'unsupported_recording' ? 'Audio recording is not supported in this browser. Try an updated Chrome, Edge or Safari browser.'
          : 'Your microphone is unavailable. Check your selected input device or close other apps using it, then retry.');
    }
  }

  function retry() {
    if (current.current || !retryAudio.current) return;
    const session = { phase: 'finishing', chunks: [] };
    current.current = session;
    transcribe(session, retryAudio.current);
  }

  function selectDevice(deviceId) {
    if (current.current) return;
    selectedDevice.current = deviceId;
    setStatus(state => ({ ...state, deviceId, microphoneLabel: '', soundDetected: false, meterAvailable: false }));
  }

  return { ...status, secure, supported, active: status.phase !== 'idle', start, stop, retry, selectDevice };
}
