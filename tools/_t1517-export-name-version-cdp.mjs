// T-1517 (AEF, msg 4064598f) — an export is named after the saved revision that is open, as the rest of the UI says "vN"
// for it (the 🕘 badge, Versions). Before, the name used the contract version ("Workflow version", 1 on every AEF map):
// a picture of v3 was saved as m.v1@2x.png. The harness serves a small project API: revisions 1-3 of map m, each
// declaring contract version 1; /api/save answers revision 4.
//
//   E1 a link to revision 3 (?load=/api/version?id=m&v=3, encoded) exports as m.v3.svg and m.v3@2x.png; the badge reads v3
//   E2 a link to revision 1 written unencoded (T-1521) exports as m.v1.svg
//   E3 after Save to project (the server answers v4) the export is m.v4.svg
//   E4 a new map and an imported file (no saved revision open) keep today's name: <id>.v<workflow version>
// Teeth: T1517_EDITOR=<dist 0.53.0> fails E1 (m.v1.svg), E3.
import { readFileSync, mkdtempSync, existsSync, readdirSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1517_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const kits = readdirSync(join(ROOT, 'dist')).filter(d => /^aef-authoring-kit-\d/.test(d)).sort((a, b) =>
  a.replace(/\D+/g, '.').localeCompare(b.replace(/\D+/g, '.'), undefined, { numeric: true }));
const EXEMPLAR = readFileSync(join(ROOT, 'dist', kits[kits.length - 1], 'exemplar.bpmn'), 'utf8');
// every revision declares the contract version 1 (as AEF's maps do): only the saved revision tells them apart
const version = n => EXEMPLAR.replace(/(<aef:workflowMeta\b[^>]*\btitle=")[^"]*(")/, `$1m v${n}$2`).replace(/(<aef:workflowMeta\b[^>]*\sid=")[^"]*(")/, '$1m$2').replace(/(<aef:workflowMeta\b[^>]*\sversion=")[^"]*(")/, '$11$2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const page = readFileSync(EDITOR, 'utf8');
const seen = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/designer.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  if (u.pathname === '/api/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
  if (u.pathname === '/api/save' && req.method === 'POST') { req.resume(); res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true,"v":4}'); }
  if (u.pathname === '/api/version' && u.searchParams.get('id') === 'm') {
    seen.push(u.search);
    const v = u.searchParams.has('v') ? +u.searchParams.get('v') : 3;
    if (!(v >= 1 && v <= 3)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': 'application/xml' }); return res.end(version(v));
  }
  res.writeHead(404); res.end();
});
const port = await new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
const profiles = [], dialogs = [];
let br = null, cl = null;
const stop = async () => { try { cl && cl.close(); } catch (_) {} if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch (_) {} await Promise.race([d, sleep(3000)]); } cl = null; br = null; };
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const udd = makeProfileDir('t1517-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000, onEvent: m => {
    if (m.method === 'Page.javascriptDialogOpening') { dialogs.push(`${m.params.type}: ${String(m.params.message).slice(0, 200)}`); cl.cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    if (m.method === 'Inspector.targetCrashed') dialogs.push('CRASH: the page crashed');
  } }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable'); await cl.cmd('Inspector.enable').catch(() => {});
  const origin = `http://127.0.0.1:${port}`;
  // a fresh page per case: away first, storage cleared (no autosaved draft can be restored over the link), then load
  const openLink = async query => {
    await cl.cmd('Page.navigate', { url: 'about:blank' });
    for (let k = 0; k < 100; k++) { if (await ev(`location.href === 'about:blank'`).catch(() => false)) break; await sleep(100); }
    await cl.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage,session_storage,indexeddb,cache_storage' });
    await cl.cmd('Page.navigate', { url: `${origin}/designer.html${query}` });
    let settled = null;
    for (let k = 0; k < 200 && !settled; k++) { settled = await ev(`window._deepLinkSettled || null`).catch(() => null); if (!settled) await sleep(150); }
    const title = await ev(`(state && state.workflowMeta && state.workflowMeta.title) || null`).catch(() => null);
    return { settled, title };
  };
  const enc = s => encodeURIComponent(s);
  // the names the page would download, without downloading: downloadBlob records the name it is given
  const names = async run => ev(`(async function(){ window._t1517 = []; downloadBlob = function(b, n){ window._t1517.push(n); };
    ${run}; await new Promise(function(r){ setTimeout(r, 400); }); return { names: window._t1517.slice(), badge: (document.getElementById('map-saved-version') || {}).textContent || '' }; })()`);
  const svgOnly = `downloadSvgFile()`;
  const svgPng = `downloadSvgFile(); try { await downloadPngFile(2); } catch (e) { window._t1517.push('png-error ' + e.message); }`;

  const o1 = await openLink(`?load=${enc('/api/version?id=m&v=3')}`);
  const hasPng = await ev(`typeof downloadPngFile === 'function'`);
  const e1 = await names(hasPng ? svgPng : svgOnly);
  leg(o1.title === 'm v3' && e1.names.includes('m.v3.svg') && (!hasPng || e1.names.includes('m.v3@2x.png')) && /v3/.test(e1.badge),
    'E1 a link to revision 3 exports as m.v3.svg' + (hasPng ? ' and m.v3@2x.png' : '') + '; the badge reads v3', JSON.stringify({ o1, e1, hasPng }));

  const o2 = await openLink(`?load=/api/version?id=m&v=1`);
  const e2 = await names(svgOnly);
  leg(o2.title === 'm v1' && JSON.stringify(e2.names) === '["m.v1.svg"]', 'E2 a link to revision 1 written unencoded exports as m.v1.svg', JSON.stringify({ o2, e2 }));

  await openLink(`?load=${enc('/api/version?id=m&v=3')}`);
  await ev(`(async function(){ promptSaveNote = async function(){ return ''; }; await saveToProject(); return true; })()`);
  const e3 = await names(svgOnly);
  leg(JSON.stringify(e3.names) === '["m.v4.svg"]' && /v4/.test(e3.badge), 'E3 after Save to project (revision 4) the export is m.v4.svg', JSON.stringify(e3));

  await openLink('');
  const e4a = await names(`createNewWorkflow(); ${svgOnly}`);
  const wa = await ev(`state.workflowMeta.id + '.v' + (state.workflowMeta.version || '1')`);
  const e4b = await names(`adoptImportedXml(${JSON.stringify(version(2))}, { userImport: true }); ${svgOnly}`);
  const wb = await ev(`state.workflowMeta.id + '.v' + (state.workflowMeta.version || '1')`);
  leg(JSON.stringify(e4a.names) === JSON.stringify([wa + '.svg']) && JSON.stringify(e4b.names) === JSON.stringify([wb + '.svg']) && !e4a.badge && !e4b.badge,
    'E4 a new map and an imported file keep today\'s name (<id>.v<workflow version>), no badge', JSON.stringify({ e4a, wa, e4b, wb }));
  if (process.env.T1517_SHOTS) {
    const D = process.env.T1517_SHOTS; mkdirSync(D, { recursive: true });
    for (const W of [1024, 1440, 1920]) {
      await cl.cmd('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 2, mobile: false });
      await openLink(`?load=${enc('/api/version?id=m&v=3')}`);
      await sleep(400);
      const sh = await cl.cmd('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(D, `deeplink-v3-${W}.png`), Buffer.from(sh.data, 'base64'));
    }
  }
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 300) + (dialogs.length ? '  dialogs: ' + JSON.stringify(dialogs) : ''));
} finally {
  if (dialogs.length) leg(false, 'no dialog opened during the run', JSON.stringify(dialogs).slice(0, 400));
  await stop(); server.close();
  for (const d of profiles) removeProfileDir(d);
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
