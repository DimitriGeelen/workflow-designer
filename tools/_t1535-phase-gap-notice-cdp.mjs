// T-1535 — phases with a small gap move as one edge, and a phase row that cannot follow an edit says so. Greenfield (msg
// cc100dca, on 0.54.0): their second row ('Fase in Salesforce') has 6 px between phases, so T-1514 counted those edges as
// not shared; after a drag the step stuck out 40 px past its phase in that row and the row stayed as it was, silently.
// Operator's option 1 (2026-11-29): a gap up to PHASE_GAP_JOIN (10 px) is one edge, keeping its width; a row left as it
// was gets a notice naming it and why.
//
// Fixture: Greenfield's sample (tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn): 'Fase' touching; 'Fase in
// Salesforce' with gaps of 6 px (s1|s2, s2|s3, s3|s4, s5|s6) and one of 45 px (s4|s5). All drags are real mouse drags.
//
//   G1 phase 3's leftmost step 30 px right: in 'Fase in Salesforce' it now sticks out of s2 by 2 px. Both rows follow:
//      s2|s3 (6 px apart) move as one edge, every step inside its phase, each gap keeps its width; no notice; one undo
//      gives the save from before (0.54.0: the Salesforce row stays, silently)
//   G2 Greenfield's drag, 80 px: the step now overlaps s3's first step, so no boundary fits between them. 'Fase' follows;
//      the Salesforce row stays as it was and the notice names it and why; one undo gives the save from before
//   G3 no notice for what the edit did not cause: the same row with s5 already narrower than 20 px; G1's drag leaves the
//      row as it was and gives no notice
//   G4 the notice's ✕ closes it; a later edit after which every row follows shows none
//   G5 (T-1537) with the dock showing, a real zoom-in click keeps the map point at the middle of the visible canvas
//      (below the dock's strip); setZoom without T-1537's clientTop drifts ~139 map units
// The notice is a card in the advisory dock. G2 checks, at 1024/1440/1920, at the top and scrolled down (up to 160 px,
// two widths at least really scrolled), that no dock card lies over what the canvas shows of the pool, a node, a data
// shape or a phase label (T-1384's D2 rule plus the labels; T-1537: the dock has its own strip above the canvas).
// Teeth: T1535_EDITOR=<dist 0.54.0> fails G1, G2 and G4 (and G3, which reads the notice record 0.54.0 does not have);
// the source before T-1537 (b32524406) fails G2 scrolled, at all three widths.
// T1535_SHOTS=<dir>: the G2 notice at 1024/1440/1920 (notice-<w>.png, the canvas at its top; notice-scrolled-<w>.png, as the drag left it; the whole window, 2x).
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
const EDITOR = process.env.T1535_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const FIXTURE = join(ROOT, 'tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const xml = readFileSync(FIXTURE, 'utf8');
// G3's fixture: s5 made 15 px wide (a phase already under 20 px)
const narrowS5 = xml.replace(/(bpmnElement="Group_s5"><dc:Bounds x="1779" y="60" width=")146"/, '$115"');
if (narrowS5 === xml) { console.log('harness: Group_s5 not as expected in the fixture'); process.exit(2); }

const doc = mkdtempSync(join(tmpdir(), 't1535-doc-'));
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
  const udd = makeProfileDir('t1535-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000, onEvent: m => {
    if (m.method === 'Page.javascriptDialogOpening') { dialogs.push(`${m.params.type}: ${String(m.params.message).slice(0, 200)}`); cl.cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    if (m.method === 'Inspector.targetCrashed') dialogs.push('CRASH: the page crashed');
  } }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable'); await cl.cmd('Inspector.enable').catch(() => {});
  const size = (W, s = 1) => cl.cmd('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: s, mobile: false });
  await size(1440);
  const frames = () => ev(`new Promise(function(r){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ r(); }); }); })`);
  // leave the page, clear the origin's storage, load (as T-1514's harness, for the same races)
  const open = async x => {
    const origin = `http://127.0.0.1:${port}`;
    await cl.cmd('Page.navigate', { url: 'about:blank' });
    for (let k = 0; k < 100; k++) { if (await ev(`location.href === 'about:blank'`).catch(() => false)) break; await sleep(100); }
    await cl.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage,session_storage,indexeddb,cache_storage' });
    await cl.cmd('Page.navigate', { url: `${origin}/designer.html` });
    for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(150); }
    await ev(`document.fonts.ready`);
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); if (typeof openingZoom === 'function') openingZoom(); return true; })(${JSON.stringify(x)})`);
    await frames();
  };
  const save = () => ev(`buildBpmnXml(state)`);
  const PH = `(function(){ return phasesParse(phaseKept()).map(function(r){ return { id: r.id, phases: r.phases.map(function(p){ return { id: p.id, x: p.x, r: p.x + p.w }; }) }; }); })()`;
  const NODES = `(function(){ return state.nodes.filter(function(n){ return typeof n.x === 'number'; }).map(function(n){ var d = dims(n); return { id: n.id, x: n.x, r: n.x + d.w }; }); })()`;
  const snap = async () => ({ rows: await ev(PH), nodes: await ev(NODES) });
  const phaseOf = (rows, rid, n) => { const r = rows.find(r => r.id === rid); const c = (n.x + n.r) / 2; const p = r && r.phases.find(p => c >= p.x && c <= p.r); return p ? p.id : null; };
  const members = s => Object.fromEntries(s.rows.map(r => [r.id, Object.fromEntries(s.nodes.map(n => [n.id, phaseOf(s.rows, r.id, n)]))]));
  // every step that had a phase in a row lies wholly inside that phase now (its left and right edge)
  const inside = (s, m) => s.rows.every(r => s.nodes.every(n => { const pid = m[r.id][n.id]; if (!pid) return true;
    const p = r.phases.find(p => p.id === pid); return !!p && n.x >= p.x - 0.6 && n.r <= p.r + 0.6; }));
  const outside = (s, m) => s.rows.flatMap(r => s.nodes.filter(n => { const pid = m[r.id][n.id]; if (!pid) return false;
    const p = r.phases.find(p => p.id === pid); return !p || n.x < p.x - 0.6 || n.r > p.r + 0.6; }).map(n => r.id + ':' + n.id));
  const gaps = (s, rid) => { const P = s.rows.find(r => r.id === rid).phases; return P.slice(1).map((p, i) => Math.round((p.x - P[i].r) * 10) / 10); };
  // the notice: the dock card (T-1078's dock, so the canvas shrinks under it); null while hidden
  const toast = () => ev(`(function(){ var t = document.getElementById('phase-follow-notice'); return t && t.style.display !== 'none' ? t.querySelector('.clean-nudge-msg').textContent : null; })()`);
  // no dock card over the pool, a node or a data shape (T-1384's D2 rule, with this card)
  const covers = () => ev(`(function(){ var rects = ['lane-fix-notice', 'clean-nudge', 'authority-summary', 'phase-follow-notice'].map(function(id){ var e = document.getElementById(id); return e && e.style.display !== 'none' ? e.getBoundingClientRect() : null; }).filter(Boolean);
    /* only what can be seen: each shape cut to the canvas's scroll area (below the dock's strip, T-1537); a shape
       scrolled out of view keeps a position under the dock but is not drawn there */
    var w = document.querySelector('.canvas-wrap'), wb = w.getBoundingClientRect();
    var vT = wb.top + w.clientTop, vB = vT + w.clientHeight, vL = wb.left + w.clientLeft, vR = vL + w.clientWidth;
    var shapes = Array.from(document.querySelectorAll('#g-pool rect, #g-nodes > g, #g-data > *, #g-phases text')).map(function(e){ var r = e.getBoundingClientRect();
      return { left: Math.max(r.left, vL), right: Math.min(r.right, vR), top: Math.max(r.top, vT), bottom: Math.min(r.bottom, vB) }; })
      .filter(function(r){ return r.right > r.left && r.bottom > r.top; });
    return rects.some(function(a){ return shapes.some(function(b){ return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }); }); })()`);
  const stuck = () => ev(`typeof _phasesStuck === 'undefined' ? null : _phasesStuck.slice()`);
  const dragNode = async (id, dx) => {
    const p = await ev(`(function(){ var n = findNode(${JSON.stringify(id)}), d = dims(n), sc = svg.parentElement;
      var cx = n.x + d.w / 2, cy = n.y + d.h / 2;
      var at = function(){ var m = svg.getScreenCTM(); return { x: m.a * cx + m.c * cy + m.e, y: m.b * cx + m.d * cy + m.f, s: m.a }; };
      var q = at(), b = sc.getBoundingClientRect(); sc.scrollLeft += q.x - (b.left + b.width / 2); sc.scrollTop += q.y - (b.top + b.height / 2);
      return at(); })()`);
    await frames();
    await cl.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await cl.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    const steps = 8;
    for (let k = 1; k <= steps; k++) await cl.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx * p.s * k / steps, y: p.y, button: 'left', buttons: 1 });
    await cl.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x + dx * p.s, y: p.y, button: 'left', clickCount: 1 });
    await frames();
  };
  const SF = 'Category_sf';

  const PHS = (s, rid, id) => s.rows.find(r => r.id === rid).phases.find(p => p.id === id);
  // drag a step, then read: the snapshot, what the notice says, the save after one undo
  const tryDrag = async (id, dx) => {
    await dragNode(id, dx);
    await sleep(150);   // the dock's resize observer settles
    const S = await snap(), st = await stuck(), t = await toast(), cov = await covers();
    return { S, st, t, cov };
  };
  await open(xml);
  const S0 = await snap(), x0 = await save(), M0 = members(S0);
  const g0 = gaps(S0, SF);
  if (process.env.T1535_DEBUG) console.log(JSON.stringify(S0.rows.find(r => r.id === SF).phases.map(p => [p.id, p.x, p.r, S0.nodes.filter(n => M0[SF][n.id] === p.id).sort((a, b) => a.x - b.x).map(n => n.id.slice(2, 6) + ':' + n.x + '-' + n.r)])));
  const first3 = S0.nodes.filter(n => M0.Category_fase[n.id] === 'Group_f3').sort((a, b) => a.x - b.x)[0];
  if (!first3) throw new Error('no step in phase 3');
  // the membership a drag leaves: the dragged step takes the phase under its centre (old bounds), the others keep theirs
  const after = (S, id) => { const n = S.nodes.find(n => n.id === id), M = JSON.parse(JSON.stringify(M0)); for (const r of S0.rows) M[r.id][id] = phaseOf(S0.rows, r.id, n); return M; };

  // G1 a 30 px drag: the step sticks out of s2 by 2 px; s2|s3 (6 px apart) move as one edge
  const r1 = await tryDrag(first3.id, 30);
  const M1 = after(r1.S, first3.id), g1 = gaps(r1.S, SF);
  const f3moved = PHS(r1.S, 'Category_fase', 'Group_f3').x !== PHS(S0, 'Category_fase', 'Group_f3').x;
  const s2moved = PHS(r1.S, SF, 'Group_s2').r !== PHS(S0, SF, 'Group_s2').r;
  await ev(`undo()`); await frames();
  const u1 = await save();
  const gapsKept = g1.length === g0.length && g1.every((g, i) => Math.abs(g - g0[i]) < 0.15);
  leg(f3moved && s2moved && inside(r1.S, M1) && gapsKept && Array.isArray(r1.st) && !r1.st.length && !r1.t && u1 === x0,
    `G1 phase 3's first step 30 px right (out of 'Fase in Salesforce' s2 by 2 px): both rows follow, s2|s3 as one edge, every step inside its phase, the gaps keep their widths (${g0.join(', ')}), no notice; one undo gives the save from before`,
    JSON.stringify({ step: first3.id, f3moved, s2moved, outside: outside(r1.S, M1).slice(0, 4), gaps: g1, stuck: r1.st, toast: r1.t, undone: u1 === x0 }).slice(0, 600));

  // G2 Greenfield's drag, 80 px: in 'Fase in Salesforce' the step now overlaps s3's first step, so no boundary fits
  // between them: 'Fase' follows, the Salesforce row stays as it was and the notice names it and why
  const r2 = await tryDrag(first3.id, 80);
  const M2 = after(r2.S, first3.id);
  const f3moved2 = PHS(r2.S, 'Category_fase', 'Group_f3').x !== PHS(S0, 'Category_fase', 'Group_f3').x;
  const sfSame = JSON.stringify(r2.S.rows.find(r => r.id === SF)) === JSON.stringify(S0.rows.find(r => r.id === SF));
  const faseInside = inside({ rows: r2.S.rows.filter(r => r.id === 'Category_fase'), nodes: r2.S.nodes }, M2);
  // at three widths, every run (T-1537): the notice shown, and no dock card over what the canvas shows, as the drag left
  // the view (scrolled to the step) and scrolled back to the top; with T1535_SHOTS, a picture of each
  const shotCov = {};
  const D = process.env.T1535_SHOTS || null;
  if (D) mkdirSync(D, { recursive: true });
  const shoot = async name => { if (!D) return; const shot = await cl.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(D, name), Buffer.from(shot.data, 'base64')); };
  for (const W of [1024, 1440, 1920]) {
    if (W !== 1440) { await ev(`undo()`); await frames(); await size(W, D ? 2 : 1); await sleep(200); await dragNode(first3.id, 80); }
    else { await size(W, D ? 2 : 1); await frames(); }
    await sleep(400);
    // scrolled down as far as the canvas allows, up to 160 px (the drag may have left it at the top)
    await ev(`(function(){ var sc = svg.parentElement; sc.scrollTop = Math.min(160, sc.scrollHeight - sc.clientHeight); return true; })()`); await frames(); await sleep(150);
    const scrolled = { notice: !!(await toast()), covers: await covers(), top: await ev(`svg.parentElement.scrollTop`) };
    await shoot(`notice-scrolled-${W}.png`);
    await ev(`(function(){ svg.parentElement.scrollTop = 0; return true; })()`); await frames(); await sleep(200);
    shotCov[W] = { notice: !!(await toast()), covers: await covers(), scrolledCovers: scrolled.covers, scrolledBy: scrolled.top };
    await shoot(`notice-${W}.png`);
  }
  await size(1440);
  await ev(`undo()`); await frames();
  const u2 = await save(), afterUndo = await toast();
  const named = !!r2.t && /Fase in Salesforce/.test(r2.t) && /overlaps a step/.test(r2.t) && !/"Fase" did not/.test(r2.t);
  const covOk = !r2.cov && Object.keys(shotCov).length === 3 && Object.values(shotCov).every(c => c.notice && !c.covers && !c.scrolledCovers) && Object.values(shotCov).filter(c => c.scrolledBy > 0).length >= 2;   // scrolled at two widths at least, else the scrolled check measured nothing
  leg(f3moved2 && faseInside && sfSame && Array.isArray(r2.st) && r2.st.length === 1 && named && covOk && afterUndo === null && u2 === x0,
    `G2 Greenfield's drag (80 px): 'Fase' follows; 'Fase in Salesforce' (the step now overlaps s3's first step) stays as it was; the dock notice names it and why and covers no part of the map at 1024/1440/1920, scrolled or not; one undo gives the save from before and takes the notice away`,
    JSON.stringify({ f3moved: f3moved2, faseInside, sfSame, stuck: r2.st, notice: r2.t, covers: r2.cov, shotCov, afterUndo, undone: u2 === x0 }).slice(0, 700));
  // G4 the notice's ✕ closes it; a later edit after which every row follows does not bring it back
  await dragNode(first3.id, 80); await sleep(150);
  const before4 = await toast();
  const x4 = await ev(`(function(){ var b = document.getElementById('phase-follow-dismiss'); if (!b) return null; var r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (x4) { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cl.cmd('Input.dispatchMouseEvent', { type, x: x4.x, y: x4.y, button: 'left', clickCount: 1 }); await frames(); }
  const closed4 = await toast();
  await ev(`undo()`); await frames();
  await dragNode(first3.id, 30); await sleep(150);
  const later4 = await toast();
  await ev(`undo()`); await frames();
  leg(!!before4 && !!x4 && closed4 === null && later4 === null,
    "G4 the notice's ✕ (a real click) closes it; a later edit after which every row follows shows none",
    JSON.stringify({ before: !!before4, closed: closed4, later: later4 }));

  // G5 (T-1537) with the dock showing, a real click on zoom-in keeps the map point at the middle of the visible canvas
  // (below the dock's strip) where it was: setZoom anchors in the scroll area
  await dragNode(first3.id, 80); await sleep(150);
  const mid = `(function(){ var w = svg.parentElement, b = w.getBoundingClientRect(); var x = b.left + w.clientLeft + w.clientWidth / 2, y = b.top + w.clientTop + w.clientHeight / 2;
    var p = clientToSvg(x, y); return { x: p.x, y: p.y, strip: w.clientTop, zoom: zoomFactor }; })()`;
  const z0 = await ev(mid);
  const zb = await ev(`(function(){ var b = document.getElementById('btn-zoom-in'); if (!b) return null; var r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (zb) { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cl.cmd('Input.dispatchMouseEvent', { type, x: zb.x, y: zb.y, button: 'left', clickCount: 1 }); await frames(); await sleep(150); }
  const z1 = await ev(mid);
  await ev(`undo()`); await frames();
  const drift = Math.hypot(z1.x - z0.x, z1.y - z0.y);
  leg(!!zb && z0.strip > 0 && z1.zoom > (z0.zoom || 0) && drift < 2,
    `G5 with the dock showing (strip ${z0.strip}px), zoom-in keeps the map point at the middle of the visible canvas (drift ${drift.toFixed(2)} map units)`,
    JSON.stringify({ z0, z1 }));

  // G3 a row already so before the edit: s5 narrower than 20 px; G1's drag leaves that row as it was, with no notice
  await open(narrowS5);
  const S3a = await snap();
  const r3 = await tryDrag(first3.id, 30);
  const sf3Same = JSON.stringify(r3.S.rows.find(r => r.id === SF)) === JSON.stringify(S3a.rows.find(r => r.id === SF));
  leg(sf3Same && Array.isArray(r3.st) && !r3.st.length && !r3.t,
    'G3 a row that was already so before the edit (a phase under 20 px) is left as it was, with no notice',
    JSON.stringify({ sf3Same, stuck: r3.st, toast: r3.t }).slice(0, 400));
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
