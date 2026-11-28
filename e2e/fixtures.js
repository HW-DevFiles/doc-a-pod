import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export { PAPER, pdfFixture } from '../test/helpers.js';

const root = fileURLToPath(new URL('..', import.meta.url));

async function freePort() {
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  return port;
}

// The real server process, in demo mode, on a free port with its own DATA_DIR.
async function startServer(dataDir, env, port) {
  port ??= await freePort();
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, HOST: '127.0.0.1', DATA_DIR: dataDir,
      MODEL_CACHE_DIR: path.join(dataDir, '.cache'), SCRIPT_PROVIDER: 'demo', VOICE_PROVIDER: 'demo', ...env, PORT: String(port) },
  });
  let output = '';
  child.stdout.on('data', chunk => { output += chunk; });
  child.stderr.on('data', chunk => { output += chunk; });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`Server exited early:\n${output}`);
    try { if ((await fetch(`${url}/api/settings`)).ok) return { url, port, child, output: () => output }; }
    catch { /* not listening yet */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  child.kill('SIGKILL');
  throw new Error(`Server did not start:\n${output}`);
}
async function stopServer(child, signal = 'SIGTERM') {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill(signal);
  const timer = setTimeout(() => child.kill('SIGKILL'), 5000);
  await exited; clearTimeout(timer);
}

// A local stand-in for Ollama so tests can hold a job in the queue or return chosen scripts.
const TOPICS = ['question', 'method', 'findings', 'limits'];
export function scriptLines(turns = 8, words = 12) {
  const sentence = Array.from({ length: words - 1 }, (_, i) => `word${i}`).join(' ');
  return Array.from({ length: turns }, (_, i) => ({ host: i % 2 ? 'Maya' : 'Leo', topic: TOPICS[Math.floor(i / (turns / 4)) % 4], text: `${sentence} end.` }));
}
async function startOllama() {
  const state = { mode: 'hang', requests: 0, held: [] };
  const server = http.createServer((req, res) => {
    req.resume();
    req.on('end', () => {
      state.requests++;
      if (state.mode === 'hang') return state.held.push(res);
      if (state.mode === 'error') { res.writeHead(500); return res.end(); }
      const lines = state.mode === 'overCap' ? scriptLines(64, 95) : scriptLines();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ response: JSON.stringify({ lines }), done: true, done_reason: 'stop' }));
    });
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  return {
    url: `http://127.0.0.1:${server.address().port}`, state,
    set mode(mode) { state.mode = mode; },
    release() { for (const res of state.held.splice(0)) { res.writeHead(500); res.end(); } },
    close: async () => { for (const res of state.held.splice(0)) res.destroy(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); },
  };
}

export const test = base.extend({
  ollama: async ({}, use) => {
    const ollama = await startOllama();
    await use(ollama);
    await ollama.close();
  },
  serverEnv: [{}, { option: true }],
  server: async ({ ollama, serverEnv }, use) => {
    const dataDir = await mkdtemp(path.join(os.tmpdir(), 'docapod-e2e-'));
    const env = { OLLAMA_URL: ollama.url, ...serverEnv };
    let current = await startServer(dataDir, env);
    const server = {
      dataDir,
      get url() { return current.url; },
      get port() { return current.port; },
      output: () => current.output(),
      // Restart on the same port so the open page keeps talking to the same origin.
      // SIGKILL simulates a crash or power loss instead of a graceful stop.
      async restart(signal) {
        const { port } = current;
        await stopServer(current.child, signal);
        current = await startServer(dataDir, env, port);
      },
    };
    await use(server);
    await stopServer(current.child);
    await rm(dataDir, { recursive: true, force: true });
  },
  baseURL: async ({ server }, use) => use(server.url),
  // Every test fails on unexpected console errors or uncaught page errors.
  consoleErrors: [async ({ page }, use) => {
    const errors = [], allowed = [];
    // WebKit on macOS logs its own media-control icon failures; they are not app errors.
    page.on('console', message => { if (message.type() === 'error' && !/^Button failed to load, iconName = /.test(message.text())) errors.push(message.text()); });
    page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
    await use({ allow: pattern => allowed.push(pattern) });
    expect(errors.filter(text => !allowed.some(pattern => pattern.test(text))), 'console errors').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const detail = page => page.locator('#episode-detail');

export async function choosePaper(page, name, buffer, mimeType = 'application/octet-stream') {
  await page.locator('#paper').setInputFiles({ name, mimeType, buffer: Buffer.from(buffer) });
  await expect(page.locator('#file-label')).toHaveText(name);
}
export async function createEpisode(page, name, buffer, mimeType) {
  await choosePaper(page, name, buffer, mimeType);
  await page.getByRole('button', { name: 'Create podcast' }).click();
}
export async function expectReady(page) {
  await expect(detail(page).locator('audio')).toBeVisible();
  await expect(page.locator('.episode-row[aria-pressed=true] .badge')).toHaveText('Ready');
}
export async function expectFailed(page, message) {
  await expect(detail(page).locator('p.error[role=status]')).toHaveText(message);
  await expect(page.locator('.episode-row[aria-pressed=true] .badge')).toHaveText('Needs attention');
}
export async function expectNoHorizontalScroll(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 'horizontal scroll').toBeLessThanOrEqual(0);
}
export async function episodes(request) {
  return (await request.get('/api/episodes')).json();
}
// Accessibility checks against WCAG 2.x A/AA rules.
export async function expectAccessible(page, include) {
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
  if (include) builder = builder.include(include);
  const { violations, passes } = await builder.analyze();
  expect(passes.length, 'axe ran its rules').toBeGreaterThan(0);
  expect(violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.map(node => node.target.join(' ')) }))).toEqual([]);
}
