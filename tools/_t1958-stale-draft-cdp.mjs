#!/usr/bin/env node
// _t1958-stale-draft-cdp.mjs — a draft keyed to a ?load link wins only when it holds edits made on exactly what the server
// serves now (832 T-1958; project 100's case, msg f7054a22: a draft from an earlier visit hid the newer version their host
// had written, and saving it would have written the stale map back). Drives the REAL editor against a map served by
// tools/gallery-serve.py from a temp folder, which this harness rewrites between loads (a host writing a newer version).
//   leg 1  B1: edit the ?load map, reload the same link            -> 'suppressed', the edit is back (B1's promise kept)
//   leg 2  B1: another ?load link with that draft stored           -> that map opens, not the draft
//   leg 3  edit, then the host serves a newer version, reload       -> 'adopted', the NEW version is shown, an offer toast;
//          "Restore draft" brings the edit back (the person's choice)
//   leg 4  an autosave without edits records edited:false; host serves a newer version -> the new version, no offer
//   leg 5  a draft from before T-1958 (no base, no edited) with an edit -> the served map opens and the draft is offered
//   leg 6  ?draft=off: an edited draft on an unchanged map          -> the served map opens, no restore, no offer
//   leg 7  the ?load file is gone (404) with an edited draft held    -> 'failed' (alert dismissed), the draft is restored
// The draft records base (hash of the served text) and edited: checked in legs 1 and 4.
// exit 0 = all legs pass; 1 = a leg failed; 2 = CANNOT RUN. Fails on the code before T-1958 (legs 3-6).
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp as cdpShared } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const argi = process.argv.indexOf('--src');
const EDITOR = argi > -1 ? process.argv[argi + 1] : join(REPO, 'src', 'aef-workflow-designer.html');
// --shots <dir>: after the legs, the whole window with the stale-draft offer showing, at 1024, 1440 and 1920 wide (the
// review evidence for T-1958's [REVIEW] criterion). Whole-window captures, no clip.
const shi = process.argv.indexOf('--shots');
const SHOTS = shi > -1 ? process.argv[shi + 1] : null;

const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; for (const x of ['/usr/bin/chromium', '/usr/bin/google-chrome']) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 20000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
function cdpE(ws, onEvent) { const c = cdpShared(ws, { onEvent: m => onEvent(m, c.cmd) }); return c; }   // T-1395

// v1: one task. v2: what the host writes later — the same task plus a second one the draft knows nothing of.
const head = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="http://anchorpoint.framework/aef/extensions" id="d1" targetNamespace="x">
  <bpmn:process id="p1" isExecutable="false">
    <bpmn:task id="T1" name="first step"><bpmn:extensionElements><aef:uid value="u-t1958-a"/></bpmn:extensionElements></bpmn:task>`;
const V1 = head + `
  </bpmn:process>
</bpmn:definitions>`;
const V2 = head + `
    <bpmn:task id="T2" name="added by host"><bpmn:extensionElements><aef:uid value="u-t1958-b"/></bpmn:extensionElements></bpmn:task>
  </bpmn:process>
</bpmn:definitions>`;
const OTHER = V1.replace('first step', 'other map').replace('u-t1958-a', 'u-t1958-other').replace('id="p1"', 'id="p9"');

async function open(cmd, url, maxMs = 25000) {
  await cmd('Page.navigate', { url });
  const t0 = Date.now();
  for (;;) {
    const r = await ev(cmd, `({ready: typeof _appReady!=='undefined' && _appReady===true, s: (typeof _deepLinkSettled==='undefined' ? null : _deepLinkSettled)})`).catch(() => null);
    if (r && r.ready && r.s !== null) { await sleep(250); return r.s; }
    if (Date.now() - t0 > maxMs) return 'TIMEOUT';
    await sleep(60);
  }
}
const view = `(function(){
  const a = (state.nodes||[]).find(n => n.uid === 'u-t1958-a');
  const t = document.getElementById('app-toast');
  const s = JSON.parse(localStorage.getItem('aefAutosaveDoc') || 'null');
  return { aY: a ? a.y : null, hasB: (state.nodes||[]).some(n => n.uid === 'u-t1958-b'),
           other: (state.nodes||[]).some(n => n.uid === 'u-t1958-other'),
           toast: t ? t.textContent : '', offer: !!(t && /as the server serves it now/.test(t.textContent)),
           draft: s ? { base: s.base || null, edited: s.edited, src: s.src || null } : null };
})()`;
// A real edit (the first step moves down 41 px), then the editor's own autosave, now rather than after its 700 ms debounce.
const edit = `(function(){ const a = (state.nodes||[]).find(n => n.uid === 'u-t1958-a'); a.y = (a.y || 100) + 41; renderAll(); autosaveNow(); return a.y; })()`;
const clear = `(function(){ localStorage.removeItem('aefAutosaveDoc'); return true; })()`;

async function main() {
  const legs = []; const leg = (ok, name, d) => legs.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${d ? ' — ' + d : ''}`);
  if (!existsSync(EDITOR)) { console.log('CANNOT RUN: editor missing: ' + EDITOR); return 2; }
  const doc = mkdtempSync(join(tmpdir(), 't1958-doc-')), repo = mkdtempSync(join(tmpdir(), 't1958-repo-')), udd = makeProfileDir('t1958-udd-');
  writeFileSync(join(doc, 'designer.html'), readFileSync(EDITOR, 'utf8'));
  mkdirSync(join(doc, 'rendered'), { recursive: true });
  const M = join(doc, 'rendered', 'm.bpmn');
  writeFileSync(M, V1); writeFileSync(join(doc, 'rendered', 'other.bpmn'), OTHER);
  mkdirSync(join(repo, 'examples', 'aef-processes', 'rendered'), { recursive: true });
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const BASE = `http://127.0.0.1:${port}/designer.html`;
  const L = BASE + '?load=' + encodeURIComponent('rendered/m.bpmn');
  let chrome; try { chrome = findChrome(); } catch (e) { console.log('CANNOT RUN: ' + e.message); py.kill(); return 2; }
  const br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', `--remote-debugging-port=0`, `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dialogs = 0, cl;
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/api/health`)).ok) break; } catch (_) {} await sleep(100); }
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdpE(await pageWsUrl(dp), (m, cmd) => { if (m.method === 'Page.javascriptDialogOpening') { dialogs++; cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); } });
    await cl.ready; const { cmd } = cl; await cmd('Page.enable'); await cmd('Runtime.enable');

    // leg 1 — B1: same link restores your edit
    await open(cmd, BASE); await ev(cmd, clear);
    let s = await open(cmd, L);
    const y0 = await ev(cmd, `(state.nodes||[]).find(n => n.uid === 'u-t1958-a').y`);
    const y1 = await ev(cmd, edit);
    let v = await ev(cmd, view);
    const d1 = v.draft;
    s = await open(cmd, L); v = await ev(cmd, view);
    leg(s === 'suppressed' && v.aY === y1 && d1 && d1.edited === true && /^\d+:[0-9a-f]{8}$/.test(d1.base || ''),
      "1 B1: an edit to the ?load map comes back on reload of the same link ('suppressed'); the draft records base and edited",
      JSON.stringify({ settled: s, y0, y1, aY: v.aY, draft: d1 }));

    // leg 2 — B1: another link is not clobbered by that draft
    s = await open(cmd, BASE + '?load=' + encodeURIComponent('rendered/other.bpmn')); v = await ev(cmd, view);
    leg(s === 'adopted' && v.other && v.aY === null, "2 B1: another ?load link opens its own map, not the stored draft", JSON.stringify({ settled: s, other: v.other }));

    // leg 3 — the host serves a newer version: the new version opens, the draft is offered; Restore brings it back
    await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
    await open(cmd, L); const y3 = await ev(cmd, edit);
    writeFileSync(M, V2);
    s = await open(cmd, L); v = await ev(cmd, view);
    const shown = { settled: s, hasB: v.hasB, aY: v.aY, offer: v.offer };
    const okNew = s === 'adopted' && v.hasB && v.aY !== y3 && v.offer;
    const clicked = await ev(cmd, `(function(){ const b = [...document.querySelectorAll('#app-toast button')].find(x => x.textContent === 'Restore draft'); if (!b) return false; b.click(); return true; })()`);
    await sleep(300); v = await ev(cmd, view);
    leg(okNew && clicked && v.aY === y3 && !v.hasB,
      "3 host wrote a newer version: it opens ('adopted') with an offer, not the draft; Restore draft brings the edit back",
      JSON.stringify({ shown, clicked, afterRestore: { aY: v.aY, hasB: v.hasB } }));

    // leg 4 — an autosave without edits says edited:false, and never stands in for a newer version
    await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
    await open(cmd, L); await ev(cmd, `autosaveNow()`); v = await ev(cmd, view); const d4 = v.draft;
    writeFileSync(M, V2);
    s = await open(cmd, L); v = await ev(cmd, view);
    leg(d4 && d4.edited === false && s === 'adopted' && v.hasB && !v.offer,
      "4 an autosave with no edits records edited:false; the newer version opens with no offer",
      JSON.stringify({ draft: d4, settled: s, hasB: v.hasB, offer: v.offer }));

    // leg 5 — a draft made before T-1958 (no base, no edited) is offered, not restored
    await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
    await open(cmd, L); const y5 = await ev(cmd, edit);
    await ev(cmd, `(function(){ const s = JSON.parse(localStorage.getItem('aefAutosaveDoc')); delete s.base; delete s.edited; localStorage.setItem('aefAutosaveDoc', JSON.stringify(s)); return true; })()`);
    s = await open(cmd, L); v = await ev(cmd, view);
    leg(s === 'adopted' && v.aY !== y5 && v.offer && /before this designer could tell/.test(v.toast),
      "5 a draft from before T-1958 (no base): the served map opens and the draft is offered",
      JSON.stringify({ settled: s, aY: v.aY, y5, offer: v.offer }));

    // leg 6 — ?draft=off: the host is the truth
    await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
    await open(cmd, L); const y6 = await ev(cmd, edit);
    s = await open(cmd, L + '&draft=off'); v = await ev(cmd, view);
    leg(s === 'adopted' && v.aY !== y6 && !v.offer, "6 ?draft=off: an edited draft on an unchanged map is not restored and not offered",
      JSON.stringify({ settled: s, aY: v.aY, y6, offer: v.offer }));

    // leg 7 — the file is gone: the held draft is restored, as before
    await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
    await open(cmd, L); const y7 = await ev(cmd, edit);
    rmSync(M);
    const before = dialogs;
    s = await open(cmd, L); v = await ev(cmd, view);
    leg(s === 'failed' && dialogs > before && v.aY === y7, "7 the ?load file is gone (404): 'failed', alert dismissed, the held draft is restored",
      JSON.stringify({ settled: s, dialogs: dialogs - before, aY: v.aY, y7 }));

    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      for (const w of [1024, 1440, 1920]) {
        await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
        await open(cmd, BASE); await ev(cmd, clear); writeFileSync(M, V1);
        await open(cmd, L); await ev(cmd, edit);
        writeFileSync(M, V2);
        await open(cmd, L);
        // the toast fades in (opacity transition): shoot it settled
        for (let i = 0; i < 30; i++) { if (await ev(cmd, `(function(){ const t = document.getElementById('app-toast'); return !!t && getComputedStyle(t).opacity === '1'; })()`)) break; await sleep(100); }
        await sleep(300);
        const t = await ev(cmd, `(function(){ const t = document.getElementById('app-toast'); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, vw: innerWidth, text: t.textContent }; })()`);
        const png = await cmd('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(SHOTS, `offer-${w}.png`), Buffer.from(png.data, 'base64'));
        console.log(`shot offer-${w}.png toast=${JSON.stringify(t)}`);
      }
    }
  } catch (e) { console.log('CANNOT RUN: ' + e.message); return 2; }
  finally { try { cl && cl.close(); } catch (_) {} br.kill(); py.kill();
    await new Promise(r => { if (br.exitCode !== null) return r(); br.once('exit', r); setTimeout(r, 3000); });
    for (const d of [doc, repo, udd]) { try { rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) {} } }
  console.log(legs.join('\n'));
  const bad = legs.filter(l => l.startsWith('FAIL')).length;
  console.log(bad ? `\n${bad} leg(s) failed` : `\n${legs.length}/${legs.length} T-1958 legs passed`);
  return bad ? 1 : 0;
}
main().then(rc => process.exit(rc));
