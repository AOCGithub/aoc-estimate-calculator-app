import assert from 'node:assert/strict';
import { handleIntakeTranscription } from '../../server/api-handlers.mjs';
const originalFetch = globalThis.fetch;
const environment = { OPENAI_API_KEY: 'synthetic-not-a-real-key' };
let calls = 0, providerStatus = 200;
const request = (type = 'audio/webm', origin = 'https://voice.test') => {
  const form = new FormData(); form.append('file', new Blob(['audio'], { type }), 'description.webm');
  return new Request('https://voice.test/api/intake/transcribe', { method: 'POST', headers: { origin }, body: form });
};
try {
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.openai.com/v1/audio/transcriptions');
    assert.equal(options.headers.Authorization, 'Bearer ' + environment.OPENAI_API_KEY);
    assert.equal(options.body.get('file').type, 'audio/webm');
    assert.ok(options.body.get('file').size > 0);
    return Response.json(providerStatus === 200 ? { text: 'We prepare weekly reports.' } : { error: 'private provider detail' }, { status: providerStatus });
  };
  const success = await handleIntakeTranscription(request(), environment);
  assert.equal(success.status, 200);
  assert.deepEqual(await success.json(), { text: 'We prepare weekly reports.' });
  assert.equal((await handleIntakeTranscription(request(), {})).status, 503);
  assert.equal((await handleIntakeTranscription(request('audio/webm', 'https://other.test'), environment)).status, 403);
  assert.equal((await handleIntakeTranscription(request('text/plain'), environment)).status, 415);
  assert.equal((await handleIntakeTranscription(request(), { ...environment, AOC_ACCESS_GATE_ENABLED: 'true',
    AOC_APPROVED_EMAILS: '["voice@example.test"]', AOC_ACCESS_SESSION_SECRET: 'synthetic-secret-with-at-least-32-characters' })).status, 401);
  assert.equal(calls, 1, 'Access/origin/format/key errors do not call provider');
  providerStatus = 429;
  const failure = await handleIntakeTranscription(request(), environment);
  assert.equal(failure.status, 429);
  assert.equal(JSON.stringify(await failure.json()).includes('private provider detail'), false);
  console.log('Recorded transcription: provider forwarding, key isolation, access gate, same origin, MIME rejection and sanitized errors passed.');
} finally { globalThis.fetch = originalFetch; }
