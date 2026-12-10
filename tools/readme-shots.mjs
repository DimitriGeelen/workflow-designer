// T-1540 — the README's pictures, made the way a person makes them, from AEF's own maps (examples/aef-processes/rendered):
//
//   docs/images/designer-editor.png        the designer as a person sees it: an AEF map open (--editor-map), palette and
//                                          properties panel showing, a step selected (1440x900 at 2x)
//   docs/images/map-<id>.png               maps exactly as Export > PNG picture 2x makes them (the designer's own
//                                          renderPng(2), the bytes a download would hold)
//
// Usage: node tools/readme-shots.mjs [--designer <html>] [--out <dir>] [--maps a,b] [--editor-map m]
// (A tool, not a guard: named without the _t prefix so the unwired-guard census does not count it.)
//   default designer: the latest released dist/aef-workflow-designer-<VERSION>.html; default out: docs/images
// Each run writes the same files again; nothing else is touched. Opened in a fresh profile with empty storage, so no
// earlier draft is restored (skill rule: script the designer in a fresh browser profile).
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const VERSION = readFileSync(join(ROOT, 'VERSION'), 'utf8').trim();
const DESIGNER = arg('--designer') || join(ROOT, 'dist', `aef-workflow-designer-${VERSION}.html`);
const OUT = resolve(arg('--out') || join(ROOT, 'docs', 'images'));
const MAPS = join(ROOT, 'examples', 'aef-processes', 'rendered');
const EDITOR_MAP = arg('--editor-map') || 'review-emission';   // T-1581: --editor-map to try another
// T-1581 (0.55.0-be.2): the maps with no filed defect (none of T-1564, T-1569, T-1572, T-1573, T-1574's), read whole at
// full size. review-emission for the editor (two gateways, flow labels, a step selected); the gallery adds
// inception-lifecycle (a human decision with three outcomes) and upgrade-process (dry-run or apply, verify, rollback).
// Left out after a look: audit-process (three flows share one line into its join), fabric-blast-radius (an id beside
// its step, a jog near a step). T-1540 had task-lifecycle and cross-host-dispatch, since filed under T-1572 and T-1564.
const EXPORT_MAPS = (arg('--maps') || 'inception-lifecycle,upgrade-process,review-emission').split(',');   // --maps a,b to try others
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!existsSync(DESIGNER)) { console.log(`no designer at ${DESIGNER}`); process.exit(2); }
for (const m of [EDITOR_MAP, ...EXPORT_MAPS]) if (!existsSync(join(MAPS, m + '.bpmn'))) { console.log(`no map ${m}`); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const doc = mkdtempSync(join(tmpdir(), 't1540-doc-'));
copyFileSync(DESIGNER, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
const profiles = [];
let br = null, cl = null, rc = 0;
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const udd = makeProfileDir('t1540-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000 }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  const frames = () => ev(`new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ r(); }); }); })`);
  const open = async id => {
    const origin = `http://127.0.0.1:${port}`;
    await cl.cmd('Page.navigate', { url: 'about:blank' });
    for (let k = 0; k < 100; k++) { if (await ev(`location.href === 'about:blank'`).catch(() => false)) break; await sleep(100); }
    await cl.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage,session_storage,indexeddb,cache_storage' });
    await cl.cmd('Page.navigate', { url: `${origin}/designer.html` });
    for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(150); }
    await ev(`document.fonts.ready`);
    const xml = readFileSync(join(MAPS, id + '.bpmn'), 'utf8');
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); if (typeof openingZoom === 'function') openingZoom(); return true; })(${JSON.stringify(xml)})`);
    await frames(); await sleep(300);
  };

  // the editor view: the advisory notices closed with their own ✕ (as a person would after reading them), the zoom the
  // designer opens at (a wide map at "fit" is too small to read), the view at the map's start, a step selected so the
  // properties panel shows its fields
  await open(EDITOR_MAP);
  await ev(`(function(){ document.querySelectorAll('.clean-nudge .clean-nudge-x').forEach(function(b){ if (b.offsetParent) b.click(); }); return true; })()`);
  await ev(`(function(){ var w = svg.parentElement; w.scrollLeft = 0; w.scrollTop = 0;
    var n = state.nodes.find(function(n){ return n.type === 'userTask'; }) || state.nodes.find(function(n){ return /Task$/.test(n.type); });
    var first = state.nodes.filter(function(n){ return /Task$/.test(n.type); }).sort(function(a, b){ return a.x - b.x; })[0] || n;
    if (first) { selection = { kind: 'node', id: first.id }; renderAll(); } return true; })()`);
  await frames(); await sleep(400);
  const shot = await cl.cmd('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, 'designer-editor.png'), Buffer.from(shot.data, 'base64'));
  console.log(`wrote ${join(OUT, 'designer-editor.png')}`);

  // the maps, through the designer's own PNG export at 2x
  for (const id of EXPORT_MAPS) {
    await open(id);
    const b64 = await ev(`renderPng(2).then(function(b){ return b.arrayBuffer(); }).then(function(a){ var s = '', u = new Uint8Array(a); for (var i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })`);
    writeFileSync(join(OUT, `map-${id}.png`), Buffer.from(b64, 'base64'));
    console.log(`wrote ${join(OUT, `map-${id}.png`)}`);
  }
} catch (e) {
  console.log('error: ' + String(e && e.message || e).slice(0, 300)); rc = 1;
} finally {
  try { cl && cl.close(); } catch (_) {}
  if (br) { try { br.kill('SIGKILL'); } catch (_) {} }
  py.kill('SIGKILL');
  for (const d of profiles) removeProfileDir(d);
  try { rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  process.exit(rc);
}
