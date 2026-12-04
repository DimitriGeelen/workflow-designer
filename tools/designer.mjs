#!/usr/bin/env node
// designer.mjs — drive the real workflow designer headless (T-1549; T-1548 GO, build 1 of 3).
//
//   node tools/designer.mjs roundtrip <map.bpmn> --designer <artifact.html> [--sha256 <hex>] [--out <file>] [--json]
//
// roundtrip: opens the map in the given designer artifact exactly as File > Open does (the file decoded as UTF-8,
// adoptImportedXml(text, {userImport: true}), openingZoom()), then takes what Save writes (buildBpmnXml(state), the
// body of downloadBpmnFile) and compares it with the input, byte for byte.
//   exit 0  the save is identical to the input
//   exit 1  the save differs (the diff says where)
//   exit 2  error: no headless browser, artifact missing or not the --sha256 given, the map did not load, ...
// stderr always names the designer version and the node count once the map is open. --json prints
// {designer_version, nodes, identical, diff: [{op, before_line, after_line, text}], diff_total, diff_truncated, notes,
// offline_blocked: [the URLs the page tried to reach and was refused]} on stdout.
//
// Rules (Greenfield's and AEF's, T-1548): offline (a fresh browser profile; every request that is not file:, data: or
// blob: fails); the input is never written (--out equal to the input is refused); without --out nothing is written.
//
// One repo module only: ./_cdp-profile.mjs (T-1247), which makes the browser profile and removes it on every exit path
// node can catch, and sweeps a SIGKILLed run's profile on the next start. Otherwise Node 22's global WebSocket and fetch.
// The authoring kit ships the two files side by side, unchanged (T-1551).
import { readFileSync, writeFileSync, existsSync, realpathSync, readdirSync, statSync } from 'node:fs';
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { createHash } from 'node:crypto';
import { join, resolve, delimiter } from 'node:path';
import { homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const USAGE = 'usage: node designer.mjs roundtrip <map.bpmn> --designer <artifact.html> [--sha256 <hex>] [--out <file>] [--json]';
const DIFF_MAX = 200;
const LOAD_TIMEOUT_MS = Number(process.env.DESIGNER_TIMEOUT_MS || 60000);

class Fail extends Error {}               // a reason for exit 2, said as it is
const fail = msg => { throw new Fail(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === '-h' || cmd === '--help') { console.log(USAGE); process.exit(0); }
  if (cmd !== 'roundtrip') fail(cmd ? `unknown command '${cmd}' (${USAGE})` : USAGE);
  const o = { map: null, designer: null, sha256: null, out: null, json: false };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    const val = () => { if (i + 1 >= rest.length) fail(`${a} needs a value`); return rest[++i]; };
    if (a === '--designer') o.designer = val();
    else if (a === '--sha256') o.sha256 = val().toLowerCase();
    else if (a === '--out') o.out = val();
    else if (a === '--json') o.json = true;
    else if (a.startsWith('--')) fail(`unknown option ${a}`);
    else if (o.map === null) o.map = a;
    else fail(`one map only (got '${o.map}' and '${a}')`);
  }
  if (!o.map) fail(`no map given (${USAGE})`);
  if (!o.designer) fail(`no --designer artifact given (${USAGE})`);
  return o;
}

// The same file, also through a symlink or another spelling of the path.
function samePath(a, b) {
  const ra = resolve(a), rb = resolve(b);
  if (ra === rb) return true;
  try { return existsSync(rb) && realpathSync(ra) === realpathSync(rb); } catch { return false; }
}

export function findBrowser(env = process.env) {
  if (env.CHROME) {
    if (existsSync(env.CHROME)) return env.CHROME;
    fail(`no headless browser found: CHROME=${env.CHROME} does not exist`);
  }
  const names = ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'msedge'];
  for (const dir of (env.PATH || '').split(delimiter).filter(Boolean)) {
    for (const n of names) {
      const p = join(dir, n);
      try { if (statSync(p).isFile()) return p; } catch { /* not here */ }
    }
  }
  const cache = join(env.HOME || homedir(), '.cache', 'ms-playwright');
  if (existsSync(cache)) {
    const hit = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse()
      .map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
    if (hit) return hit;
  }
  fail('no headless browser found (looked at $CHROME, chromium / chromium-browser / google-chrome(-stable) / msedge on PATH, '
    + 'and ~/.cache/ms-playwright/chromium-*); install Chromium or set CHROME=<path to chrome>');
}

// ── a minimal CDP client over Node's global WebSocket ──
// No wait outlives the browser (as tools/_cdp-client.mjs, T-1395): a closed socket fails every waiting command at once,
// and a command with no answer within CMD_MS fails with its name.
const CMD_MS = 120000;
function cdpConnect(wsUrl) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(wsUrl);
    let id = 0, gone = null;
    const pending = new Map(), handlers = new Map();
    const failAll = why => { if (gone) return; gone = why; for (const [, w] of pending) { clearTimeout(w.timer); w.ko(new Fail(why)); } pending.clear(); };
    ws.onmessage = ev => {
      const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
      if (m.id && pending.has(m.id)) {
        const { ok, ko, timer } = pending.get(m.id); pending.delete(m.id); clearTimeout(timer);
        m.error ? ko(new Error(`${m.error.message}${m.error.data ? ': ' + m.error.data : ''}`)) : ok(m.result);
      } else if (m.method) (handlers.get(m.method) || []).forEach(h => h(m.params));
    };
    ws.onerror = () => { failAll('the browser closed its DevTools connection'); rej(new Fail('cannot connect to the browser (DevTools websocket)')); };
    ws.onclose = () => failAll('the browser closed its DevTools connection (did it crash?)');
    ws.onopen = () => res({
      send: (method, params = {}) => new Promise((ok, ko) => {
        if (gone) return ko(new Fail(gone));
        const i = ++id;
        const timer = setTimeout(() => { pending.delete(i); ko(new Fail(`the browser did not answer ${method} within ${CMD_MS / 1000} s`)); }, CMD_MS);
        pending.set(i, { ok, ko, timer });
        ws.send(JSON.stringify({ id: i, method, params }));
      }),
      on: (method, h) => handlers.set(method, [...(handlers.get(method) || []), h]),
      close: () => { try { ws.close(); } catch { /* gone */ } },
    });
  });
}

async function launch(browser, profile, started, noSandbox) {
  // --disable-dev-shm-usage: a small /dev/shm (containers, pool nodes) crashes the renderer otherwise (T-1523)
  const args = ['--headless=new', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu', '--disable-extensions', '--disable-background-networking',
    '--disable-component-update', '--disable-sync', '--allow-file-access-from-files', '--window-size=1440,900', 'about:blank'];
  // Chrome refuses root without it; elsewhere only on the retry after a sandbox failure (roundtrip)
  if (noSandbox || (typeof process.getuid === 'function' && process.getuid() === 0)) args.unshift('--no-sandbox');
  const proc = spawn(browser, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  started(proc);   // the caller can kill it even when the start below fails
  let stderr = '';
  proc.stderr.on('data', d => { stderr = (stderr + d).slice(-2000); });
  // A browser killed by a signal (Chrome's FATAL checks abort with SIGTRAP, e.g. "No usable sandbox") exits with code
  // null and a signal name: both count as an exit, so a crash is reported at once, not as a 20 s wait.
  let exited = null;
  proc.on('exit', (code, signal) => { exited = code !== null ? `exit code ${code}` : `killed by ${signal}`; });
  proc.on('error', e => { exited = e.message; });
  const said = () => { const t = stderr.trim().split('\n').filter(Boolean).slice(-3).join(' / '); return t ? `; it said: ${t}` : '; it printed nothing'; };
  const portFile = join(profile, 'DevToolsActivePort');
  const t0 = Date.now();
  while (!existsSync(portFile) || !readFileSync(portFile, 'utf8').includes('\n')) {
    if (exited !== null) fail(`the browser (${browser}) exited before it was ready (${exited})${said()}`);
    if (Date.now() - t0 > 20000) fail(`the browser (${browser}) did not open its DevTools port within 20 s${said()}`);
    await sleep(50);
  }
  const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
  return { proc, port };
}

async function pageTarget(port) {
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not yet */ }
    await sleep(50);
  }
  fail('the browser opened no page to drive');
}

// ── line diff (LCS over the lines between the common head and tail) ──
export function lineDiff(a, b, max = DIFF_MAX) {
  const A = a.split('\n'), B = b.split('\n');
  let s = 0;
  while (s < A.length && s < B.length && A[s] === B[s]) s++;
  let ea = A.length, eb = B.length;
  while (ea > s && eb > s && A[ea - 1] === B[eb - 1]) { ea--; eb--; }
  const n = ea - s, m = eb - s, out = [];
  const push = (op, ai, bi, text) => out.push({ op, before_line: ai === null ? null : ai + 1, after_line: bi === null ? null : bi + 1, text });
  if (n * m > 25e6) {   // too large for the table: one block, removed then added
    for (let i = s; i < ea; i++) push('-', i, null, A[i]);
    for (let j = s; j < eb; j++) push('+', null, j, B[j]);
  } else {
    const w = m + 1, L = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      L[i * w + j] = A[s + i] === B[s + j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[s + i] === B[s + j]) { i++; j++; }
      else if (i < n && (j === m || L[(i + 1) * w + j] >= L[i * w + j + 1])) { push('-', s + i, null, A[s + i]); i++; }
      else { push('+', null, s + j, B[s + j]); j++; }
    }
  }
  return { diff: out.slice(0, max), total: out.length };
}

async function roundtrip(o) {
  const mapPath = resolve(o.map), designerPath = resolve(o.designer);
  if (!existsSync(mapPath)) fail(`map not found: ${o.map}`);
  if (!existsSync(designerPath)) fail(`designer artifact not found: ${o.designer}`);
  if (o.out && samePath(o.out, mapPath)) fail(`--out is the input map (${o.out}): roundtrip never writes its input`);
  if (o.out && samePath(o.out, designerPath)) fail(`--out is the designer artifact (${o.out})`);
  const art = readFileSync(designerPath);
  const artSha = createHash('sha256').update(art).digest('hex');
  if (o.sha256 && o.sha256 !== artSha) fail(`designer artifact sha256 is ${artSha}, not the --sha256 given (${o.sha256})`);
  const inBytes = readFileSync(mapPath);
  const text = new TextDecoder('utf-8').decode(inBytes);   // what File > Open's file.text() hands the designer
  if (!/<\s*([A-Za-z_][\w.-]*:)?definitions\b/.test(text)) fail('map did not load: not BPMN XML (no definitions element)');

  const browser = findBrowser();
  let profile = makeProfileDir('designer-roundtrip-');   // removed on exit and on SIGINT/SIGTERM/SIGHUP (T-1247)
  let proc = null, c = null, sandboxNote = null;
  // The browser is killed and its exit awaited before its profile is removed (a live Chrome writes into it).
  const cleanup = async () => {
    if (c) c.close();
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const exited = new Promise(r => proc.once('exit', r));
      try { proc.kill('SIGKILL'); } catch { /* gone */ }
      await Promise.race([exited, sleep(3000)]);
    }
    removeProfileDir(profile);
  };
  try {
    const started = p => { proc = p; registerChrome(profile, p); };
    let l;
    try { l = await launch(browser, profile, started, false); }
    catch (e) {
      // A host without user namespaces for Chrome's sandbox (containers, WSL, a restricting AppArmor) makes Chrome abort
      // naming the sandbox. Only then: once more without it, said in the report. The page is a local file, offline.
      if (!(e instanceof Fail) || !/sandbox/i.test(e.message)) throw e;
      removeProfileDir(profile);
      profile = makeProfileDir('designer-roundtrip-');
      l = await launch(browser, profile, started, true);
      sandboxNote = 'the browser could not start its sandbox on this host, so it ran with --no-sandbox (the page is a local file and offline)';
    }
    c = await cdpConnect(await pageTarget(l.port));
    const dialogs = [], blocked = [], errors = [];
    c.on('Page.javascriptDialogOpening', p => { dialogs.push(p.message); c.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    c.on('Fetch.requestPaused', p => {
      const u = p.request.url;
      if (/^(file|data|blob):/i.test(u)) c.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
      else { blocked.push(u); c.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'InternetDisconnected' }).catch(() => {}); }
    });
    c.on('Runtime.exceptionThrown', p => errors.push((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text));
    await c.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    await c.send('Page.enable');
    await c.send('Runtime.enable');
    const evalJs = async expr => {
      const r = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Fail(`designer error: ${(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text || '').split('\n')[0]}`);
      return r.result.value;
    };
    await c.send('Page.navigate', { url: pathToFileURL(designerPath).href });
    const t0 = Date.now();
    for (;;) {
      let ready = false;
      try { ready = await evalJs(`typeof _appReady !== 'undefined' && _appReady === true && typeof adoptImportedXml === 'function' && typeof buildBpmnXml === 'function'`); } catch { /* page still loading */ }
      if (ready) break;
      if (Date.now() - t0 > LOAD_TIMEOUT_MS) fail(`the designer did not start within ${LOAD_TIMEOUT_MS / 1000} s (is ${o.designer} a workflow designer artifact?)`
        + (errors.length ? `; page error: ${errors[0].split('\n')[0]}` : ''));
      await sleep(100);
    }
    const version = await evalJs(`typeof APP_VERSION === 'string' ? APP_VERSION : '?'`);
    dialogs.length = 0;
    const r = await evalJs(`(function(t){
      var err = null;
      try { adoptImportedXml(t, { userImport: true }); if (typeof openingZoom === 'function') openingZoom(); }
      catch (e) { err = String(e && e.message || e); }
      return { err: err, nodes: (state && state.nodes) ? state.nodes.length : 0 };
    })(${JSON.stringify(text)})`);
    await sleep(50);   // let a dialog event raised during adopt arrive
    if (dialogs.length) fail(`map did not load in designer ${version}: ${dialogs[0]}`);
    if (r.err) fail(`map did not load in designer ${version}: ${r.err}`);
    if (!r.nodes) fail(`map did not load in designer ${version}: 0 nodes`);
    const saved = await evalJs(`buildBpmnXml(state)`);
    if (typeof saved !== 'string' || !saved.length) fail(`designer ${version} produced no save`);
    const outBytes = Buffer.from(saved, 'utf8');
    const identical = Buffer.compare(outBytes, inBytes) === 0;
    const { diff, total } = identical ? { diff: [], total: 0 } : lineDiff(text, saved);
    const notes = sandboxNote ? [sandboxNote] : [];
    if (!/<aef:workflowMeta\b[^>]*\suuid="/.test(text.replace(/<!--[\s\S]*?-->/g, '')))
      notes.push('the map has no aef:workflowMeta uuid: the designer mints one on every open, so its save always differs until the uuid is saved into the map');
    if (inBytes[0] === 0xef && inBytes[1] === 0xbb && inBytes[2] === 0xbf) notes.push('the map starts with a UTF-8 byte order mark, which a save does not write');
    if (!identical && total === 0) notes.push('the save differs only in bytes the line diff does not show (line endings or the final newline)');
    return { version, nodes: r.nodes, identical, diff, total, notes, saved: outBytes, blocked };
  } finally {
    await cleanup();
  }
}

async function main() {
  let o;
  try {
    o = parseArgs(process.argv.slice(2));
    if (typeof WebSocket !== 'function') fail(`Node ${process.versions.node} is too old: this command needs Node 22 or newer (its global WebSocket)`);
    const r = await roundtrip(o);
    if (o.out) writeFileSync(o.out, r.saved);
    const head = `designer ${r.version}, ${r.nodes} nodes: ${r.identical ? 'the save is identical to the input'
      : `the save differs (${r.total} line${r.total === 1 ? '' : 's'} changed)`}${o.out ? `; written to ${o.out}` : ''}`;
    process.stderr.write(head + '\n');
    for (const n of r.notes) process.stderr.write(`note: ${n}\n`);
    if (o.json) {
      process.stdout.write(JSON.stringify({ designer_version: r.version, nodes: r.nodes, identical: r.identical, diff: r.diff,
        diff_total: r.total, diff_truncated: r.total > r.diff.length, notes: r.notes,
        offline_blocked: [...new Set(r.blocked)].slice(0, 20) }, null, 2) + '\n');
    } else if (!r.identical) {
      for (const d of r.diff) process.stdout.write(`${d.op} ${d.op === '-' ? d.before_line : d.after_line}: ${d.text}\n`);
      if (r.total > r.diff.length) process.stdout.write(`... ${r.total - r.diff.length} more\n`);
    }
    process.exit(r.identical ? 0 : 1);
  } catch (e) {
    const msg = e instanceof Fail ? e.message : `unexpected error: ${e && e.stack || e}`;
    process.stderr.write(`designer roundtrip: ${msg}\n`);
    if (o && o.json) process.stdout.write(JSON.stringify({ error: msg }) + '\n');
    process.exit(2);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main();
