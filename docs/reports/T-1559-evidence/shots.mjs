#!/usr/bin/env node
// docs/reports/T-1559-evidence/shots.mjs (the generator of this directory's shots; evidence, not a gate) — T-1559 evidence: each named corpus map opened in the designer before the change (T1559_BASE, by
// default src without the T-1559 rule from git) and after it (src), at 1024, 1440 and 1920 wide, Fit whole diagram,
// written as <out>/<tag>-before-<w>.png and <tag>-after-<w>.png.
//   node docs/reports/T-1559-evidence/shots.mjs <outdir> <map>[=<tag>] ...      (map: a name under examples/aef-processes/rendered)
import { makeProfileDir, removeProfileDir, registerChrome } from '../../../tools/_cdp-profile.mjs';
import { pageWsUrl } from '../../../tools/_cdp-attach.mjs';
import { cdp } from '../../../tools/_cdp-client.mjs';
import { findBrowser } from '../../../tools/designer.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const [out, ...specs] = process.argv.slice(2);
if (!out || !specs.length) { console.log('usage: shots.mjs <outdir> <map>[=<tag>][:<id>,...] ...'); process.exit(2); }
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
    // <map>[=<tag>][:<node id>,...]: for each node id, a 1024 shot at 100 % zoom (Fit at 1024 draws captions too small
    // to read; T-1559 review round 1), scrolled so that step stands in the middle of the canvas
    const [head, idList] = spec.split(':'), [map, tag0] = head.split('='), tag = tag0 || map.replace('.bpmn', '');
    const ids = idList ? idList.split(',') : [];
    const xml = readFileSync(join(ROOT, 'examples', 'aef-processes', 'rendered', map.endsWith('.bpmn') ? map : map + '.bpmn'), 'utf8');
    for (const [which, src] of [['before', BASE], ['after', SRC]]) for (const w of [1024, 1440, 1920]) {
      await cl.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
      await cl.cmd('Page.navigate', { url: 'file://' + src });
      for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
      await ev(`(function(){ try { localStorage.clear(); } catch (e) {} adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); var b = document.getElementById('btn-zoom-fit'); if (b) b.click(); return 1; })()`);
      await sleep(400);
      const png = await cl.cmd('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(out, `${tag}-${which}-${w}.png`), Buffer.from(png.data, 'base64'));
      if (w !== 1024) continue;
      for (const id of ids) {
        await ev(`(function(){ setZoom(1); return 1; })()`);   // 100 %: the size a person reads at
        await sleep(300);
        const r = await ev(`(function(){ var n = state.nodes.find(function(x){ return x.id === ${JSON.stringify(id)}; }); if (!n) return null;
          var g = document.querySelector('#g-nodes g[data-id="' + CSS.escape(n.id) + '"]'); if (!g) return null;
          var wrap = canvasWrap, a = g.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
          wrap.scrollLeft += (a.left + a.width / 2) - (wr.left + wr.width / 2); wrap.scrollTop += (a.top + a.height / 2) - (wr.top + wr.height / 2);
          var b = g.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
        if (!r) { console.log(`  no step ${id} in ${tag}`); continue; }
        await sleep(200);
        const clip = { x: Math.max(0, r.x - 210), y: Math.max(0, r.y - 110), width: 420, height: 220, scale: 1 };
        const png2 = await cl.cmd('Page.captureScreenshot', { format: 'png', clip });
        writeFileSync(join(out, `${tag}-${which}-1024-${id}.png`), Buffer.from(png2.data, 'base64'));
      }
    }
    console.log(`shot ${tag}`);
  }
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); rmSync(tmp, { recursive: true, force: true }); process.exit(code); }
