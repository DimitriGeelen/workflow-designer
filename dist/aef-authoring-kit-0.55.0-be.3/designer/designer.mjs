#!/usr/bin/env node
// designer.mjs — drive the real workflow designer headless (T-1548 GO: roundtrip T-1549, export T-1550).
//
//   node tools/designer.mjs roundtrip <map.bpmn> --designer <artifact.html> [--sha256 <hex>] [--out <file>] [--json]
//   node tools/designer.mjs export    <map.bpmn> --designer <artifact.html> (--svg | --png [scale]) --out <file>
//                                     [--sha256 <hex>] [--json]
//
// Both open the map in the given designer artifact exactly as File > Open does, in one shared opening (withMap).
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
// export: the picture the Export menu gives. --svg writes what Export > SVG downloads ('<?xml …?>' + buildExportSvg().svg);
// --png [scale] what Export > PNG downloads (renderPng(scale); the menu offers 1, 2 and 4, any scale from 0.1 to 8 is
// taken, default 1). The page's fonts are awaited and the map drawn once more before the picture is taken, as it is for
// a person who looks before exporting. --out is required. exit 0 written, 2 error. --json prints {designer_version,
// nodes, format, scale, width, height, bytes, out, fonts: {asked, carried, missing}, notes, offline_blocked}. A picture
// from a designer up to 0.55.0-be.1 names its fonts and does not carry them (T-1554): a note says which of them this
// host cannot draw. Later designers put the fonts inside the picture.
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

const USAGE = 'usage: node designer.mjs roundtrip <map.bpmn> --designer <artifact.html> [--sha256 <hex>] [--out <file>] [--json]\n'
  + '       node designer.mjs export <map.bpmn> --designer <artifact.html> (--svg | --png [scale]) --out <file> [--sha256 <hex>] [--json]';
const PNG_MIN = 0.1, PNG_MAX = 8;                    // the menu offers 1, 2 and 4
const CANVAS_SIDE = 16384, CANVAS_AREA = 268435456;  // Chrome's limits for a canvas it can encode
const DIFF_MAX = 200;
const LOAD_TIMEOUT_MS = Number(process.env.DESIGNER_TIMEOUT_MS || 60000);

class Fail extends Error {}               // a reason for exit 2, said as it is
const fail = msg => { throw new Fail(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === '-h' || cmd === '--help') { console.log(USAGE); process.exit(0); }
  if (cmd !== 'roundtrip' && cmd !== 'export') fail(cmd ? `unknown command '${cmd}'\n${USAGE}` : USAGE);
  const o = { cmd, map: null, designer: null, sha256: null, out: null, json: false, format: null, scale: 1 };
  const picture = f => { if (cmd !== 'export') fail(`--${f} belongs to export, not ${cmd}`); if (o.format) fail('one picture format only: --svg or --png, not both'); o.format = f; };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    const val = () => { if (i + 1 >= rest.length) fail(`${a} needs a value`); return rest[++i]; };
    if (a === '--designer') o.designer = val();
    else if (a === '--sha256') o.sha256 = val().toLowerCase();
    else if (a === '--out') o.out = val();
    else if (a === '--json') o.json = true;
    else if (a === '--svg') picture('svg');
    else if (a === '--png') {
      picture('png');
      if (i + 1 < rest.length && /^[0-9.]+x?$/i.test(rest[i + 1])) {   // an optional scale: 2, 2x, 0.5
        const raw = rest[++i], n = Number(raw.replace(/x$/i, ''));
        if (!Number.isFinite(n) || n < PNG_MIN || n > PNG_MAX) fail(`--png scale '${raw}' is not a number from ${PNG_MIN} to ${PNG_MAX}`);
        o.scale = n;
      }
    }
    else if (a.startsWith('--')) fail(`unknown option ${a}`);
    else if (o.map === null) o.map = a;
    else fail(`one map only (got '${o.map}' and '${a}')`);
  }
  if (!o.map) fail(`no map given (${USAGE})`);
  if (!o.designer) fail(`no --designer artifact given (${USAGE})`);
  if (cmd === 'export') {
    if (!o.format) fail('export needs a picture format: --svg or --png [scale]');
    if (!o.out) fail('export needs --out <file> (a picture is never written to the terminal)');
  }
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
  const t0 = Date.now(), portMs = +process.env.CDP_READY_MS || 20000;   // T-1576: the suite's one budget (T-1211)
  while (!existsSync(portFile) || !readFileSync(portFile, 'utf8').includes('\n')) {
    if (exited !== null) fail(`the browser (${browser}) exited before it was ready (${exited})${said()}`);
    if (Date.now() - t0 > portMs) fail(`the browser (${browser}) did not open its DevTools port within ${portMs / 1000} s${said()}`);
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

// Opens the map in the designer as File > Open does and hands the open page to `body`. The browser and its profile are
// gone when it returns. Every command goes through here, so each has the same rules and the same loud failures.
async function withMap(o, body) {
  const mapPath = resolve(o.map), designerPath = resolve(o.designer);
  if (!existsSync(mapPath)) fail(`map not found: ${o.map}`);
  if (!existsSync(designerPath)) fail(`designer artifact not found: ${o.designer}`);
  if (o.out && samePath(o.out, mapPath)) fail(`--out is the input map (${o.out}): ${o.cmd} never writes its input`);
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
    return await body({ evalJs, version, nodes: r.nodes, text, inBytes, blocked, notes: sandboxNote ? [sandboxNote] : [] });
  } finally {
    await cleanup();
  }
}

function roundtrip(o) {
  return withMap(o, async m => {
    const { version, text, inBytes, notes } = m;
    const saved = await m.evalJs(`buildBpmnXml(state)`);
    if (typeof saved !== 'string' || !saved.length) fail(`designer ${version} produced no save`);
    const outBytes = Buffer.from(saved, 'utf8');
    const identical = Buffer.compare(outBytes, inBytes) === 0;
    const { diff, total } = identical ? { diff: [], total: 0 } : lineDiff(text, saved);
    if (!/<aef:workflowMeta\b[^>]*\suuid="/.test(text.replace(/<!--[\s\S]*?-->/g, '')))
      notes.push('the map has no aef:workflowMeta uuid: the designer mints one on every open, so its save always differs until the uuid is saved into the map');
    if (inBytes[0] === 0xef && inBytes[1] === 0xbb && inBytes[2] === 0xbf) notes.push('the map starts with a UTF-8 byte order mark, which a save does not write');
    if (!identical && total === 0) notes.push('the save differs only in bytes the line diff does not show (line endings or the final newline)');
    return { version, nodes: m.nodes, identical, diff, total, notes, saved: outBytes, blocked: m.blocked };
  });
}

// Which of the fonts a picture asks for it carries, and which of the rest this host cannot draw. Up to 0.55.0-be.1 an
// exported picture named its fonts and did not carry them: the designer draws a PNG from the SVG as an image, and an
// image sees only the fonts inside it and the host's, never the page's (measured 2026-12-05: on a host without Outfit
// the PNG's labels came out in the host's sans). From the cut after it the picture carries them as @font-face rules
// (T-1554). For a family it does not carry, the probe draws a line of text as an SVG image twice, once asking for the
// family and once for the fallback alone: the same pixels mean the family is not on this host.
const FONT_PROBE = `(async function(svgText){
  var fams = {};
  (svgText.replace(/&quot;/g, "'").match(/font-family:[^;"]*/g) || []).forEach(function(f){
    var first = f.slice(12).split(',')[0].trim().replace(/^'|'$/g, '');
    if (first && !/^(serif|sans-serif|monospace|system-ui|cursive|fantasy)$/i.test(first)) fams[first] = 1; });
  function draw(family){ return new Promise(function(res){
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="40"><text x="2" y="28" font-size="24" font-family="' + family + '">Handgloves 0123 wiQ</text></svg>';
    var img = new Image();
    img.onload = function(){ var c = document.createElement('canvas'); c.width = 400; c.height = 40;
      var g = c.getContext('2d'); g.drawImage(img, 0, 0); res(c.toDataURL()); };
    img.onerror = function(){ res(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }
  var missing = [], carried = [], names = Object.keys(fams).sort();
  var faces = (svgText.match(/@font-face\s*\{[^}]*\}/g) || []).join(' ').toLowerCase();
  for (var i = 0; i < names.length; i++) {
    if (faces.indexOf("font-family:'" + names[i].toLowerCase() + "'") >= 0 || faces.indexOf('font-family:"' + names[i].toLowerCase() + '"') >= 0) { carried.push(names[i]); continue; }
    var withIt = await draw("'" + names[i] + "', serif"), alone = await draw('serif');
    var withMono = await draw("'" + names[i] + "', monospace"), mono = await draw('monospace');
    if (withIt && withIt === alone && withMono === mono) missing.push(names[i]);
  }
  return { asked: names, carried: carried, missing: missing };
})`;

// The picture the Export menu gives (T-1550). The designer's own two functions, nothing drawn here.
function exportPicture(o) {
  return withMap(o, async m => {
    const { version, notes } = m;
    if (!await m.evalJs(`typeof buildExportSvg === 'function' && typeof renderPng === 'function'`))
      fail(`designer ${version} has no picture export (Export > SVG / PNG came with 0.44.0)`);
    // The page's own fonts are awaited and the map drawn once more: the designer lays text out by measuring it, and
    // a picture taken before its fonts are in measures another font.
    const size = await m.evalJs(`(async function(){ await document.fonts.ready; renderAll(); await document.fonts.ready;
      var ex = buildExportSvg(); return { width: ex.width, height: ex.height }; })()`);
    const w = Math.round(size.width * o.scale), h = Math.round(size.height * o.scale);
    if (o.format === 'png' && (w > CANVAS_SIDE || h > CANVAS_SIDE || w * h > CANVAS_AREA))
      fail(`the picture would be ${w} x ${h} px at ${o.scale}x, more than the browser can encode (${CANVAS_SIDE} px a side, ${CANVAS_AREA} px in all): use a smaller --png scale, or --svg`);
    let bytes;
    const fonts = await m.evalJs(`${FONT_PROBE}(buildExportSvg().svg)`);
    if (o.format === 'svg') {
      const svg = await m.evalJs(`'<?xml version="1.0" encoding="UTF-8"?>\\n' + buildExportSvg().svg`);
      if (typeof svg !== 'string' || svg.indexOf('<svg') < 0) fail(`designer ${version} produced no SVG`);
      bytes = Buffer.from(svg, 'utf8');
      const bare = fonts.asked.filter(f => !fonts.carried.includes(f));
      if (bare.length) notes.push(`the SVG names fonts it does not carry (${bare.join(', ')}): a viewer without them draws its own`
        + (fonts.missing.length ? `; this host has no ${fonts.missing.join(', ')}` : ''));
    } else {
      if (fonts.missing.length) notes.push(`this host has no ${fonts.missing.join(', ')}: the PNG's text is drawn with the host's fallback fonts, not the designer's `
        + `(the designer's Export does the same in a browser here; an exported picture does not carry the designer's fonts)`);
      const b64 = await m.evalJs(`renderPng(${o.scale}).then(function(blob){ return new Promise(function(res, rej){
        var fr = new FileReader();
        fr.onload = function(){ res(String(fr.result).split(',')[1] || ''); };
        fr.onerror = function(){ rej(new Error('the PNG could not be read back')); };
        fr.readAsDataURL(blob); }); })`).catch(e => fail(`PNG export failed in designer ${version} (${w} x ${h} px): ${e.message.replace(/^designer error: (Error: )?/, '')}`));
      bytes = Buffer.from(b64, 'base64');
      if (bytes.length < 8 || bytes.readUInt32BE(0) !== 0x89504e47) fail(`designer ${version} produced no PNG`);
    }
    return { version, nodes: m.nodes, format: o.format, scale: o.format === 'png' ? o.scale : null,
      width: o.format === 'png' ? w : size.width, height: o.format === 'png' ? h : size.height, bytes, notes, blocked: m.blocked,
      fonts };
  });
}

async function main() {
  let o;
  try {
    o = parseArgs(process.argv.slice(2));
    if (typeof WebSocket !== 'function') fail(`Node ${process.versions.node} is too old: this command needs Node 22 or newer (its global WebSocket)`);
    if (o.cmd === 'export') {
      const x = await exportPicture(o);
      writeFileSync(o.out, x.bytes);
      process.stderr.write(`designer ${x.version}, ${x.nodes} nodes: ${x.format.toUpperCase()}${x.scale ? ` ${x.scale}x` : ''}, ${x.width} x ${x.height} px, ${x.bytes.length} bytes; written to ${o.out}\n`);
      for (const n of x.notes) process.stderr.write(`note: ${n}\n`);
      if (o.json) process.stdout.write(JSON.stringify({ designer_version: x.version, nodes: x.nodes, format: x.format, scale: x.scale,
        width: x.width, height: x.height, bytes: x.bytes.length, out: o.out, fonts: x.fonts, notes: x.notes,
        offline_blocked: [...new Set(x.blocked)].slice(0, 20) }, null, 2) + '\n');
      process.exit(0);
    }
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
    process.stderr.write(`designer ${(o && o.cmd) || process.argv[2] || ''}: ${msg}\n`.replace('designer : ', 'designer: '));
    if (o && o.json) process.stdout.write(JSON.stringify({ error: msg }) + '\n');
    process.exit(2);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main();
