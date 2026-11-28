#!/usr/bin/env node
// Drive an isolated Doc-a-Pod instance (own port, own DATA_DIR, own headless Chromium) for verification.
// Each command is a separate process: the server and browser stay up between commands; Playwright reconnects over CDP.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const HELP = `verify-doc-a-pod: drive an isolated Doc-a-Pod instance with Playwright over CDP.

Usage: node .agents/skills/verify-doc-a-pod/verify.mjs <command> [args] [flags]

Lifecycle
  launch [--script demo|ollama] [--voice demo|kokoro] [--fresh]   start server + browser, open the app
  restart [--script ..] [--voice ..]       restart the server (library kept) and reload the page
  stop-server                              stop only the server (browser stays; tests the offline banner)
  doctor                                   health + freshness check; exit 1 on any FAIL
  info                                     ports, pids, paths
  fixtures                                 write sample papers to <state>/fixtures and print their paths
  cleanup [--keep-state]                   stop server and browser, delete the state dir
Inspection
  snapshot [--selector s]                  accessibility (ARIA) snapshot of the page or one element
  screenshot [path] [--full] [--selector s]   PNG; default path is under <state>/shots
  text <selector>                          innerText of the first match
  eval <js-expression>                     evaluate in the page, print JSON (read state after a user path)
  api <path>                               GET an API path from the server, print JSON
  data                                     list files in this instance's DATA_DIR
  console [--ms 3000] [--reload]           stream console messages and page errors for a window
  network [--ms 3000] [--reload]           stream requests/responses for a window
Navigation & interaction (selectors are Playwright selectors: css, text=, role=button[name="..."])
  goto [path] | reload | viewport <w> <h>  (viewport persists for later commands; "viewport reset" clears it)
  click <selector> [--accept-dialog|--dismiss-dialog] [--download <path>]
  fill <selector> <text> | select <selector> <value> | press <key>
  upload <selector> <file>                 set a file input (the native picker itself is not driven)
  wait <selector> [--text t] [--hidden] [--timeout ms]

Flags
  --state-dir <dir>   state root (default: $TMPDIR/verify-doc-a-pod/<checkout-hash>)
  --port <n>          app port (default: derived from checkout path, 3200-3799)
  --cdp-port <n>      browser debugging port (default: derived, 9400-9899)
  --attach <url>      inspect an already-running instance (doctor/info/snapshot/screenshot/text/eval/api only)
  --force             allow --attach from an isolated checkout

Examples
  node .agents/skills/verify-doc-a-pod/verify.mjs launch --fresh
  node .agents/skills/verify-doc-a-pod/verify.mjs doctor
  node .agents/skills/verify-doc-a-pod/verify.mjs upload '#paper' "$(node .agents/skills/verify-doc-a-pod/verify.mjs fixtures | grep paper.pdf)"
  node .agents/skills/verify-doc-a-pod/verify.mjs click 'role=button[name="Create podcast"]'
  node .agents/skills/verify-doc-a-pod/verify.mjs wait '#episode-detail audio' --timeout 30000
  node .agents/skills/verify-doc-a-pod/verify.mjs screenshot /tmp/docapod-ready.png --full
`;

const BOOL = new Set(['full', 'fresh', 'accept-dialog', 'dismiss-dialog', 'hidden', 'reload', 'keep-state', 'force', 'help']);
function parse(argv) {
  const flags = {}, args = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { args.push(a); continue; }
    const key = a.slice(2);
    if (BOOL.has(key)) flags[key] = true; else flags[key] = argv[++i];
  }
  return { cmd: args.shift(), args, flags };
}
const { cmd, args, flags } = parse(process.argv.slice(2));

const isCheckout = statSync(path.join(ROOT, '.git')).isFile();
const hash = createHash('sha1').update(ROOT).digest('hex');
const n = parseInt(hash.slice(0, 8), 16);
const STATE = path.resolve(flags['state-dir'] || path.join(os.tmpdir(), 'verify-doc-a-pod', hash.slice(0, 10)));
const STATE_FILE = path.join(STATE, 'state.json');
const DATA = path.join(STATE, 'data');
const readState = () => { try { return JSON.parse(readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } };
const writeState = s => { mkdirSync(STATE, { recursive: true }); writeFileSync(STATE_FILE, JSON.stringify(s, null, 2)); };
let state = readState();
const appPort = Number(flags.port || state.appPort || 3200 + n % 600);
const cdpPort = Number(flags['cdp-port'] || state.cdpPort || 9400 + n % 500);
const attach = flags.attach?.replace(/\/$/, '');
const appUrl = attach || `http://localhost:${appPort}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
const alive = pid => { if (!pid) return false; try { process.kill(pid, 0); return true; } catch { return false; } };
const listener = port => { try { return Number(execFileSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8' }).trim().split('\n')[0]) || null; } catch { return null; } };
const cwdOf = pid => { try { return execFileSync('lsof', ['-a', '-p', String(pid), '-d', 'cwd', '-Fn'], { encoding: 'utf8' }).split('\n').find(l => l.startsWith('n'))?.slice(1); } catch { return null; } };
const newest = dir => readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
  .reduce((m, e) => Math.max(m, statSync(path.join(e.parentPath, e.name)).mtimeMs), 0);
const sha = buf => createHash('sha256').update(buf).digest('hex');
async function get(url, timeout = 3000) { return fetch(url, { signal: AbortSignal.timeout(timeout) }); }
async function until(fn, ms, label) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if (await fn()) return; } catch {} await sleep(250); }
  die(`Timed out waiting for ${label}.`);
}

process.on('uncaughtException', e => die(`error: ${String(e.message).split('\n').slice(0, 6).join('\n')}`));
if (!cmd || flags.help || cmd === 'help') { console.log(HELP); process.exit(0); }
const READ_ONLY = new Set(['doctor', 'info', 'snapshot', 'screenshot', 'text', 'eval', 'api']);
if (attach && !READ_ONLY.has(cmd)) die(`--attach is inspection-only; "${cmd}" could change someone else's library. Use launch for an isolated instance.`);
if (attach && isCheckout && !flags.force) die('Refusing --attach from an isolated checkout: that instance is not serving this tree. Pass --force if you mean it.');

async function playwright() {
  // Reuse the repo's e2e dependency (@playwright/test) rather than adding another Playwright package.
  try { return (await import('@playwright/test')).chromium; }
  catch { die('@playwright/test is not installed. Run `npm ci` in the repo root.'); }
}

async function startServer(script, voice) {
  const owner = listener(appPort);
  if (owner && owner !== state.serverPid) die(`Port ${appPort} is held by pid ${owner}, not this instance. Pass --port <n>.`);
  if (owner) await stopServer();
  mkdirSync(DATA, { recursive: true });
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('ELEVENLABS_')));
  // Never read the developer's .env: it may hold a paid ElevenLabs key or point at their real library.
  Object.assign(env, { HOST: '127.0.0.1', PORT: String(appPort), DATA_DIR: DATA, SCRIPT_PROVIDER: script, VOICE_PROVIDER: voice });
  const log = openSync(path.join(STATE, 'server.log'), 'a');
  const child = spawn(process.execPath, ['src/server.js'], { cwd: ROOT, env, detached: true, stdio: ['ignore', log, log] });
  child.unref();
  state = { ...state, appPort, cdpPort, serverPid: child.pid, serverStartedAt: Date.now(), script, voice };
  writeState(state);
  await until(async () => (await get(`${appUrl}/api/settings`)).ok, 20000, `the server on ${appUrl} (see ${STATE}/server.log)`);
}
async function stopServer() {
  if (!alive(state.serverPid)) return;
  process.kill(state.serverPid, 'SIGTERM');
  for (let i = 0; i < 40 && alive(state.serverPid); i++) await sleep(125);
  if (alive(state.serverPid)) process.kill(state.serverPid, 'SIGKILL');
}
async function startBrowser() {
  if (alive(state.browserPid) && listener(cdpPort) === state.browserPid) return;
  const owner = listener(cdpPort);
  if (owner) die(`CDP port ${cdpPort} is held by pid ${owner}, not this instance. Pass --cdp-port <n>.`);
  const exe = (await playwright()).executablePath();
  if (!existsSync(exe)) die(`Playwright Chromium is missing at ${exe}. Run: npx playwright install chromium`);
  const log = openSync(path.join(STATE, 'browser.log'), 'a');
  const child = spawn(exe, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${path.join(STATE, 'browser-profile')}`,
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--mute-audio', '--window-size=1280,900', 'about:blank'],
  { detached: true, stdio: ['ignore', log, log] });
  child.unref();
  state = { ...state, appPort, cdpPort, browserPid: child.pid };
  writeState(state);
  await until(async () => (await get(`http://127.0.0.1:${cdpPort}/json/version`)).ok, 20000, `Chromium on CDP port ${cdpPort}`);
}

// Connect, find (or open) the app tab, apply the stored viewport. Returns { browser, page }.
async function connect({ open = true } = {}) {
  if (!attach && !alive(state.browserPid)) die('No browser for this instance. Run `launch` first.');
  if (attach && !alive(state.browserPid)) { mkdirSync(STATE, { recursive: true }); await startBrowser(); }
  const browser = await (await playwright()).connectOverCDP(`http://127.0.0.1:${cdpPort}`);
  const context = browser.contexts()[0];
  let page = context.pages().find(p => p.url().startsWith(appUrl));
  if (!page && open) { page = context.pages().find(p => p.url() === 'about:blank') || await context.newPage(); await page.goto(appUrl); await appReady(page); }
  if (page && state.viewport) await page.setViewportSize(state.viewport);
  return { browser, page };
}
// The app is ready once init() has loaded /api/settings and rewritten the provider note (or shown its error).
async function appReady(page) {
  await page.waitForFunction(() => {
    const note = document.querySelector('#provider-note')?.textContent || '';
    return !note.startsWith('Your paper and audio stay') || !document.querySelector('#form-error')?.hidden;
  }, null, { timeout: 15000 });
}
async function done(browser, out) { if (out !== undefined) console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 2)); await browser.close(); }
function outPath(p, ext) {
  const file = path.resolve(p || path.join(STATE, 'shots', `${new Date().toISOString().replace(/[:.]/g, '-')}.${ext}`));
  if (file.startsWith(ROOT + path.sep)) die(`Refusing to write evidence inside the repo (${file}). Use a path outside ${ROOT}.`);
  mkdirSync(path.dirname(file), { recursive: true });
  return file;
}

async function doctor() {
  const rows = []; let fail = false;
  const row = (level, msg) => { rows.push(`${level.padEnd(5)} ${msg}`); if (level === 'FAIL') fail = true; };
  row('INFO', `${isCheckout ? 'isolated checkout' : 'main checkout'} ${ROOT}`);
  row('INFO', `state ${STATE}`);
  try { row('OK', `@playwright/test ${JSON.parse(readFileSync(path.join(ROOT, 'node_modules/@playwright/test/package.json'), 'utf8')).version}`); }
  catch { row('FAIL', 'node_modules/@playwright/test missing; run npm ci'); }
  if (!attach) {
    if (!alive(state.serverPid)) row('FAIL', 'server not running; run launch');
    else {
      const owner = listener(appPort);
      row(owner === state.serverPid ? 'OK' : 'FAIL', `port ${appPort} owner pid ${owner} (expected ${state.serverPid})`);
      const cwd = cwdOf(state.serverPid);
      row(cwd === ROOT ? 'OK' : 'FAIL', `server cwd ${cwd}${cwd === ROOT ? '' : ' (WRONG INSTANCE)'}`);
      const src = newest(path.join(ROOT, 'src'));
      row(src <= state.serverStartedAt ? 'OK' : 'FAIL', src <= state.serverStartedAt ? `server started after last src/ edit` : 'STALE BUILD: src/ changed after the server started; run restart');
      row('INFO', `providers script=${state.script} voice=${state.voice}; DATA_DIR ${DATA}`);
    }
  }
  try {
    const settings = await (await get(`${appUrl}/api/settings`)).json();
    row('OK', `GET /api/settings -> script=${settings.scriptProvider} voice=${settings.voiceProvider} model=${settings.model}`);
    row(settings.elevenlabsAvailable ? 'WARN' : 'OK', `ElevenLabs ${settings.elevenlabsAvailable ? 'AVAILABLE: paid path is live, do not select it' : 'unavailable (paid path off)'}`);
    for (const f of ['app.js', 'index.html', 'style.css', 'sw.js']) {
      const served = sha(Buffer.from(await (await get(`${appUrl}/${f === 'index.html' ? '' : f}`)).arrayBuffer()));
      const same = served === sha(readFileSync(path.join(ROOT, 'public', f)));
      row(same ? 'OK' : 'FAIL', `${f} served ${same ? 'matches' : 'DIFFERS FROM'} this checkout${same ? '' : ' (WRONG INSTANCE)'}`);
    }
    const episodes = await (await get(`${appUrl}/api/episodes`)).json();
    row('INFO', `${episodes.length} episode(s): ${episodes.map(e => e.status).join(', ') || 'none'}`);
  } catch (error) { row('FAIL', `app unreachable at ${appUrl}: ${error.message}`); }
  if (!alive(state.browserPid)) row(attach ? 'INFO' : 'FAIL', 'browser not running');
  else {
    row(listener(cdpPort) === state.browserPid ? 'OK' : 'FAIL', `CDP port ${cdpPort} owned by browser pid ${state.browserPid}`);
    const { browser, page } = await connect({ open: false });
    if (!page) row('FAIL', `no tab on ${appUrl}; run goto`);
    else {
      const { origin, sw, offline } = await page.evaluate(async () => ({ origin: performance.timeOrigin, sw: !!(await navigator.serviceWorker?.getRegistration()), offline: !document.querySelector('#connection-error').hidden }));
      const pub = newest(path.join(ROOT, 'public'));
      row(origin >= pub ? 'OK' : 'FAIL', origin >= pub ? `page loaded after last public/ edit (${page.url()})` : 'STALE PAGE: public/ changed after this page loaded; run reload');
      row(offline ? 'WARN' : 'OK', offline ? 'page shows the "Cannot reach the Mac" banner' : 'page connected');
      row('INFO', `service worker ${sw ? 'registered' : 'not registered'}; viewport ${await page.evaluate(() => `${innerWidth}x${innerHeight}`)}`);
    }
    await browser.close();
  }
  console.log(rows.join('\n'));
  console.log(fail ? 'doctor: FAIL' : 'doctor: OK');
  process.exit(fail ? 1 : 0);
}

function fixtures() {
  const dir = path.join(STATE, 'fixtures'); mkdirSync(dir, { recursive: true });
  const paper = 'Walking and attention. The study investigated whether a short walk improves attention in adults. ' +
    'The researchers randomly assigned 40 participants to a ten-minute walk or a seated rest and measured attention before and after. ' +
    'The results showed a small increase in attention scores after walking compared with rest. ' +
    'The sample was small and drawn from one university, so the findings may not generalize; future work should test longer walks.';
  const files = { 'paper.md': `# Walking and attention\n\n${paper}\n`, 'too-short.txt': 'Too short to read.', 'notes.docx': 'not a supported format',
    'too-big.txt': 'x'.repeat(21 * 1024 * 1024) };
  for (const [name, body] of Object.entries(files)) writeFileSync(path.join(dir, name), body);
  return import(path.join(ROOT, 'test/helpers.js')).then(({ pdfFixture }) => {
    writeFileSync(path.join(dir, 'paper.pdf'), pdfFixture(1, paper));
    console.log(['paper.pdf', ...Object.keys(files)].map(f => path.join(dir, f)).join('\n'));
  });
}

async function listen(kind) {
  const { browser, page } = await connect();
  const ms = Number(flags.ms || 3000);
  if (kind === 'console') {
    page.on('console', m => console.log(`[${m.type()}] ${m.text()}`));
    page.on('pageerror', e => console.log(`[pageerror] ${e.message}`));
  } else {
    page.on('request', r => console.log(`-> ${r.method()} ${r.url()}`));
    page.on('response', r => console.log(`<- ${r.status()} ${r.request().method()} ${r.url()}`));
    page.on('requestfailed', r => console.log(`xx ${r.method()} ${r.url()} ${r.failure()?.errorText}`));
  }
  if (flags.reload) await page.reload();
  await sleep(ms);
  await done(browser);
}

switch (cmd) {
  case 'launch': case 'restart': {
    const script = flags.script || (cmd === 'restart' && state.script) || 'demo';
    const voice = flags.voice || (cmd === 'restart' && state.voice) || 'demo';
    if (!['demo', 'ollama'].includes(script) || !['demo', 'kokoro'].includes(voice)) die('Use --script demo|ollama and --voice demo|kokoro. ElevenLabs (paid) is not launched by this driver.');
    if (flags.fresh) { await stopServer(); rmSync(DATA, { recursive: true, force: true }); }
    mkdirSync(STATE, { recursive: true });
    await startServer(script, voice);
    await startBrowser();
    const { browser, page } = await connect();
    if (page.url().startsWith(appUrl)) { await page.reload(); await appReady(page); }
    await done(browser, `${cmd === 'launch' ? 'launched' : 'restarted'} ${appUrl} (script=${script}, voice=${voice}) state=${STATE}`);
    break;
  }
  case 'stop-server': await stopServer(); console.log('server stopped; launch or restart brings it back with the same library'); break;
  case 'doctor': await doctor(); break;
  case 'info': console.log(JSON.stringify({ root: ROOT, checkout: isCheckout ? 'isolated' : 'main', appUrl, cdpPort, state: STATE, dataDir: DATA, ...state,
    serverAlive: alive(state.serverPid), browserAlive: alive(state.browserPid) }, null, 2)); break;
  case 'fixtures': await fixtures(); break;
  case 'cleanup': {
    await stopServer();
    if (alive(state.browserPid)) process.kill(state.browserPid, 'SIGTERM');
    for (let i = 0; i < 40 && alive(state.browserPid); i++) await sleep(125);
    if (alive(state.browserPid)) process.kill(state.browserPid, 'SIGKILL');
    if (!flags['keep-state']) rmSync(STATE, { recursive: true, force: true });
    console.log(`stopped server and browser${flags['keep-state'] ? '' : `; removed ${STATE}`}`);
    break;
  }
  case 'api': { const res = await get(`${appUrl}${args[0] || '/api/episodes'}`); console.log(res.status, JSON.stringify(await res.json().catch(() => null), null, 2)); break; }
  case 'data': {
    if (!existsSync(DATA)) die(`No data dir at ${DATA}`);
    for (const e of readdirSync(DATA, { recursive: true, withFileTypes: true }).filter(e => e.isFile())) {
      const file = path.join(e.parentPath, e.name);
      console.log(`${String(statSync(file).size).padStart(9)}  ${path.relative(DATA, file)}`);
    }
    break;
  }
  case 'console': case 'network': await listen(cmd); break;
  case 'viewport': {
    state = { ...state, viewport: args[0] === 'reset' ? undefined : { width: Number(args[0]), height: Number(args[1]) } }; writeState(state);
    const { browser, page } = await connect();
    if (!state.viewport) await page.reload(); // reconnecting without an override restores the window size
    await done(browser, `viewport ${JSON.stringify(await page.evaluate(() => ({ width: innerWidth, height: innerHeight })))}`);
    break;
  }
  default: {
    const { browser, page } = await connect();
    const timeout = Number(flags.timeout || 10000);
    const target = args[0];
    switch (cmd) {
      case 'goto': await page.goto(`${appUrl}${args[0] || '/'}`); await appReady(page); await done(browser, page.url()); break;
      case 'reload': await page.reload(); await appReady(page); await done(browser, `reloaded ${page.url()}`); break;
      case 'snapshot': await done(browser, await page.locator(flags.selector || 'body').first().ariaSnapshot({ timeout })); break;
      case 'screenshot': {
        const file = outPath(args[0], 'png');
        if (flags.selector) await page.locator(flags.selector).first().screenshot({ path: file, timeout });
        else await page.screenshot({ path: file, fullPage: !!flags.full });
        await done(browser, file); break;
      }
      case 'text': await done(browser, await page.locator(target).first().innerText({ timeout })); break;
      case 'eval': await done(browser, await page.evaluate(`(async () => (${args.join(' ')}))()`)); break;
      case 'click': {
        if (flags['accept-dialog'] || flags['dismiss-dialog']) page.once('dialog', d => { console.log(`dialog: ${d.message()}`); return flags['accept-dialog'] ? d.accept() : d.dismiss(); });
        const download = flags.download && page.waitForEvent('download', { timeout });
        await page.locator(target).first().click({ timeout });
        if (download) { const file = outPath(flags.download, 'bin'); await (await download).saveAs(file); console.log(`downloaded ${(await download).suggestedFilename()} -> ${file}`); }
        await sleep(300); // let the click's fetch/render settle before disconnecting
        await done(browser, `clicked ${target}`); break;
      }
      case 'fill': await page.locator(target).first().fill(args[1], { timeout }); await done(browser, `filled ${target}`); break;
      case 'select': await page.locator(target).first().selectOption(args[1], { timeout }); await done(browser, `selected ${args[1]} in ${target}`); break;
      case 'press': await page.keyboard.press(target); await done(browser, `pressed ${target}`); break;
      case 'upload': await page.locator(target).first().setInputFiles(path.resolve(args[1]), { timeout }); await done(browser, `set ${target} to ${args[1]}`); break;
      case 'wait': {
        const loc = flags.text ? page.locator(target).filter({ hasText: flags.text }) : page.locator(target);
        await loc.first().waitFor({ state: flags.hidden ? 'hidden' : 'visible', timeout });
        await done(browser, `ok ${target}${flags.text ? ` has "${flags.text}"` : ''}${flags.hidden ? ' hidden' : ''}`); break;
      }
      default: await browser.close(); die(`Unknown command "${cmd}". Run --help.`);
    }
  }
}
