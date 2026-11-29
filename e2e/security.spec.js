import http from 'node:http';
import { once } from 'node:events';
import { test, expect, PAPER, episodes } from './fixtures.js';

function requestWithHost(base, host, pathname = '/api/episodes') {
  return new Promise((resolve, reject) => {
    http.get(`${base}${pathname}`, { headers: { Host: host } }, response => {
      let body = '';
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}

test.describe('host allowlist', () => {
  test.use({ serverEnv: { ALLOWED_HOSTS: 'papers.example' } });
  test('API rejects host names outside the allowlist', async ({ server }) => {
    for (const host of ['attacker.example', `attacker.example:${server.port}`, '127.0.0.1.attacker.example']) {
      expect(await requestWithHost(server.url, host), host).toEqual({ status: 403, body: { error: 'This host name is not allowed. Add it to ALLOWED_HOSTS.' } });
    }
    for (const host of [`localhost:${server.port}`, `127.0.0.1:${server.port}`, 'mac-mini.local', 'mac.tail1234.ts.net', 'papers.example']) {
      expect((await requestWithHost(server.url, host)).status, host).toBe(200);
    }
  });
});

test('API rejects writes without the app header or from another origin', async ({ request, server }) => {
  const multipart = { paper: { name: 'paper.txt', mimeType: 'text/plain', buffer: Buffer.from(PAPER) } };
  const bare = await request.post('/api/episodes', { multipart });
  expect(bare.status()).toBe(403);
  expect(await bare.json()).toEqual({ error: 'Missing app request header.' });
  const crossOrigin = await request.post('/api/episodes', { multipart, headers: { 'X-Docapod': '1', Origin: 'https://attacker.example' } });
  expect(crossOrigin.status()).toBe(403);
  expect(await crossOrigin.json()).toEqual({ error: 'Cross-origin requests are not allowed.' });
  const sameOrigin = await request.post('/api/episodes', { multipart, headers: { 'X-Docapod': '1', Origin: server.url } });
  expect(sameOrigin.status()).toBe(202);
  expect(await episodes(request)).toHaveLength(1);
});

test('pages on another origin cannot create, read, or delete episodes', async ({ page, request, server, consoleErrors }) => {
  // A different port is a different origin, like a malicious site open in another tab.
  const attacker = http.createServer((_req, res) => { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html><title>Other site</title>'); });
  attacker.listen(0, '127.0.0.1'); await once(attacker, 'listening');
  // Blocked requests log on the other site's page, which is the outcome under test.
  consoleErrors.allow(/./);
  const multipart = { paper: { name: 'mine.txt', mimeType: 'text/plain', buffer: Buffer.from(PAPER) } };
  const { id } = await (await request.post('/api/episodes', { multipart, headers: { 'X-Docapod': '1' } })).json();
  try {
    await page.goto(`http://127.0.0.1:${attacker.address().port}/`);
    const outcome = await page.evaluate(async ({ app, paper, id }) => {
      const form = () => { const data = new FormData(); data.append('paper', new Blob([paper]), 'paper.txt'); return data; };
      const results = {};
      // A simple no-cors form post skips the preflight but lacks the app header.
      await fetch(`${app}/api/episodes`, { method: 'POST', mode: 'no-cors', body: form() });
      try { await fetch(`${app}/api/episodes`, { method: 'POST', headers: { 'X-Docapod': '1' }, body: form() }); results.withHeader = 'sent'; }
      catch { results.withHeader = 'blocked'; }
      try { await (await fetch(`${app}/api/episodes`)).json(); results.read = 'readable'; }
      catch { results.read = 'blocked'; }
      try { await fetch(`${app}/api/episodes/${id}`, { method: 'DELETE', headers: { 'X-Docapod': '1' } }); results.remove = 'sent'; }
      catch { results.remove = 'blocked'; }
      return results;
    }, { app: server.url, paper: PAPER, id });
    expect(outcome).toEqual({ withHeader: 'blocked', read: 'blocked', remove: 'blocked' });
    expect((await episodes(request)).map(episode => episode.id)).toEqual([id]);
  } finally {
    attacker.closeAllConnections(); await new Promise(resolve => attacker.close(resolve));
  }
});

test('pages are served with security headers', async ({ request }) => {
  const response = await request.get('/');
  expect(response.headers()).toMatchObject({ 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' });
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(response.headers()['x-powered-by']).toBeUndefined();
  expect((await request.get('/api/nope')).status()).toBe(404);
});
