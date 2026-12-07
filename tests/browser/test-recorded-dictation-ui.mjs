import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
const root = path.resolve('dist/client');
let mode = 'ok', uploads = 0;
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');
    if (pathname === '/api/voice/session') return res.end(JSON.stringify({ enabled: true, configured: true }));
    if (pathname === '/api/access/status') return res.end(JSON.stringify({ enabled: false, configured: true, authenticated: true }));
    if (pathname === '/api/intake/transcribe') {
      const chunks = []; for await (const chunk of req) chunks.push(chunk);
      const form = await new Request('http://localhost' + pathname, { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }).formData();
      const file = form.get('file'); assert.equal(file.type, 'audio/webm'); assert.ok(file.size > 100);
      uploads++;
      res.statusCode = mode === 'fail' ? 502 : 200;
      return res.end(JSON.stringify(mode === 'fail' ? { error: 'Synthetic provider failure.' } : { text: 'We prepare weekly reports.' }));
    }
    return res.end(JSON.stringify({ configured: false }));
  }
  const file = path.resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try { res.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(file)] || 'application/octet-stream'); res.end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
let browser;
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.addInitScript(() => {
      navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'audioinput', deviceId: 'test-mic-1', label: 'Test microphone one' }, { kind: 'audioinput', deviceId: 'test-mic-2', label: 'Test microphone two' }];
      const actualNow = Date.now.bind(Date); window.voiceClockOffset = 0; Date.now = () => actualNow() + window.voiceClockOffset;
      navigator.mediaDevices.getUserMedia = async constraints => {
        window.lastVoiceConstraints = constraints;
        const context = new AudioContext(); await context.resume();
        const oscillator = context.createOscillator(); const destination = context.createMediaStreamDestination();
        oscillator.connect(destination); oscillator.start();
        window.recordingFixture = { stream: destination.stream, context, oscillator };
        return destination.stream;
      };
    });
    await page.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Finance & billing', exact: true }).click();
    await page.getByRole('button', { name: /^Describe the work/ }).click();
    await page.locator('#description').fill('Existing typed details.');
    await page.getByRole('button', { name: 'Dictate', exact: true }).click();
    await page.getByRole('button', { name: 'Stop dictation', exact: true }).waitFor();
    await page.getByRole('status').filter({ hasText: 'Microphone input detected' }).waitFor();
    await page.evaluate(() => { window.recordingFixture.oscillator.disconnect(); window.voiceClockOffset += 12000; });
    await page.waitForTimeout(1200);
    assert.equal(await page.getByText(/No input level detected/).count(), 0, 'Pausing after input must not trigger a false microphone warning');
    await page.getByRole('button', { name: 'Stop dictation', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('#description').value.includes('We prepare weekly reports.'));
    assert.equal(await page.locator('#description').inputValue(), 'Existing typed details.\n\nWe prepare weekly reports.');
    assert.equal(await page.evaluate(() => window.recordingFixture.stream.getTracks().every(t => t.readyState === 'ended')), true);
    assert.equal(await page.getByRole('button', { name: /Keep.*text/i }).count(), 0);
    await page.getByLabel('Microphone', { exact: true }).selectOption('test-mic-2');
    mode = 'fail';
    await page.getByRole('button', { name: 'Dictate', exact: true }).click();
    await page.getByRole('button', { name: 'Stop dictation', exact: true }).waitFor();
    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Stop dictation', exact: true }).click();
    await page.getByRole('button', { name: 'Retry transcription', exact: true }).waitFor();
    assert.equal(await page.evaluate(() => window.lastVoiceConstraints.audio.deviceId.exact), 'test-mic-2');
    mode = 'ok';
    await page.getByRole('button', { name: 'Retry transcription', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('#description').value.match(/We prepare weekly reports\./g)?.length === 2);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.close();
  }
  assert.equal(uploads, 6);
  console.log('Browser: real MediaRecorder with synthetic audio, desktop/mobile text append, microphone selection, input detection, pause handling, release and retry passed. Provider mocked.');
} finally {
  await browser?.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
