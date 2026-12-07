#!/usr/bin/env node
// _t1559-shots.mjs — T-1559 evidence: each named corpus map opened in the designer before the change (T1559_BASE, by
// default src without the T-1559 rule from git) and after it (src), at 1024, 1440 and 1920 wide, Fit whole diagram,
// written as <out>/<tag>-before-<w>.png and <tag>-after-<w>.png.
//   node tools/_t1559-shots.mjs <outdir> <map>[=<tag>] ...      (map: a name under examples/aef-processes/rendered)
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [out, ...specs] = process.argv.slice(2);
if (!out || !specs.length) { console.log('usage: _t1559-shots.mjs <outdir> <map>[=<tag>] ...'); process.exit(2); }
mkdirSync(out, { recursive: true });
const SRC = join(ROOT, 'src', 'aef-workflow-designer.html');
const tmp = mkdtempSync(join(tmpdir(), 't1559s-'));
let BASE = process.env.T1559_BASE;
if (!BASE) {
  const git = a => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  let base = git(['show', 'HEAD:src/aef-workflow-designer.html']);
  for (let i = 1; base.includes('T-1559: a TASK') && i < 400; i++) base = git(['show', `HEAD~${i}:src/aef-workflow-designer.html`]);
  BASE = join(tmp, 'base.html'); writeFileSync(BASE, base);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const udd = makeProfileDir('t1559s-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
let code = 0;
try {
  let port; for (let i = 0; i < 400 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) throw new Error('Chromium did not open a DevTools port');
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable');
  for (const spec of specs) {
    const [map, tag0] = spec.split('='), tag = tag0 || map.replace('.bpmn', '');
    const xml = readFileSync(join(ROOT, 'examples', 'aef-processes', 'rendered', map.endsWith('.bpmn') ? map : map + '.bpmn'), 'utf8');
    for (const [which, src] of [['before', BASE], ['after', SRC]]) for (const w of [1024, 1440, 1920]) {
      await cl.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
      await cl.cmd('Page.navigate', { url: 'file://' + src });
      for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
      await ev(`(function(){ try { localStorage.clear(); } catch (e) {} adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); var b = document.getElementById('btn-zoom-fit'); if (b) b.click(); return 1; })()`);
      await sleep(400);
      const png = await cl.cmd('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(out, `${tag}-${which}-${w}.png`), Buffer.from(png.data, 'base64'));
    }
    console.log(`shot ${tag}`);
  }
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); rmSync(tmp, { recursive: true, force: true }); process.exit(code); }
