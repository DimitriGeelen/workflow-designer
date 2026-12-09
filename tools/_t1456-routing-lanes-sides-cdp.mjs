// T-1456 — routing: a flow between two steps of one lane stays in that lane, and an incoming end does not sit on top of
// an outgoing start (Greenfield item 6). Measured on the DRAWN paths (g.edge[data-id] > path.edge-path), headless
// Chromium over CDP.
//
//   F1 [Greenfield fixture, 1024/1440/1920] the 'wel' flow (gateway Redesign -> Opportunity/Solution, both in Tacton)
//      has every point inside lane Tacton
//   F2 [same] its arrowhead end on Opportunity/Solution is on another side than that step's outgoing starts, or >= 12 px
//      from each of them
//   F3 [same] T-1457 (Greenfield 7): at Productieorder the incoming and outgoing ends are on different sides or >= 12 px
//      apart, and the incoming flow (straight down from Verkooporder compleet) stays one straight segment
//   C1 [24 corpus maps + the fixture, 1440] L = automatically routed same-lane flows outside their lane although a bar
//      inside it cuts no step; S = incoming ends within 8 px of an outgoing start on the same side of one step: both
//      0. Flows that leave for a reason (a route the author set; a lane where every bar cuts a step) are listed.
//   C2 [same] T-1459: no flow is drawn through its own source or target (more than 1 px of the drawn path inside the
//      step's own shape). The box hid that part of the line and the arrowhead with it: 'dry-run' (upgrade-process),
//      'agent remediates' and one unnamed flow (task-gate), 'worth codifying' and 'defer' (error-escalation-ladder)
//   C3 [error-escalation-ladder] T-1459: nothing is written. 'worth codifying' keeps its stored bottom port and bends
//      (in the model and in the saved XML), is drawn into the step's left side, the routing panel says so, and once
//      the gateway stands below the step the flow enters the bottom side again
// Teeth: T1456_EDITOR=<the 0.44.0 designer> fails F1/F2 (and C1 where the corpus had the faults);
// T1456_EDITOR=<the 0.55.0-be.1 designer> fails C2 (5 flows) and C3.
//   C4 [same] T-1558: no two flow ends of one step on one point (three pairs before: fabric-blast-radius,
//      tier0-escalation, verification-gate); the designer before T-1558 fails it
import { readFileSync, mkdirSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1456_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const RENDERED = join(ROOT, 'examples', 'aef-processes', 'rendered');
const FIXTURE = join(ROOT, 'tests', 'fixtures', 'greenfield', 'nooteboom-offerte-tot-order-with-notes.bpmn');
const CORPUS = process.env.T1456_MAPS ? process.env.T1456_MAPS.split(',') : readdirSync(RENDERED).filter(f => f.endsWith('.bpmn')).sort();
const REPORT = !!process.env.T1456_REPORT;
// Known faults of ANOTHER class, each with its own task: listed by the leg, not counted. Remove an entry when its task
// lands (the leg then counts it again). 'map|flow name' -> task.
const KNOWN = {};   // 'upgrade-process|dry-run' (T-1459) was here until T-1459 landed
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const doc = mkdtempSync(join(tmpdir(), 't1456-doc-'));
copyFileSync(EDITOR, join(doc, 'designer.html'));
mkdirSync(join(doc, 'rendered'));
for (const m of CORPUS) copyFileSync(join(RENDERED, m), join(doc, 'rendered', m));
copyFileSync(FIXTURE, join(doc, 'rendered', 'greenfield.bpmn'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
// T-1456: one browser per map load. On the pool, the third large page loaded in ONE tab stopped answering at
// 1920 (twice, both workers) and did not even answer Debugger.pause, which interrupts any running script (proven
// here on a deliberate hang): the page process itself was gone or blocked, not our code looping. A fresh browser per
// load keeps every measure independent of the ones before it; a reported crash is named (Inspector.targetCrashed).
let br = null, cl = null, udd = null;
const profiles = [];
const dialogs = [], crashes = [];
let paused = null, step = 'start';
// In the page: every flow's drawn polyline, its ends' sides, lane bounds; the two counts and the 'wel' details.
const MEASURE = `(function(){
  const laneOf = id => state.lanes.find(l => l.id === id);
  const bounds = l => ({ top: laneTop(l.id), bot: laneTop(l.id) + l.height });
  const node = id => state.nodes.find(n => n.id === id);
  const sideOf = (n, p) => { const d = dims(n), t = 2.5;
    if (Math.abs(p.x - n.x) <= t) return 'left'; if (Math.abs(p.x - (n.x + d.w)) <= t) return 'right';
    if (Math.abs(p.y - n.y) <= t) return 'top'; if (Math.abs(p.y - (n.y + d.h)) <= t) return 'bottom';
    const cx = n.x + d.w / 2, cy = n.y + d.h / 2; const dx = (p.x - cx) / d.w, dy = (p.y - cy) / d.h;   // diamonds, circles
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'bottom' : 'top'); };
  const flows = [];
  for (const g of document.querySelectorAll('#g-edges g.edge[data-id]')) {
    const e = state.edges.find(x => x.id === g.dataset.id), p = g.querySelector('path.edge-path');
    if (!e || !p) continue;
    const s = node(e.source), t = node(e.target); if (!s || !t) continue;
    const pl = polylineFromPath(p.getAttribute('d')); if (pl.length < 2) continue;
    flows.push({ id: e.id, name: e.name || '', s, t, pl, a: pl[0], b: pl[pl.length - 1], sa: sideOf(s, pl[0]), sb: sideOf(t, pl[pl.length - 1]) });
  }
  // L counts a flow that leaves its lane although it need not: it is routed automatically (no route of the author's:
  // waypoints, routing hints or a detour height) and some bar height inside the lane cuts no step (the router's own
  // loopPathCrossings over the lane's heights, 4 px apart). Excused cases are listed, never hidden.
  const L = [], excused = [];
  for (const f of flows) {
    if (f.s.lane && f.s.lane === f.t.lane && laneOf(f.s.lane)) {
      const b = bounds(laneOf(f.s.lane));
      const out = f.pl.filter(q => q.y < b.top - 1 || q.y > b.bot + 1);
      if (!out.length) continue;
      const e = state.edges.find(x => x.id === f.id);
      const what = f.id + ' ' + (f.name || f.s.name + '->' + f.t.name).slice(0, 40) + ' y ' + out.map(q => Math.round(q.y)).join(',') + ' lane ' + Math.round(b.top) + '-' + Math.round(b.bot);
      const authored = (e.waypoints && e.waypoints.length) || (e.routingHints && Object.keys(e.routingHints).length) || typeof e.detourY === 'number';
      if (authored) { excused.push(what + ' (route set by the author)'); continue; }
      let clear = false;
      if (f.pl.length >= 4) for (let y = b.top + 4; y <= b.bot - 4 && !clear; y += 4) clear = loopPathCrossings(f.pl[1], f.pl[f.pl.length - 2], y, f.s, f.t) === 0;
      if (!clear) { excused.push(what + ' (every bar inside the lane cuts a step)'); continue; }
      L.push({ what, name: f.name || '' });
    }
  }
  const S = [];
  for (const f of flows) for (const o of flows) {
    if (o === f || o.s.id !== f.t.id || o.sa !== f.sb) continue;   // f ends where o starts, same side
    const d = Math.hypot(f.b.x - o.a.x, f.b.y - o.a.y);
    if (d < 8) S.push(f.t.name.slice(0, 30) + ' ' + f.sb + ': in ' + (f.name || f.id) + ' / out ' + (o.name || o.id) + ' ' + d.toFixed(1) + ' px');
  }
  const wel = flows.find(f => f.name === 'wel');
  let welInfo = null;
  if (wel) {
    const b = bounds(laneOf(wel.t.lane));
    const outs = flows.filter(o => o.s.id === wel.t.id);
    welInfo = { lane: laneOf(wel.t.lane).name, top: Math.round(b.top), bot: Math.round(b.bot), ys: wel.pl.map(q => Math.round(q.y)),
      inside: wel.pl.every(q => q.y >= b.top - 1 && q.y <= b.bot + 1), end: [Math.round(wel.b.x), Math.round(wel.b.y), wel.sb],
      outs: outs.map(o => ({ side: o.sa, at: [Math.round(o.a.x), Math.round(o.a.y)], d: Math.round(Math.hypot(wel.b.x - o.a.x, wel.b.y - o.a.y) * 10) / 10 })) };
  }
  // T-1457: Productieorder (lane NAV): its incoming and outgoing ends, and whether the incoming flow is straight
  const prodNode = state.nodes.find(n => /^Productieorder/.test(n.name || ''));
  let prod = null;
  if (prodNode) {
    const ins = flows.filter(f => f.t.id === prodNode.id), outs = flows.filter(f => f.s.id === prodNode.id);
    prod = { ins: ins.map(f => ({ side: f.sb, at: [Math.round(f.b.x), Math.round(f.b.y)], pts: f.pl.length })),
             outs: outs.map(f => ({ side: f.sa, at: [Math.round(f.a.x), Math.round(f.a.y)] })),
             minGap: Math.min(Infinity, ...ins.flatMap(i => outs.filter(o => o.sa === i.sb).map(o => Math.hypot(i.b.x - o.a.x, i.b.y - o.a.y)))) };
  }
  // T-1459: O counts a flow drawn THROUGH its own source or target (the box hides that part of the line, and the
  // arrowhead with it). The length of the drawn path inside the step's own shape, 2 px in from its outline (a flow
  // ends ON the outline, and a line past the corner of a gateway's box is not through the gateway): over 1 px counts.
  // The waypoints of a hand-routed flow are the author's and are listed, not counted.
  const O = [], authoredO = [];
  const insideLen = (n, pl) => { const d = dims(n), cx = n.x + d.w / 2, cy = n.y + d.h / 2, hw = d.w / 2 - 2, hh = d.h / 2 - 2;
    const kind = /Gateway$/.test(n.type) ? 'diamond' : /Event$/.test(n.type) ? 'circle' : 'box';
    const inside = (x, y) => { const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
      return kind === 'diamond' ? dx / hw + dy / hh < 1 : kind === 'circle' ? Math.hypot(dx, dy) < hw : dx < hw && dy < hh; };
    let len = 0;
    for (let i = 0; i < pl.length - 1; i++) { const a = pl[i], b = pl[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(1, Math.ceil(L));
      for (let j = 0; j < k; j++) { const t = (j + 0.5) / k; if (inside(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) len += L / k; } }
    return len; };
  for (const f of flows) {
    if (f.s === f.t) continue;
    const ls = insideLen(f.s, f.pl), lt = insideLen(f.t, f.pl);
    if (ls <= 1 && lt <= 1) continue;
    const e = state.edges.find(x => x.id === f.id);
    const what = f.id + ' ' + (f.name || f.s.name + '->' + f.t.name).slice(0, 40) + ': ' + [ls > 1 ? Math.round(ls) + ' px inside its source' : '', lt > 1 ? Math.round(lt) + ' px inside its target' : ''].filter(Boolean).join(', ');
    if (e.waypoints && e.waypoints.length) authoredO.push(what + ' (waypoints set by the author)'); else O.push(what);
  }
  // T-1558: P counts two flow ends of one step on one point (rounded to the pixel), whatever their roles
  const P = [], seenEnd = {};
  for (const f of flows) for (const [n, q] of [[f.s, f.a], [f.t, f.b]]) {
    const k = n.id + '@' + Math.round(q.x) + ',' + Math.round(q.y);
    if (seenEnd[k]) P.push(n.id + ' ' + seenEnd[k] + '+' + f.id + ' at ' + Math.round(q.x) + ',' + Math.round(q.y)); else seenEnd[k] = f.id;
  }
  return { L, S, O, P, authoredO, excused, wel: welInfo, prod, flows: flows.length };
})()`;
// T-1257: removeProfileDir also removes Chrome's own per-launch org.chromium.Chromium.* dir (found through the
// profile's SingletonSocket link); a plain rmSync of the profile left one behind per load (_t1257 red, 2026-11-20).
const stopBrowser = async () => {
  try { cl && cl.close(); } catch (_) {}
  if (br) { const dead = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch (_) {} await Promise.race([dead, sleep(3000)]); }
  if (udd) removeProfileDir(udd);
  cl = null; br = null; udd = null;
};
const startBrowser = async W => {
  await stopBrowser();
  udd = makeProfileDir('t1456-'); profiles.push(udd);   // a fresh profile: no storage carried over either
  br = spawn(chrome, ['--headless=new', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', `--window-size=${W},900`, '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let i = 0; i < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; i++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  // T-1395's rule: a JavaScript dialog blocks every Runtime.evaluate until answered: accept it at once, and NAME it.
  const c = cdp(await pageWsUrl(dp), { cmdMs: 60000, onEvent: m => {
    if (m.method === 'Page.javascriptDialogOpening') { dialogs.push(`${m.params.type}: ${String(m.params.message).slice(0, 160)}`); c.cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    if (m.method === 'Inspector.targetCrashed') crashes.push(step);
    if (m.method === 'Debugger.paused') paused = m.params; } });
  await c.ready;
  await c.cmd('Page.enable'); await c.cmd('Runtime.enable'); await c.cmd('Inspector.enable').catch(() => {}); await c.cmd('Debugger.enable');
  cl = c;
};
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const open = async (map, W) => {
    step = `open ${map} @${W}`;
    await startBrowser(W);
    await cl.cmd('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: false });
    await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html?load=rendered/${map}` });
    // T-1577: wait for the ?load map to be ADOPTED (window._deepLinkSettled), not for _appReady plus nodes: the starter
    // map has nodes too, so under load this measured the starter map and named it after the requested one
    // (2026-12-07 and 2026-12-09: "task-gate"/"inception-review: n_95967300 ... at 548,482", a node in no corpus map).
    let settled = null;
    for (let i = 0; i < (+process.env.CDP_READY_MS || 22500) / 150; i++) {
      settled = await ev(`typeof _appReady!=='undefined'&&_appReady===true&&state.nodes.length>0?(window._deepLinkSettled||null):null`).catch(() => null);
      if (settled) break; await sleep(150);
    }
    if (settled !== 'adopted') throw new Error(`editor not ready: ${map} was not adopted from ?load (_deepLinkSettled=${settled})`);
    await sleep(500);
    step = `measure ${map} @${W}`;
    return ev(MEASURE);
  };
  for (const W of [1024, 1440, 1920]) {
    const m = await open('greenfield.bpmn', W);
    const w = m.wel;
    leg(!!w && w.inside, `F1 [greenfield @${W}] the 'wel' loop stays inside lane ${w ? w.lane : '?'} (${w ? w.top + '-' + w.bot : '?'})`, w ? `ys ${w.ys.join(',')}` : 'no flow named wel');
    const clear = !!w && w.outs.every(o => o.side !== w.end[2] || o.d >= 12);
    leg(clear, `F2 [greenfield @${W}] its arrowhead on Opportunity/Solution is on another side than the step's outgoing starts, or >= 12 px from them`,
        w ? `end ${w.end.join(' ')}; outgoing ${w.outs.map(o => o.side + ' ' + o.at.join(',') + ' (' + o.d + ' px)').join('; ')}` : '');
    const p = m.prod;   // T-1457 (Greenfield 7)
    leg(!!p && p.ins.length > 0 && p.outs.length > 0 && p.minGap >= 12 && p.ins.every(i => i.pts === 2),
        `F3 [greenfield @${W}] at Productieorder the incoming and outgoing ends are on different sides or >= 12 px apart, and the incoming flow stays straight (T-1457)`,
        p ? `in ${p.ins.map(i => i.side + ' ' + i.at.join(',') + ' (' + i.pts + ' points)').join('; ')}; out ${p.outs.map(o => o.side + ' ' + o.at.join(',')).join('; ')}; nearest same-side gap ${Number.isFinite(p.minGap) ? p.minGap.toFixed(1) + ' px' : 'none (different sides)'}` : 'no step Productieorder');
  }
  let Lsum = 0, Ssum = 0, flowsSum = 0; const per = [], exc = [], own = [], ownAuth = [], same = [];
  for (const map of [...CORPUS, 'greenfield.bpmn']) {
    const m = await open(map, 1440);
    const tag = map.replace('.bpmn', '');
    const known = m.L.filter(x => KNOWN[tag + '|' + x.name]);
    m.L = m.L.filter(x => !KNOWN[tag + '|' + x.name]).map(x => x.what);
    for (const x of known) exc.push(tag + ': ' + x.what + ' (known: ' + KNOWN[tag + '|' + x.name] + ')');
    Lsum += m.L.length; Ssum += m.S.length; for (const x of m.excused) exc.push(tag + ': ' + x);
    flowsSum += m.flows; for (const x of m.O) own.push(tag + ': ' + x); for (const x of m.authoredO) ownAuth.push(tag + ': ' + x);
    for (const x of m.P) same.push(tag + ': ' + x);
    if (m.L.length || m.S.length) per.push(`${map.replace('.bpmn', '')} L${m.L.length} S${m.S.length}`);
    if (REPORT) for (const x of [...m.L.map(v => 'L ' + v), ...m.S.map(v => 'S ' + v)]) console.log(`      ${map}: ${x}`);
  }
  leg(Lsum === 0 && Ssum === 0, `C1 [${CORPUS.length} corpus maps + the fixture @1440] no same-lane flow leaves its lane (L), no incoming end within 8 px of an outgoing start on one side (S)`,
      `L ${Lsum}, S ${Ssum}${per.length ? ': ' + per.join('; ') : ''}; leaving the lane excused: ${exc.length ? exc.join(' | ') : 'none'}`);
  leg(own.length === 0 && flowsSum > 300, `C2 [${CORPUS.length} corpus maps + the fixture @1440] no flow is drawn through its own source or target (T-1459)`,
      `${own.length} of ${flowsSum} flows${own.length ? ': ' + own.slice(0, 6).join(' | ') + (own.length > 6 ? ` … (+${own.length - 6})` : '') : ''}${ownAuth.length ? '; hand-routed, listed: ' + ownAuth.join(' | ') : ''}`);
  leg(same.length === 0, `C4 [${CORPUS.length} corpus maps + the fixture @1440] no two flow ends of one step share a point (T-1558)`,
      same.length ? same.slice(0, 5).join(' | ') : `0 of ${flowsSum} flows`);
  // C3 (T-1459): what is stored stays stored, the panel says what is drawn, and the stored port applies again
  if (CORPUS.includes('error-escalation-ladder.bpmn')) {
    await open('error-escalation-ladder.bpmn', 1440);
    step = 'C3';
    const c3 = await ev(`(function(){
      const e = state.edges.find(x => x.name && x.name.indexOf('worth codifying') === 0), t = state.nodes.find(n => n.id === e.target), s = state.nodes.find(n => n.id === e.source);
      const end = () => { const pl = polylineFromPath(document.querySelector('#g-edges g.edge[data-id="' + e.id + '"] path.edge-path').getAttribute('d')), b = pl[pl.length - 1], d = dims(t);
        return Math.abs(b.x - t.x) < 1 ? 'left' : Math.abs(b.y - (t.y + d.h)) < 1 ? 'bottom' : Math.abs(b.y - t.y) < 1 ? 'top' : Math.abs(b.x - (t.x + d.w)) < 1 ? 'right' : 'none'; };
      const xml0 = buildBpmnXml(state);
      const out = { port: e.targetPort, bends: Object.keys(e.routingHints || {}).length, end0: end(), stored: xml0.indexOf('<aef:anchors targetPort="S"') >= 0 };
      onEdgeClick(e);
      const note = document.querySelector('[data-own-sides]');
      out.note = note ? note.textContent : ''; out.noteSides = note ? note.getAttribute('data-own-sides') : '';
      // the gateway moved below the step, and the end event that stood right under the step moved out of the way:
      // the flow can come up into the step's bottom side, as stored
      const below = state.nodes.find(n => n !== t && n !== s && n.x < t.x + dims(t).w && n.x + dims(n).w > t.x && n.y > t.y && n.y < t.y + dims(t).h + 40);
      if (below) below.x = t.x + dims(t).w + 200;
      s.y = t.y + dims(t).h + 120; delete e.routingHints; renderAll();
      out.end1 = end(); out.own1 = typeof _edgeOwnSides !== 'undefined' && _edgeOwnSides.has(e.id);
      onEdgeClick(e); out.note1 = !!document.querySelector('[data-own-sides]');
      return out; })()`);
    leg(c3.port === 'S' && c3.bends === 2 && c3.stored && c3.end0 === 'left' && c3.noteSides.length === 2 && /would run through its own step/.test(c3.note) && c3.end1 === 'bottom' && !c3.own1 && !c3.note1,
        `C3 [error-escalation-ladder @1440] 'worth codifying' keeps its stored bottom port and bends, is drawn into the step's left side with a line in the panel saying so, and enters the bottom again once its route is clear`,
        `stored port ${c3.port}, bends ${c3.bends}, in the saved XML ${c3.stored}; drawn end ${c3.end0}; panel: "${c3.note.slice(0, 60)}…"; gateway moved below: end ${c3.end1}, panel line ${c3.note1}`);
  }
} catch (e) {
  leg(false, 'harness error', `${String(e && e.message || e).slice(0, 300)} (during: ${step})`);
  // A page that stopped answering: pause its JavaScript and print where it is (our code or the browser's).
  if (/CDP TIMEOUT/.test(String(e && e.message)) && cl) {
    try {
      await cl.cmd('Debugger.pause');   // enabled at the start: enabling it needs the busy main thread
      for (let i = 0; i < 100 && !paused; i++) await sleep(100);
      console.log(paused ? 'STACK of the page that stopped answering: ' + paused.callFrames.slice(0, 10).map(f => `${f.functionName || '(anon)'}:${f.location.lineNumber + 1}`).join(' < ')
                         : 'STACK: the page did not pause within 10 s (not busy in JavaScript: stuck in layout, paint or the browser)');
    } catch (e2) { console.log('STACK: could not pause the page: ' + String(e2 && e2.message || e2).slice(0, 160)); }
  }
} finally {
  await stopBrowser(); py.kill('SIGKILL');
  for (const d of profiles) removeProfileDir(d);
  try { rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  if (crashes.length) console.log(`NOTE  the page process crashed during: ${crashes.join(' | ')}`);
  if (dialogs.length) console.log(`NOTE  ${dialogs.length} JavaScript dialog(s) opened and were accepted: ${dialogs.join(' | ')}`);
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
