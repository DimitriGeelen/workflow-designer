// T-1518 (AEF, msg 4064598f) — in Focus mode "Fit whole diagram" can be clicked. Focus mode hides the header, and with it
// every view control: Fit could only be reached from script. Now a floating bar keeps "⤢ Fit" beside "Exit focus".
// On Greenfield's sample at 1024/1440/1920:
//   F1 in Focus mode (entered by a real click), zoomed in, the element at the Fit control's centre is the Fit control
//      itself, and a real mouse click there fits the whole diagram (zoom back to fit)
//   F2 Exit focus is the element at its own centre and a real click leaves Focus mode; the two controls do not overlap
// Teeth: T1518_EDITOR=<dist 0.53.0> fails F1 (no Fit control in Focus mode).
import { readFileSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1518_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const FIXTURE = join(ROOT, 'tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const doc = mkdtempSync(join(tmpdir(), 't1518-doc-'));
copyFileSync(EDITOR, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
const profiles = [];
const dialogs = [];
let br = null, cl = null;
const stop = async () => { try { cl && cl.close(); } catch (_) {} if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch (_) {} await Promise.race([d, sleep(3000)]); } cl = null; br = null; };
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const udd = makeProfileDir('t1518-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  // a dialog (alert/confirm) blocks the page, and every later command waits on it: record its text, dismiss it, and
  // report it (pool runs at c1800044a and 8618e0661 hung 60 s in B5, a page call and then a mouse event)
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000, onEvent: m => {
    if (m.method === 'Page.javascriptDialogOpening') {
      dialogs.push(`${m.params.type}: ${String(m.params.message).slice(0, 200)}`);
      cl.cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
    }
    if (m.method === 'Inspector.targetCrashed') dialogs.push('CRASH: the page crashed');
  } }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable'); await cl.cmd('Inspector.enable').catch(() => {});
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const open = async page => {
    // Leave the current page first (about:blank), so it can neither autosave into storage after the clear nor answer a
    // ready check meant for the next page; then clear the origin's storage (designer and reader share it); then load.
    // Before: clear-then-reload raced both (pool run at c1800044a: CDP TIMEOUT in B5's first open after B4's reader;
    // with 1.5 s navigation latency locally: the starter and the sample saved as *_v2, a library entry written after
    // the clear).
    const origin = `http://127.0.0.1:${port}`;
    await cl.cmd('Page.navigate', { url: 'about:blank' });
    for (let k = 0; k < 100; k++) { if (await ev(`location.href === 'about:blank'`).catch(() => false)) break; await sleep(100); }
    await cl.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage,session_storage,indexeddb,cache_storage' });
    await cl.cmd('Page.navigate', { url: `${origin}/${page}` });
    for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(150); }
    await ev(`document.fonts.ready`);
  };
  const frames = () => ev(`new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ r(); }); }); })`);
  const press = async (x, y) => { await cl.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const type of ['mousePressed', 'mouseReleased']) await cl.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await frames(); };
  // where a control is and what a pointer there would hit
  const at = sel => ev(`(function(){ var e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; var b = e.getBoundingClientRect();
    if (!b.width) return { shown: false }; var x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y);
    return { shown: true, x: x, y: y, r: [b.left, b.top, b.right, b.bottom], hitsItself: !!h && (h === e || e.contains(h)), hit: h ? (h.id || h.tagName) : null }; })()`);
  const xml = readFileSync(FIXTURE, 'utf8');
  const shots = process.env.T1518_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  for (const W of [1024, 1440, 1920]) {
    await cl.cmd('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: shots ? 2 : 1, mobile: false });
    await open('designer.html');
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); return true; })(${JSON.stringify(xml)})`); await frames();
    const fm = await at('#btn-focus-mode'); await press(fm.x, fm.y);
    await ev(`(function(){ setZoom(1.6); return true; })()`); await frames();
    const before = await ev(`zoomFactor`), inFocus = await ev(`focusMode`);
    const fit = await at('#vc-fit'), exit = await at('#vc-exit');
    if (shots) { const s = await cl.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(shots, `focus-${W}.png`), Buffer.from(s.data, 'base64')); }
    if (fit && fit.shown) await press(fit.x, fit.y);
    const after = await ev(`zoomFactor`);
    leg(inFocus === true && before === 1.6 && !!fit && fit.shown && fit.hitsItself && after === null,
      `F1 @${W} in Focus mode the Fit control is the element at its own centre and a real click fits the whole diagram`,
      JSON.stringify({ inFocus, before, fit, after }));
    const apart = !!fit && fit.shown && !!exit && exit.shown && (fit.r[2] <= exit.r[0] || exit.r[2] <= fit.r[0] || fit.r[3] <= exit.r[1] || exit.r[3] <= fit.r[1]);
    const ex2 = await at('#vc-exit');
    if (ex2 && ex2.shown) await press(ex2.x, ex2.y);
    const out = await ev(`focusMode`);
    leg(!!ex2 && ex2.shown && ex2.hitsItself && out === false && apart,
      `F2 @${W} Exit focus is the element at its own centre, a real click leaves Focus mode, and it does not overlap Fit`,
      JSON.stringify({ exit: ex2, out, apart }));
  }
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 300) + (dialogs.length ? '  dialogs: ' + JSON.stringify(dialogs) : ''));
} finally {
  if (dialogs.length) leg(false, 'no dialog opened during the run', JSON.stringify(dialogs).slice(0, 400));
  await stop(); py.kill('SIGKILL');
  for (const d of profiles) removeProfileDir(d);
  try { rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
