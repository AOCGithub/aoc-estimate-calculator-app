# Dictation input

Updated: 7 December 2026
Status: dictation confirmed by Steve on the production estimator after selecting the correct microphone; subsequent Step 2 presentation changes require release verification.

## Current behavior

The calculator records audio in the browser, then transcribes it after **Stop dictation**. It does not promise live captions. Start Dictation and microphone selection appear immediately above the shared typed/dictated text box on Step 2. The previous WebRTC implementation is retained in git history and its server session endpoint remains available, but the description field no longer depends on a realtime media connection.

- Existing typed text is preserved; recognized speech is appended as editable text.
- Microphone input detection is shown when local Web Audio metering is available. Once input is detected, quiet pauses do not reset that result or raise a false warning. A running timer alone does not prove speech is audible.
- The actual captured track label is shown. After granting permission, available input devices can be selected for the next recording; device selection is held only in the current page and cannot change mid-recording. The app does not force noise-suppression or echo-cancellation settings.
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

`CHROME_PATH=/path/to/chromium node tests/browser/test-recorded-dictation-ui.mjs` passed on desktop and mobile viewport sizes using real browser MediaRecorder and generated audio, with a mocked transcription provider. It covers input detection, quiet pauses, explicit microphone selection, text append, microphone release and retry.

These checks do not establish that a physical microphone or the production OpenAI account works. Acceptance requires a short real recording on the live estimator: speak, Stop, verify text appears, edit it, then dictate again and verify the earlier text is preserved. Also test a representative mobile browser. Never report operational solely from simulated tests.

## Setup calculator

The Setup description step uses the same `useLiveDictation` hook and `VoiceInput`
controls as automation intake. Its transcript appends to the current Setup
description and remains available to prefill. Device names/selection appear after
microphone permission and enumeration. It no longer uses SpeechRecognition.
Leaving the description step unmounts recording and discards temporary audio;
Continue/Back are disabled during recording or transcription.
