// T-1534 — Clean layout then one undo leaves the save as it was. Greenfield (msg cc100dca, on 0.54.0, their workshop map,
// two phase rows, 11 groups): `x0 = buildBpmnXml(state); cleanLayout(); undo();` gave a save in which every phase group
// shape was 689 high where the file had 680. Their groups end a few px above the drawn pool bottom; the T-1513 stretch
// (a phase that reached the pool bottom follows the pool when it grows) fired when the undo grew the pool back.
//
// Fixture: Greenfield's sample (tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn, two rows, 11 groups). As shipped
// its pool and groups end at 740, below the pool the designer draws (it fits the lanes to their steps), so no undo can
// stretch them. Here the pool shape and every group shape end SHORT px above the drawn pool bottom (measured on the
// first open), as on Greenfield's map: still phases (they span the file's pool), not reaching the drawn bottom.
//
//   C1 the direct-call path (what Greenfield ran): cleanLayout(); undo() — the save is byte-identical to before
//   C2 the toolbar path: a real click on Clean layout, then a real Ctrl+Z — byte-identical to before
//   C3 on the toolbar path, Ctrl+Y gives the cleaned save again and Ctrl+Z once more the save from before (the direct
//      call records no redo step: its undo is the legacy position revert, by design)
//   C4 Clean layout moved something on this fixture (else C1-C3 prove nothing), and the pool was shorter after it
//   C5 a Clean layout that moves a phase's first step sideways moves the boundary (T-1514); the direct undo puts the
//      boundary back too (the step's move is injected: on this sample Clean moves steps only up and down)
// Teeth: T1534_EDITOR=<dist 0.54.0> fails C1 and C5.
import { readFileSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1534_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const SAMPLE = join(ROOT, 'tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn');
const SHORT = 9;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

// the pool shape and every group shape given height `h` (BPMNShape elements whose bpmnElement is the participant or a
// bpmn:group id; all start at the pool's y in this sample)
const src = readFileSync(SAMPLE, 'utf8');
const groupIds = new Set(Array.from(src.matchAll(/<bpmn:group\b[^>]*\sid="([^"]+)"/g), m => m[1]));
const poolIds = new Set(Array.from(src.matchAll(/<bpmn:participant\b[^>]*\sid="([^"]+)"/g), m => m[1]));
if (groupIds.size < 2 || poolIds.size !== 1) { console.log('harness: the fixture has no groups or not one pool'); process.exit(2); }
const reshape = h => {
  let n = 0;
  const x = src.replace(/(<bpmndi:BPMNShape\b[^>]*\sbpmnElement="([^"]+)"[^>]*>\s*<dc:Bounds\b[^>]*\sheight=")([^"]+)"/g, (all, head, ref) => {
    if (!groupIds.has(ref) && !poolIds.has(ref)) return all;
    n++;
    return `${head}${h}"`;
  });
  if (n !== groupIds.size + 1) { console.log(`harness: reshaped ${n} of ${groupIds.size + 1} shapes`); process.exit(2); }
  return x;
};
const POOL_Y = 60;   // the sample's pool and groups all start here (asserted below)
if (!/bpmnElement="Participant_1"[^>]*>\s*<dc:Bounds\b[^>]*\sy="60"/.test(src)) { console.log('harness: the pool does not start at y=60'); process.exit(2); }
let fixture = null;

const doc = mkdtempSync(join(tmpdir(), 't1534-doc-'));
copyFileSync(EDITOR, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
const profiles = [];
let br = null, cl = null;
const stop = async () => { try { cl && cl.close(); } catch (_) {} if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch (_) {} await Promise.race([d, sleep(3000)]); } cl = null; br = null; };
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const udd = makeProfileDir('t1534-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000 }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const frames = () => ev(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))`);
  // a fresh page with empty storage, the fixture adopted as a person's import, drawn
  const open = async (xml = fixture) => {
    for (const pass of [0, 1]) {
      await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html` });
      for (let k = 0; k < 150; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(150); }
      if (!pass) await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return true; })()`);
    }
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); renderAll(); return true; })(${JSON.stringify(xml)})`);
    await frames();
  };
  const save = () => ev(`buildBpmnXml(state)`);
  const poolH = () => ev(`(function(){ var p = gPool.querySelector('.pool-border'); return p ? +p.getAttribute('height') : null; })()`);
  // which group shapes differ between two saves, and how (for the failure detail)
  const groupDiff = (a, b) => ev(`(function(a, b){ var M = 'http://www.omg.org/spec/BPMN/20100524/DI';
    var h = function(x){ var d = new DOMParser().parseFromString(x, 'application/xml'), o = {};
      Array.from(d.getElementsByTagNameNS(M, 'BPMNShape')).forEach(function(s){ var B = s.firstElementChild; if (B) o[s.getAttribute('bpmnElement')] = 'x' + B.getAttribute('x') + '+' + B.getAttribute('width') + ' y' + B.getAttribute('y') + '+' + B.getAttribute('height'); }); return o; };
    var A = h(a), Bb = h(b), ids = ${JSON.stringify([...groupIds])};
    return ids.filter(function(i){ return A[i] !== Bb[i]; }).slice(0, 4).map(function(i){ return i + ' ' + A[i] + ' -> ' + Bb[i]; }); })(${JSON.stringify(a)}, ${JSON.stringify(b)})`);
  const key = async (k, code, mods = 0) => {
    await cl.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, modifiers: mods, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
    await cl.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, modifiers: mods, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
  };
  const click = async sel => {
    const r = await ev(`(function(){ var e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' });
      var b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
    if (!r) throw new Error('no ' + sel);
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cl.cmd('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
    await frames();
  };

  const where = () => ev(`(function(){ var p = gPool.querySelector('.pool-border'), rows = phasesParse(state.procKept), b = state.procKept.poolBand;
    return { drawnBottom: +p.getAttribute('y') + +p.getAttribute('height'), bandBottom: b ? b.y + b.h : null,
      phases: rows.reduce(function(n, r){ return n + r.phases.length; }, 0) }; })()`);
  // the fixture: the file's pool and groups end SHORT px above the pool the designer draws for the sample
  await open(src);
  const w0 = await where();
  fixture = reshape(w0.drawnBottom - SHORT - POOL_Y);
  await open();
  const w1 = await where();
  if (!(w1.phases === groupIds.size && w1.drawnBottom - w1.bandBottom === SHORT)) throw new Error('fixture not as intended: ' + JSON.stringify({ w0, w1 }));

  // C1 + C4: the direct-call path
  const x0 = await save(), h0 = await poolH();
  const moved = await ev(`cleanLayout()`); await frames();
  const x1 = await save(), h1 = await poolH();
  if (process.env.T1534_DEBUG) console.log('groups changed by Clean', JSON.stringify(await groupDiff(x0, x1)), await ev(`JSON.stringify(state.procKept.di.filter(function(d){ return /Group_f1/.test(d.ref); }).map(function(d){ return d.xml; }))`));
  if (process.env.T1534_DEBUG) await ev(`(function(){ window._t1534log = []; var f = _phasesFollowPool; _phasesFollowPool = function(pk, b){ window._t1534log.push([pk._poolSeenBottom, b]); return f(pk, b); }; return true; })()`);
  await ev(`undo()`); await frames();
  if (process.env.T1534_DEBUG) console.log('follow calls during undo', JSON.stringify(await ev(`window._t1534log`)));
  const x2 = await save();
  if (process.env.T1534_DEBUG) {
    const strip = x => x.replace(/<bpmndi:BPMNShape\b[^>]*\sbpmnElement="(Group_[^"]+)"[^>]*>\s*<dc:Bounds\b[^>]*>/g, '');
    const a = strip(x0).split('\n'), b = strip(x2).split('\n');
    console.log('non-group lines differing:', a.filter((l, i) => l !== b[i]).length, JSON.stringify(a.map((l, i) => l !== b[i] ? [l.slice(0, 160), (b[i] || '').slice(0, 160)] : null).filter(Boolean).slice(0, 3)));
    console.log('after undo', JSON.stringify(await where()), 'pool h', await poolH());
  }
  leg(x2 === x0, 'C1 cleanLayout(); undo() gives the save from before, byte for byte', x2 === x0 ? '' : JSON.stringify(await groupDiff(x0, x2)));
  leg(moved > 0 && x1 !== x0 && h1 < h0, `C4 Clean layout moved ${moved} node(s) and made the pool shorter (${h0} -> ${h1})`);

  // C5: Clean layout that moves a step sideways, so the phase boundaries follow (T-1514): the direct undo puts them back.
  // On this sample Clean moves steps only up and down (as on Greenfield's map), so the page's column pass is wrapped to
  // also move phase 3's leftmost step 80 px right, recorded like any column move (its before-x in Clean's record).
  await open();
  const z0 = await save();
  const inj = await ev(`(function(){ var f = alignColumnsMoves, P = phasesParse(state.procKept)[0].phases[2];
    var inP = state.nodes.filter(function(n){ return n.x >= P.x && n.x + (n.width || 0) <= P.x + P.w; }).sort(function(a, b){ return a.x - b.x; });
    if (!inP.length) return null; var n = inP[0];
    alignColumnsMoves = function(){ var r = f.apply(this, arguments); r.push({ id: n.id, x: n.x }); n.x += 80; return r; };
    return { id: n.id, phase: P.id, x: n.x }; })()`);
  if (!inj) throw new Error('C5: no step in phase 3');
  await ev(`cleanLayout()`); await frames();
  const z1 = await save();
  const moved5 = await groupDiff(z0, z1);
  await ev(`undo()`); await frames();
  const z2 = await save();
  leg(moved5.length > 0 && z2 === z0, `C5 Clean layout that moves a phase's first step sideways moves the boundary (${moved5.length} phase shape(s)); cleanLayout(); undo() puts the save back byte for byte`,
    JSON.stringify({ step: inj, byClean: moved5, afterUndo: z2 === z0 ? [] : await groupDiff(z0, z2) }).slice(0, 500));

  // C2: the toolbar path, a real click and a real Ctrl+Z
  await open();
  const y0 = await save();
  await click('#btn-clean');
  const y1 = await save();
  await ev(`document.activeElement && document.activeElement.blur && document.activeElement.blur(), true`);
  await key('z', 'KeyZ', 2); await frames();
  const y2 = await save();
  leg(y1 !== y0 && y2 === y0, 'C2 a click on Clean layout, then Ctrl+Z, gives the save from before, byte for byte',
    y1 === y0 ? 'the click changed nothing' : (y2 === y0 ? '' : JSON.stringify(await groupDiff(y0, y2))));
  await key('y', 'KeyY', 2); await frames();
  const y3 = await save();
  await key('z', 'KeyZ', 2); await frames();
  const y4 = await save();
  leg(y3 === y1 && y4 === y0, 'C3 Ctrl+Y gives the cleaned save again, and Ctrl+Z once more the save from before',
    JSON.stringify({ redo: y3 === y1, undo: y4 === y0 }));
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 300));
} finally {
  await stop(); py.kill('SIGKILL');
  for (const d of profiles) removeProfileDir(d);
  try { rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
