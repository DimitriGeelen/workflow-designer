// T-1556 — Clean layout leaves a stacked step's id its room. The branch-stack pass (T-093) respaced parallel steps at
// "tallest + gap" with gap 12 (auto) or 6 (compact), while the id under a step reaches about 14.5 px below its box:
// the next box covered the id's lower part (audit-process: four ids; error-escalation-ladder: two; named by the
// T-1554 reviewer, who read "no label is cut" literally). Two maps as they were saved before the fix are the fixtures
// (tests/fixtures/t1556/*-cramped.bpmn).
//
//   S0 the fixtures hold the defect as saved: 4 and 3 ids have no room at their place under the box (the measure sees
//      it). Judged at the id's HOME place (centred under its box) against its stack-mates, as are S1, S2, S4 and S8,
//      because of S9:
//   S9 as saved, before any Clean layout, no id is DRAWN under another step's box: a covered id stands beside its
//      step (the caption rule; it also holds for a neighbour that is not part of the stack, and for a map nobody
//      cleans)
//   S1 one Clean layout at each stack setting (compact, auto, roomy) leaves no id under another step's box, and
//      stacked steps at least 16 px apart (compact 16, auto 18, roomy 28 on the audit map, where there is room)
//   S2 a stack that cannot take its pitch (the ladder map: an end event right below it) still ends with every id
//      whole, in ONE press: a second Clean layout moves nothing
//   S3 a stack that already has room is left where it is (the same map cleaned twice at roomy, then at auto: unmoved)
//   S4 the room is kept when ids are switched off during the layout: switched on afterwards, none is covered
//   S5 one undo puts everything back: positions and lane heights as before the Clean
//   S7 the flows keep their own lines (review round 1, finding 1): after Clean layout at auto the five flows into the
//      audit map's join arrive on five different points, and no two flow ends of any step share a point. At 20 px
//      the router snapped a second flow onto the join's centre line (T-1558), which is why auto is 18
//   S8 a stacked step's id stays clear of its lane's border (finding 2): after Clean layout every stacked step's id
//      stands at least 2 px above its lane's bottom line, on the three maps (inception-lifecycle's frw_4_complete came
//      to stand on the line; the lane fit now gives a stack member the room it has toward the next step)
//   S6 the measure sees type tags too: Greenfield's sample opens with none covered (T-1557: its lanes are as tall as
//      the file drew them); with two steps put under the boxes above, as 0.55.0-be.1 opened it, their two type tags
//      (⟨task⟩) are covered, and one Clean layout leaves none
// Teeth: T1556_SRC=<dist 0.55.0-be.1> fails S9, S1 (compact, auto), S2, S4 and S8. The version reviewed in round 1
// (auto 20, no room toward the lane line) fails S1, S7 and S8.
import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1556_SRC || join(ROOT, 'src', 'aef-workflow-designer.html');
const AUDIT = readFileSync(join(ROOT, 'tests/fixtures/t1556/audit-process-cramped.bpmn'), 'utf8');
const LADDER = readFileSync(join(ROOT, 'tests/fixtures/t1556/error-escalation-ladder-cramped.bpmn'), 'utf8');
const INCEPTION = readFileSync(join(ROOT, 'tests/fixtures/t1556/inception-lifecycle-cramped.bpmn'), 'utf8');
const GREENFIELD = readFileSync(join(ROOT, 'tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

// in-page: ids (and foreign-type tags) under another step's box, in the canvas's own coordinates; and the smallest
// vertical gap between two steps that share a column
const HELPERS = `window.__t1556 = {
  covered: function(){ var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('#canvas text.node-id-badge, #canvas text.node-foreign-tag'), function(t){
      if (t.closest('#g-sticky-lanes')) return; var b = t.getBBox(); if (!b.width) return;
      var g = t.closest('g[data-id]'), own = t.getAttribute('data-nl') || (g && g.getAttribute('data-id'));
      state.nodes.forEach(function(n){ if (n.id === own || n.uid === own) return; var d = dims(n);
        var ox = Math.min(b.x + b.width - 0.5, n.x + d.w) - Math.max(b.x + 0.5, n.x), oy = Math.min(b.y + b.height - 0.5, n.y + d.h) - Math.max(b.y + 0.5, n.y);
        if (ox > 0 && oy > 0) out.push(t.textContent + ' under ' + n.id); }); });
    return out; },
  // the same, for each task's id at its HOME place (centred under its own box), wherever it is drawn now, against the
  // other steps of its own stack: since the caption rule (an id under another step's box looks for a clear place) a
  // cramped stack no longer SHOWS covered ids, so the spacing legs judge the place the id has when nothing is in its
  // way. Only stack-mates: the spacing is the stack's rule; toward any other neighbour (the ladder's end event 10 px
  // under step D) the caption rule alone keeps the id readable (S9, and leg 8 of the label-clearance check)
  coveredHome: function(){ var out = [], stackOf = {};
    state.lanes.forEach(function(l){ branchStacksInLane(l.id).forEach(function(st, k){ st.forEach(function(n){ stackOf[n.id] = l.id + '#' + k; }); }); });
    Array.prototype.forEach.call(document.querySelectorAll('#canvas text.node-id-badge'), function(t){
      if (t.closest('#g-sticky-lanes')) return; var b = t.getBBox(); if (!b.width) return;
      var g = t.closest('g[data-id]'), own = t.getAttribute('data-nl') || (g && g.getAttribute('data-id'));
      var me = state.nodes.find(function(n){ return n.id === own || n.uid === own; }) ||
               state.nodes.find(function(n){ return displayIdOf(n) === t.textContent; });   // a task's id carries no link to its step
      // a gateway's or an event's id stands under its name, which has rules of its own: tasks only
      if (!me || /Event$|Gateway$|^linkEvent|^event/.test(me.type)) return;
      var md = dims(me), x1 = me.x + md.w / 2 - b.width / 2, y1 = b.y + (me.y + md.h + 12 - (+t.getAttribute('y')));
      state.nodes.forEach(function(n){ if (n === me || !stackOf[me.id] || stackOf[n.id] !== stackOf[me.id]) return; var d = dims(n);
        var ox = Math.min(x1 + b.width - 0.5, n.x + d.w) - Math.max(x1 + 0.5, n.x), oy = Math.min(y1 + b.height - 0.5, n.y + d.h) - Math.max(y1 + 0.5, n.y);
        if (ox > 0 && oy > 0) out.push(t.textContent + ' under ' + n.id); }); });
    return out; },
  ids: function(){ return document.querySelectorAll('#canvas text.node-id-badge').length; },
  gaps: function(ids){ var ns = ids.map(function(i){ return state.nodes.find(function(n){ return n.id === i; }); }).sort(function(a, b){ return a.y - b.y; }), g = [];
    for (var i = 1; i < ns.length; i++) g.push(Math.round((ns[i].y - (ns[i - 1].y + dims(ns[i - 1]).h)) * 10) / 10);
    return g; },
  snap: function(){ return JSON.stringify([state.nodes.map(function(n){ return [n.id, Math.round(n.x * 100) / 100, Math.round(n.y * 100) / 100]; }), state.lanes.map(function(l){ return [l.id, l.height]; })]); },
  pitch: function(p){ viewPrefs.branchPitch = p; return viewPrefs.branchPitch; },
  // flow ends: how many arrive at one node, on how many different points; and ends of one node sharing a point
  ends: function(target){ var at = {}, all = {}, dup = 0, n = 0;
    state.edges.forEach(function(e){ var p = document.querySelector('#canvas g.edge[data-id="' + e.id + '"] path.edge-path'); if (!p) return;
      var pl = polylineFromPath(p.getAttribute('d')), a = pl[0], b = pl[pl.length - 1];
      [e.source + '>' + Math.round(a.x) + ',' + Math.round(a.y), e.target + '<' + Math.round(b.x) + ',' + Math.round(b.y)].forEach(function(k){ all[k] = (all[k] || 0) + 1; });
      if (e.target === target) { n++; at[Math.round(b.x) + ',' + Math.round(b.y * 10) / 10] = 1; } });
    Object.keys(all).forEach(function(k){ if (all[k] > 1) dup += all[k] - 1; });
    return { flows: n, points: Object.keys(at).length, shared: dup }; },
  // the clearance of each STACKED step's id to its own lane's bottom line (the id's step found by position: the box
  // right above the text), smallest first. Ids of other steps are the lane fit's own rule (T-1559) and not judged
  idClear: function(){ var out = [], inStack = {};
    state.lanes.forEach(function(l){ branchStacksInLane(l.id).forEach(function(st){ st.forEach(function(n){ inStack[n.id] = 1; }); }); });
    Array.prototype.forEach.call(document.querySelectorAll('#canvas text.node-id-badge'), function(t){ if (t.closest('#g-sticky-lanes')) return; var b = t.getBBox(); if (!b.width) return;
      var cx = b.x + b.width / 2;
      var n = state.nodes.filter(function(n){ var d = dims(n); return cx > n.x - 20 && cx < n.x + d.w + 60 && b.y >= n.y + d.h - 2 && b.y < n.y + d.h + 34; })
        .sort(function(p, q){ return (b.y - (p.y + dims(p).h)) - (b.y - (q.y + dims(q).h)); })[0];
      if (!n || !inStack[n.id]) return;
      out.push([Math.round((laneTop(n.lane) + findLane(n.lane).height - (b.y + b.height)) * 10) / 10, t.textContent]); });
    return out.sort(function(a, b){ return a[0] - b[0]; }); }
}; true`;
const AUDIT_STACK = ['n_compliance', 'n_traceability', 'n_discovery', 'n_enforcement', 'n_learning'];
const LADDER_STACK = ['n_a', 'n_b', 'n_c', 'n_d'];

const doc = mkdtempSync(join(tmpdir(), 't1556-doc-'));
copyFileSync(SRC, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
let br = null, cl = null, udd = null;
try {
  for (let k = 0; k < 100; k++) { try { await fetch(`http://127.0.0.1:${port}/designer.html`); break; } catch { await sleep(100); } }
  udd = makeProfileDir('t1556-');
  br = spawn(findBrowser(), ['--headless=new', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--window-size=1440,900',
    '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  registerChrome(udd, br);
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 90000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  // a fresh page with empty storage, the map opened as File > Open does, at the given stack setting
  const open = async (xml, pitch = 'auto') => {
    for (const pass of [0, 1]) {
      await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html` });
      for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(100); }
      if (!pass) await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return true; })()`);
    }
    await ev(HELPERS);
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); __t1556.pitch(${JSON.stringify(pitch)}); return true; })(${JSON.stringify(xml)})`);
  };

  // S0
  await open(AUDIT); const a0 = await ev(`__t1556.coveredHome()`), a0d = await ev(`__t1556.covered()`), aIds = await ev(`__t1556.ids()`);
  await open(LADDER); const l0 = await ev(`__t1556.coveredHome()`), l0d = await ev(`__t1556.covered()`);
  leg(a0d.length === 0 && l0d.length === 0 && aIds >= 10, 'S9 as saved, before any Clean layout, no id is DRAWN under another step\'s box: the covered ones stand beside their step',
    `audit drawn under a box ${a0d.length} (${a0d.join('; ')}); ladder ${l0d.length} (${l0d.join('; ')})`);
  leg(a0.length === 4 && l0.length === 3 && aIds >= 10, 'S0 the fixtures hold the defect as saved: 4 and 3 ids have no room at their place under the box, the next step of their stack is in it',
    `audit ${a0.length} of ${aIds} ids (${a0.join('; ')}); ladder ${l0.length} (${l0.join('; ')})`);

  // S1
  const s1 = {};
  for (const p of ['compact', 'auto', 'roomy']) {
    await open(AUDIT, p);
    const moved = await ev(`cleanLayout()`);
    s1[p] = { moved, covered: (await ev(`__t1556.covered()`)).concat(await ev(`__t1556.coveredHome()`)), gaps: await ev(`__t1556.gaps(${JSON.stringify(AUDIT_STACK)})`) };
  }
  const want = { compact: 16, auto: 18, roomy: 28 };
  leg(Object.entries(s1).every(([p, r]) => r.covered.length === 0 && r.moved > 0 && r.gaps.length === 4 && r.gaps.every(g => Math.abs(g - want[p]) < 0.6)),
    'S1 one Clean layout at compact, auto and roomy leaves no id under another step, the stack 16, 18 and 28 px apart',
    Object.entries(s1).map(([p, r]) => `${p}: covered ${r.covered.length}, gaps ${r.gaps.join('/')}`).join(' | '));

  // S2
  await open(LADDER);
  const m1 = await ev(`cleanLayout()`), c1 = (await ev(`__t1556.covered()`)).concat(await ev(`__t1556.coveredHome()`)), g1 = await ev(`__t1556.gaps(${JSON.stringify(LADDER_STACK)})`);
  const snap1 = await ev(`__t1556.snap()`), m2 = await ev(`cleanLayout()`), snap2 = await ev(`__t1556.snap()`);
  leg(m1 > 0 && c1.length === 0 && g1.every(g => g >= 15.5) && m2 === 0 && snap1 === snap2,
    'S2 a stack with an end event right below it ends with every id whole in ONE press: a second Clean layout moves nothing',
    `first moved ${m1}, covered ${c1.length} (${c1.join('; ')}), gaps ${g1.join('/')}; second moved ${m2}, same positions ${snap1 === snap2}`);

  // S3
  await open(AUDIT, 'roomy');
  await ev(`cleanLayout()`); const roomy = await ev(`__t1556.snap()`);
  await ev(`__t1556.pitch('auto')`); const m3 = await ev(`cleanLayout()`), after3 = await ev(`__t1556.snap()`);
  leg(m3 === 0 && roomy === after3, 'S3 a stack that already has room is left where it is (cleaned at roomy, then at auto: unmoved)', `moved ${m3}, same ${roomy === after3}`);

  // S4
  await open(AUDIT);
  await ev(`(function(){ labelPrefs.showIds = false; renderAll(); return true; })()`);
  const hidden = await ev(`__t1556.ids()`);
  await ev(`cleanLayout()`);
  await ev(`(function(){ labelPrefs.showIds = true; renderAll(); return true; })()`);
  const c4 = (await ev(`__t1556.covered()`)).concat(await ev(`__t1556.coveredHome()`)), shown = await ev(`__t1556.ids()`);
  leg(hidden === 0 && shown >= 10 && c4.length === 0, 'S4 the room is kept when ids are off during the layout: switched on afterwards, none is covered',
    `ids drawn while off ${hidden}, after ${shown}; covered ${c4.length} (${c4.join('; ')})`);

  // S5
  await open(LADDER);
  const before5 = await ev(`__t1556.snap()`);
  await ev(`cleanLayout()`);
  const undone = await ev(`(function(){ return typeof undoTidy === 'function' ? undoTidy() : null; })()`), back5 = await ev(`__t1556.snap()`);
  leg(undone === true && before5 === back5, 'S5 one undo puts everything back: positions and lane heights as before the Clean', `undoTidy ${undone}, same ${before5 === back5}`);

  // S7, S8
  await open(AUDIT);
  await ev(`cleanLayout()`);
  const e7 = await ev(`__t1556.ends('n_join')`);
  const clear = { audit: await ev(`__t1556.idClear()`) };
  await open(LADDER); await ev(`cleanLayout()`); clear.ladder = await ev(`__t1556.idClear()`);
  await open(INCEPTION); const i0 = await ev(`__t1556.coveredHome()`); await ev(`cleanLayout()`);
  clear.inception = await ev(`__t1556.idClear()`); const i1 = (await ev(`__t1556.covered()`)).concat(await ev(`__t1556.coveredHome()`));
  leg(e7.flows === 5 && e7.points === 5 && e7.shared === 0, 'S7 after Clean layout the five flows into the audit map\'s join arrive on five different points, and no two flow ends of a step share a point',
    `flows ${e7.flows}, points ${e7.points}, shared ends on the map ${e7.shared}`);
  leg(i0.length === 2 && i1.length === 0 && Object.values(clear).every(a => a.length >= 3 && a[0][0] >= 2),
    'S8 after Clean layout every stacked step\'s id stands at least 2 px above its lane\'s bottom line (audit, ladder, inception); inception\'s two covered ids are whole',
    `inception covered ${i0.length} -> ${i1.length}; lowest stacked id: ` + Object.entries(clear).map(([m, a]) => `${m} ${a.length ? a[0][1] + ' ' + a[0][0] + ' px' : 'none measured'} (${a.length} ids)`).join(', '));

  // S6 (since T-1557 the sample opens with its lanes as tall as the file drew them, so nothing is covered as opened;
  // the measure's witness is the two steps put where 0.55.0-be.1 put them)
  await open(GREENFIELD);
  const g0 = await ev(`__t1556.covered()`);
  const gW = await ev(`(function(){ state.nodes.forEach(function(n){ if (/^Open VO|^Verkooporder compleet/.test(n.name || '')) n.y = 355; }); renderAll(); return __t1556.covered(); })()`);
  await ev(`cleanLayout()`);
  const g1c = await ev(`__t1556.covered()`);
  leg(g0.length === 0 && gW.length === 2 && gW.every(h => /^.task. under /.test(h)) && g1c.length === 0,
    'S6 the measure sees type tags: Greenfield\'s sample opens with none covered; with two steps put under the boxes above, their two type tags (⟨task⟩) are covered, and one Clean layout leaves none',
    `as opened ${g0.length}; steps put under ${gW.length} (${gW.join('; ')}); after Clean ${g1c.length}`);
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 400));
} finally {
  try { cl && cl.close(); } catch {}
  if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch {} await Promise.race([d, sleep(3000)]); }
  py.kill('SIGKILL');
  if (udd) removeProfileDir(udd);
  try { rmSync(doc, { recursive: true, force: true }); } catch {}
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
