import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = (await readFile(new URL('../../src/features/description/useLiveDictation.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\n/u, '').replace('export function useLiveDictation', 'function useLiveDictation');
const tick = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
function harness(area = 'area10') {
  let state, slot = 0, mounted = false, cleanup, description = 'Existing typed details.';
  const refs = [], timeouts = new Map(), intervals = new Map(), requests = [], tracks = [], microphoneRequests = [];
  let sequence = 0, recording, mode = 'ok', denied = false, pending, resolveUpload;
  const track = () => { const t = { label: 'Test microphone', stopped: false, onended: null, stop() { this.stopped = true; } }; tracks.push(t); return t; };
  const stream = () => { const t = track(); return { getTracks: () => [t], getAudioTracks: () => [t] }; };
  class Recorder {
    static isTypeSupported(type) { return type === 'audio/webm;codecs=opus'; }
    constructor(value, options) { this.state = 'inactive'; this.mimeType = options.mimeType; recording = this; }
    start() { this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      queueMicrotask(() => {
        this.ondataavailable?.({ data: new Blob(mode === 'empty_audio' ? [] : ['recorded audio bytes'], { type: this.mimeType }) });
        this.onstop?.();
      });
    }
  }
  const context = vm.createContext({
    console, Blob, FormData, AbortController, Float32Array, Error, TypeError, Date, queueMicrotask,
    window: { isSecureContext: true, MediaRecorder: Recorder }, MediaRecorder: Recorder,
    document: { hidden: false, addEventListener() {}, removeEventListener() {} },
    navigator: { mediaDevices: { enumerateDevices: async () => [{kind:'audioinput',deviceId:'mic-a',label:'Built-in microphone'},{kind:'audioinput',deviceId:'mic-b',label:'USB microphone'},{kind:'audiooutput',deviceId:'speaker',label:'Speaker'}], getUserMedia: async constraints => {
      microphoneRequests.push(constraints);
      if (denied) { const e = new Error('denied'); e.name = 'NotAllowedError'; throw e; }
      if (mode === 'pending_permission') return new Promise(resolve => { pending = () => resolve(stream()); });
      return stream();
    } } },
    useRef: initial => refs[slot++] ||= { current: initial },
    useState: initial => { state ||= initial; return [state, update => { state = typeof update === 'function' ? update(state) : update; }]; },
    useCallback: fn => fn,
    useEffect: fn => { if (!mounted) { mounted = true; cleanup = fn(); } },
    setTimeout: (fn, ms) => { const id = ++sequence; timeouts.set(id, { fn, ms }); return id; },
    clearTimeout: id => timeouts.delete(id),
    setInterval: fn => { const id = ++sequence; intervals.set(id, fn); return id; },
    clearInterval: id => intervals.delete(id),
    fetch: async (url, options) => {
      if (url === '/api/voice/session') return { ok: true, json: async () => ({ enabled: true, configured: true }) };
      assert.equal(url, '/api/intake/transcribe');
      const file = options.body.get('file');
      assert.equal(file.type, 'audio/webm', 'Codec parameters normalized for server allowlist');
      assert.ok(file.size > 0);
      assert.equal(options.credentials, 'same-origin');
      requests.push({ file, signal: options.signal });
      if (mode === 'pending_upload') return new Promise(resolve => { resolveUpload = () => resolve({ ok: true, json: async () => ({ text: 'Late result.' }) }); });
      return { ok: mode !== 'fail', status: mode === 'fail' ? 502 : 200,
        json: async () => mode === 'fail' ? { error: 'Provider unavailable.' } : { text: mode === 'empty_text' ? '' : 'We prepare weekly reports.' } };
    },
  });
  vm.runInContext(source + '\nglobalThis.hook = useLiveDictation;', context);
  function render() { slot = 0; return context.hook({ description, area, onChange: text => { description = text; } }); }
  render();
  return {
    render, requests, tracks, microphoneRequests, timeouts, intervals,
    text: () => description,
    setMode: value => { mode = value; }, deny: () => { denied = true; },
    grant: () => pending(), unmount: () => cleanup(), completeUpload: () => resolveUpload(),
    timer(ms) { const item = [...timeouts.values()].find(t => t.ms === ms); assert.ok(item); item.fn(); },
  };
}
async function ready() { const h = harness(); await tick(); assert.equal(h.render().ready, true); return h; }
{
  const h = await ready();
  await h.render().start();
  assert.equal(h.render().phase, 'listening');
  assert.equal(h.requests.length, 0, 'Audio sent only after Stop');
  h.render().stop(); await tick();
  assert.equal(h.requests.length, 1);
  assert.equal(h.text(), 'Existing typed details.\n\nWe prepare weekly reports.');
  assert.equal(h.render().phase, 'idle');
  assert.equal(h.render().canRetry, false);
  assert.ok(h.tracks.every(t => t.stopped));
  assert.equal(h.intervals.size, 0);
}
{
  const h = await ready(); h.setMode('fail');
  await h.render().start(); h.render().stop(); await tick();
  assert.equal(h.text(), 'Existing typed details.');
  assert.equal(h.render().canRetry, true);
  h.setMode('ok'); h.render().retry(); await tick();
  assert.equal(h.requests.length, 2);
  assert.equal(h.tracks.length, 1, 'Retry reuses captured audio without another microphone request');
  assert.equal(h.text(), 'Existing typed details.\n\nWe prepare weekly reports.');
}
for (const mode of ['empty_audio', 'empty_text']) {
  const h = await ready(); h.setMode(mode);
  await h.render().start(); h.render().stop(); await tick();
  assert.equal(h.text(), 'Existing typed details.');
  assert.match(h.render().error, /No (audio|speech)/u);
  assert.equal(h.render().phase, 'idle');
}
{
  const h = await ready(); h.deny(); await h.render().start();
  assert.match(h.render().error, /permission was denied/u);
  assert.equal(h.requests.length, 0);
}
{
  const h = await ready(); h.setMode('pending_permission');
  const start = h.render().start(); await tick(); h.render().stop(); h.grant(); await start;
  assert.equal(h.render().phase, 'idle'); assert.ok(h.tracks.every(t => t.stopped));
  assert.equal(h.requests.length, 0);
}
for (const cancel of [true, false]) {
  const h = await ready(); h.setMode('pending_upload');
  await h.render().start(); h.render().stop(); await tick();
  assert.equal(h.render().phase, 'finishing');
  if (cancel) h.render().stop(); else h.timer(60000);
  assert.equal(h.requests[0].signal.aborted, true);
  h.completeUpload(); await tick();
  assert.equal(h.text(), 'Existing typed details.', 'Late response cannot write after cancellation/timeout');
  assert.equal(h.render().canRetry, !cancel);
}
{
  const h = await ready(); await h.render().start(); h.unmount(); await tick();
  assert.ok(h.tracks.every(t => t.stopped)); assert.equal(h.requests.length, 0);
}
console.log('Recorded dictation: capture, MIME, Stop, append, retry, empty input, permission denial, cancellation, timeout and cleanup passed.');

// Setup shares this hook. Device choice must affect the actual recording request.
{
 const h=harness('setup');await tick();
 await h.render().start();await tick();
 assert.equal(h.render().devices.length,2,'Only input microphones are offered');
 assert.equal(h.render().microphoneLabel,'Test microphone');
 h.render().selectDevice('mic-b');assert.equal(h.render().deviceId,'','Cannot change input during recording');
 h.render().stop();await tick();
 h.render().selectDevice('mic-b');assert.equal(h.render().deviceId,'mic-b');
 await h.render().start();
 assert.equal(h.microphoneRequests.at(-1).audio.deviceId.exact,'mic-b','Selected microphone reaches getUserMedia');
 h.unmount();assert.ok(h.tracks.every(track=>track.stopped),'Leaving Setup releases microphones');
}
console.log('PASS: Setup-context device enumeration, active-input lock, selected microphone capture and cleanup.');
