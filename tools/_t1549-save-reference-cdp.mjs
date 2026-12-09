// T-1549 — the reference for `designer.mjs roundtrip`: what a person's Save writes for a map, reached by another route
// than the tool takes, so the two can be compared byte for byte.
//
//   node tools/_t1549-save-reference-cdp.mjs <designer.html> <map.bpmn> <out> [save|svg|png1|png2|png4]
//
// The tool opens the artifact as file:// and calls adoptImportedXml + buildBpmnXml. This harness instead serves the
// artifact and the map over HTTP, opens the map with a ?load= deep link on a fresh profile with empty storage, clicks
// the toolbar's Save button with the mouse, and takes the file the browser downloads. Exit 0 written, 2 error.
// T-1550: with svg / png1 / png2 / png4 it takes a picture instead, for `designer.mjs export`: it waits until the page's
// fonts are in (document.fonts.ready, as a person who looks before exporting), then clicks Export and the menu's item
// with the mouse. T1550_EARLY=1 skips nothing a person does but does not wait for the fonts (to measure what an
// export in the first instant gives).
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';

const [designer, map, out, what = 'save'] = process.argv.slice(2);
if (!designer || !map || !out || !/^(save|svg|png[124])$/.test(what)) { console.error('usage: _t1549-save-reference-cdp.mjs <designer.html> <map.bpmn> <out> [save|svg|png1|png2|png4]'); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

const doc = mkdtempSync(join(tmpdir(), 't1549-ref-doc-'));
const dl = mkdtempSync(join(tmpdir(), 't1549-ref-dl-'));
copyFileSync(resolve(designer), join(doc, 'designer.html'));
copyFileSync(resolve(map), join(doc, 'map.bpmn'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
let br = null, cl = null, udd = null, rc = 2;
try {
  for (let k = 0; k < 100; k++) { try { await fetch(`http://127.0.0.1:${port}/designer.html`); break; } catch { await sleep(100); } }
  udd = makeProfileDir('t1549-ref-');
  br = spawn(findBrowser(), ['--headless=new', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--window-size=1440,900',
    '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  registerChrome(udd, br);
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  await cl.cmd('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl, eventsEnabled: true });
  // the first visit empties the origin's storage, the second opens the map on it (an autosave must not win)
  await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html` });
  for (let k = 0; k < 150; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(100); }
  await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return true; })()`);
  await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html?load=map.bpmn` });
  let settled = null;
  for (let k = 0; k < 300 && !settled; k++) { settled = await ev(`window._deepLinkSettled || null`).catch(() => null); if (!settled) await sleep(100); }
  if (settled !== 'adopted') throw new Error(`the deep link did not load the map (settled: ${settled})`);
  const click = async (sel, name) => {
    const box = await ev(`(function(){ var b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; var r = b.getBoundingClientRect();
      return r.width && r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    if (!box) throw new Error(`${name} is not on screen`);
    for (const type of ['mousePressed', 'mouseReleased'])
      await cl.cmd('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
  };
  let ext = '.bpmn';
  if (what === 'save') await click('#btn-save', 'the Save button');
  else {
    ext = what === 'svg' ? '.svg' : '.png';
    if (!process.env.T1550_EARLY) {
      // fonts in, and the map drawn with them: a click on the empty lane area redraws nothing by itself, so the
      // harness asks for the redraw any later edit or selection would cause
      await ev(`document.fonts.ready.then(function(){ renderAll(); return document.fonts.ready; }).then(function(){ return true; })`);
    }
    await click('#btn-export', 'the Export button');
    await sleep(150);
    await click(`#menu-export [data-format="${what}"]`, `Export > ${what}`);
  }
  let file = null;
  for (let k = 0; k < 200 && !file; k++) { file = readdirSync(dl).find(f => f.endsWith(ext)); if (!file) await sleep(100); }
  if (!file) throw new Error(`${what} downloaded no ${ext} file`);
  await sleep(200);   // the download is renamed into place when complete
  writeFileSync(out, readFileSync(join(dl, file)));
  console.log(`reference save written: ${file} -> ${out}`);
  rc = 0;
} catch (e) {
  console.error(`reference: ${e && e.message || e}`);
} finally {
  try { cl && cl.close(); } catch {}
  if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch {} await Promise.race([d, sleep(3000)]); }
  py.kill('SIGKILL');
  if (udd) removeProfileDir(udd);
  for (const d of [doc, dl]) { try { rmSync(d, { recursive: true, force: true }); } catch {} }
  process.exit(rc);
}
