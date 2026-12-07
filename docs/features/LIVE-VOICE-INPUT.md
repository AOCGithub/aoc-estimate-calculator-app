# Dictation input

Updated: 7 December 2026
Status: replacement built; real production microphone acceptance pending.

## Current behavior

The calculator records audio in the browser, then transcribes it after **Stop dictation**. It does not promise live captions. The previous WebRTC implementation is retained in git history and its server session endpoint remains available, but the description field no longer depends on a realtime media connection.

- Existing typed text is preserved; recognized speech is appended as editable text.
- Microphone sound detection is shown when local Web Audio metering is available. A running timer alone does not prove speech is audible.
- Recording is limited to two minutes and 4 MB. Browser codec parameters are normalized for the existing server audio allowlist.
- Stop ends recording and releases the microphone, then waits for transcription for up to 60 seconds.
- Failed transcription keeps the recording temporarily in this tab's memory, allowing **Retry transcription** without recording again.
- Cancellation, navigating away from the description step, or closing the page discards temporary audio. Late responses cannot overwrite text.
- Audio is sent through `/api/intake/transcribe` to OpenAI. The application does not persist recordings. Provider data handling is governed separately by the OpenAI account's settings and terms.
- Optional spelling correction remains separate. Dictation does not invent missing business facts, prices or scope answers.

## Configuration and controls

Production still requires server-only `OPENAI_API_KEY`, `AOC_VOICE_ENABLED=true`, HTTPS and browser microphone permission. The authenticated `/api/voice/session` GET checks readiness. The existing transcription route retains its access/session check, same-origin check, MIME and size limits, server-only key, sanitized errors and provider timeout. No Make, pricing, checkout or billing automation is involved.

## Verification

`node tests/unit/test-recorded-dictation.mjs` exercises the hook with synthetic browser devices: Stop/upload, MIME handling, text preservation, retry, empty audio/text, denied permissions, cancellation, timeout and cleanup.

`node tests/unit/test-recorded-transcription.mjs` exercises the actual server handler with a mocked provider, including access/origin rejection and secret isolation.

These checks do not establish that a physical microphone or the production OpenAI account works. Acceptance requires a short real recording on the live estimator: speak, Stop, verify text appears, edit it, then dictate again and verify the earlier text is preserved. Also test a representative mobile browser. Never report operational solely from simulated tests.
