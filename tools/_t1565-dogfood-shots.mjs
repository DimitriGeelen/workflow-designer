#!/usr/bin/env node
// _t1565-dogfood-shots.mjs — T-1565: every corpus map opened in the candidate designer the way a person opens it, shot
// for the dogfood read before a release (operator 2026-12-07: "eat your own dog food").
//
// For each map in examples/aef-processes/rendered/: the opening state (the opening zoom, smallest text >= 9 px,
// scrolled to the top-left) at 1024, 1440 and 1920 wide, and Fit whole diagram at 1920 for the whole picture.
//   node tools/_t1565-dogfood-shots.mjs <outdir> [map ...]        (default: all 24)
// Writes <outdir>/<map>-<w>.png and <outdir>/<map>-fit-1920.png. Exit 0 all shot · 2 setup broken.
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// T-1596: T1565_SRC shoots another designer file (the one before a fix, for a before/after), T1565_MAPDIR maps from
// another folder (a peer's map under build/peer-data); both default to the corpus run above.
const SRC = process.env.T1565_SRC ? resolve(process.env.T1565_SRC) : join(ROOT, 'src', 'aef-workflow-designer.html');
const RENDERED = process.env.T1565_MAPDIR ? resolve(process.env.T1565_MAPDIR) : join(ROOT, 'examples', 'aef-processes', 'rendered');
const [out, ...only] = process.argv.slice(2);
if (!out) { console.log('usage: _t1565-dogfood-shots.mjs <outdir> [map ...]'); process.exit(2); }
mkdirSync(out, { recursive: true });
const maps = (only.length ? only : readdirSync(RENDERED).filter(f => f.endsWith('.bpmn')).map(f => f.replace('.bpmn', ''))).sort();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const udd = makeProfileDir('t1565s-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
let code = 0;
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) throw new Error('Chromium did not open a DevTools port');
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable');
  const open = async (w, xml) => {
    await cl.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    // A person opening a map has no draft waiting. The designer restores the last map's unsaved draft on load (the
    // "Restored your unsaved work" toast, T-1565 review round 1), so storage is cleared and the page loaded again.
    const load = async () => {
      await cl.cmd('Page.navigate', { url: 'file://' + SRC });
      for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
    };
    await load();
    await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return 1; })()`);
    await load();
    await ev(`(function(){ adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); if (typeof openingZoom === 'function') openingZoom(); return 1; })()`);
    await sleep(400);
  };
  const shot = async f => writeFileSync(join(out, f), Buffer.from((await cl.cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  for (const m of maps) {
    const xml = readFileSync(join(RENDERED, m + '.bpmn'), 'utf8');
    for (const w of [1024, 1440, 1920]) { await open(w, xml); await shot(`${m}-${w}.png`); }
    await ev(`(function(){ var b = document.getElementById('btn-zoom-fit'); if (b) b.click(); return 1; })()`); await sleep(300);
    await shot(`${m}-fit-1920.png`);
    console.log(`shot ${m}`);
  }
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); process.exit(code); }
