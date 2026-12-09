#!/usr/bin/env node
// _t1559-ids-off-lane-lines-cdp.mjs — T-1559: no step's id, and no event's or gateway's name block, has a lane's line
// running through it.
//
// Clean layout's lane fit leaves the lowest task in a lane 12 px above the lane's line and its id needs about 15, so the
// line ran through the id (inception-lifecycle agt_1_file, agt_2_conduct: 3 px over); the caption pass only moved a
// caption that a flow, a box or another label crossed. Now a lane's line through a caption counts as crossed (as much as
// a flow), and the caption moves to a clear place beside its step. Drawing only: no position, no saved byte changes.
//
//   L1 on the 24 corpus maps and both Greenfield fixtures, in the opening state, no task id and no event or gateway name
//      block has a drawn lane line (the top or bottom edge of a lane's band) more than half a pixel inside its text,
//      except those KNOWN (each with its reason and owner task; an entry that is no longer on a line fails too)
//   L2 every caption the change moved (compared with T1559_BASE) is crossed by no flow, overlaps no step's box and no
//      other step's caption
//      and its own shape's outline (a diamond, a circle), and stands within NEAR px of it (review round 1: an id ran into
//      its own diamond; a gateway name stood midway between two diamonds)
//   L5 no flow label stands farther from its own flow than with T1559_BASE (by more than 4 px, beyond 12 px): a caption
//      next to a flow label on its text row drives it off (clearFlowLabels' nearness, T-1274; review round 1)
//   L3 drawing only: on the corpus maps every step stands where it stood with T1559_BASE
//   L4 setup controls: T1559_BASE has more than 10 captions with a lane line through them (the leg has teeth), and more
//      than 300 captions were measured
// T1559_BASE defaults to dist/aef-workflow-designer-0.55.0-be.1.html, the last release without the rule; L2 and L3 hold
// against it as well (later fixes moved other captions, all clear; none moved a step). Teeth: T1559_SRC=<that release>
// fails L1.
// Exit 0 pass · 1 a leg failed · 2 setup broken
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1559_SRC || join(ROOT, 'src', 'aef-workflow-designer.html');
const RENDERED = join(ROOT, 'examples', 'aef-processes', 'rendered');
const MAPS = readdirSync(RENDERED).filter(f => f.endsWith('.bpmn')).sort().map(f => join(RENDERED, f))
  .concat(['tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn', 'tests/fixtures/greenfield/nooteboom-offerte-tot-order-with-notes.bpmn'].map(f => join(ROOT, f)));
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Captions with a lane line through them that have no clear place, each with its reason and owner. Held strictly: an
// entry no longer on a line fails L1 too (remove it then).
const KNOWN = new Map([
  ['session-capture n_start', 'T-1564: name and id wider than the room between the lane header and agt_1_scan; every place without a line puts them under that box, which hides them'],
  ['cross-host-dispatch n_valid_gate', 'T-1564: gateway in the first lane, flows on every side; each other place stands beside a flow label (which is then driven off its flow) or off its diamond'],
  ['promotion-pipeline n_apps_gate', 'T-1564: gateway in the first lane between two diamonds; each other place stands off its diamond, midway to the next (review round 1)'],
  ['promotion-pipeline n_ready_gate', 'T-1564: gateway in the first lane between the count step and the present step; below-right meets the ready/not-ready labels, the sides an arrowhead or its own diamond'],
  ['release-pipeline n_gh_gate', 'T-1564: gateway in the first lane; left the Push tag box, right the no-gh flow and its label; each other place puts the id on its own diamond (review round 1)'],
]);
// Moved captions that are not clear, for a reason that is not this rule's (L2), with their owner.
const KNOWN_L2 = new Map([
  ['task-gate g_active', 'T-1564: 24.5 px off its diamond since after 0.55.0-be.1, with or without the T-1559 rule (not moved by it)'],
]);
// a moved caption stands at most NEAR px from its own step's outline (diamond, circle) or box, and clear of it; a flow
// label is not pushed beyond FL_NEAR px from its flow when it stood nearer before
const NEAR = 14, FL_NEAR = 12;
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

// The base designer: the last release before the rule (tracked in dist/, so a pool worker's clone has it too).
const BASE = process.env.T1559_BASE || join(ROOT, 'dist', 'aef-workflow-designer-0.55.0-be.1.html');
const tmp = mkdtempSync(join(tmpdir(), 't1559-'));

const MEASURE = `(function(){
  var out = { caps: [], lines: [], pos: {} };
  var isBelow = function(n){ return n.type === 'startEvent' || n.type === 'endEvent' || /Gateway$/.test(n.type) || /^linkEvent/.test(n.type) || /^event/.test(n.type); };
  document.querySelectorAll('#g-pool rect.lane-bg').forEach(function(r){ var x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
    out.lines.push({ y: y, x1: x, x2: x + w }); out.lines.push({ y: y + h, x1: x, x2: x + w }); });
  var segs = [];
  document.querySelectorAll('#g-edges g.edge > path.edge-path').forEach(function(p){ var pl = polylineFromPath(p.getAttribute('d')); for (var i = 0; i < pl.length - 1; i++) segs.push([pl[i], pl[i + 1]]); });
  var boxes = state.nodes.map(function(n){ var d = dims(n); return { id: n.id, x1: n.x, y1: n.y, x2: n.x + d.w, y2: n.y + d.h }; });
  var all = [];
  state.nodes.forEach(function(n){
    out.pos[n.id] = n.x + ',' + n.y;
    var els;
    // an event's or a gateway's name lines stay in its group; its id caption (last in the block) goes to the badge layers
    if (isBelow(n)) els = Array.from(document.querySelectorAll('#g-nodes text[data-nl="' + n.uid + '"], #g-badges text[data-nl="' + n.uid + '"], #g-badges-top text[data-nl="' + n.uid + '"]'));
    // a task's id caption is moved to the badge layers last in renderNodes (layerIdBadges, T-286), with no link to its
    // step left: it is found by its text, the id the step displays
    else { var shown = displayIdOf(n); els = Array.from(document.querySelectorAll('#g-badges text.node-id-badge, #g-badges-top text.node-id-badge')).filter(function(t){ return t.textContent === shown; }); }
    var rs = els.map(function(t){ var b = t.getBBox(); return b.width ? { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height } : null; }).filter(Boolean);
    if (!rs.length) return;
    var where = els.map(function(t){ return [t.getAttribute('x'), t.getAttribute('y'), t.getAttribute('text-anchor'), t.textContent].join('|'); }).join(';');
    // how far the block stands from its own step: the drawn outline (diamond, circle) or the box; < 0.5 touches it
    var d = dims(n), hw = d.w / 2, hh = d.h / 2, cx = n.x + hw, cy = n.y + hh, gap = Infinity;
    rs.forEach(function(r){
      var px = Math.min(Math.max(cx, r.x1), r.x2), py = Math.min(Math.max(cy, r.y1), r.y2), dx = Math.abs(px - cx), dy = Math.abs(py - cy), g;
      if (/Gateway$/.test(n.type)) { var f = dx / hw + dy / hh; g = f <= 1 ? 0 : (f - 1) * hw * hh / Math.hypot(hw, hh); }
      else if (isBelow(n)) g = Math.max(0, Math.hypot(dx, dy) - hw);
      else g = Math.max(0, Math.max(n.x - r.x2, r.x1 - (n.x + d.w)), Math.max(n.y - r.y2, r.y1 - (n.y + d.h)));
      gap = Math.min(gap, g); });
    all.push({ id: n.id, kind: isBelow(n) ? 'name' : 'id', rs: rs, where: where, gap: gap });
  });
  var segHits = function(a, b, r){ var t0 = 0, t1 = 1, dx = b.x - a.x, dy = b.y - a.y, P = [-dx, dx, -dy, dy], Q = [a.x - r.x1, r.x2 - a.x, a.y - r.y1, r.y2 - a.y];
    for (var i = 0; i < 4; i++) { if (P[i] === 0) { if (Q[i] < 0) return false; continue; } var t = Q[i] / P[i]; if (P[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } return true; };
  var ov = function(a, b){ return Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 0.5 && Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 0.5; };
  all.forEach(function(c){
    var onLine = [], flows = 0, onBox = [], onCap = [];
    c.rs.forEach(function(r){
      out.lines.forEach(function(l){ if (l.y > r.y1 + 0.5 && l.y < r.y2 - 0.5 && Math.min(r.x2, l.x2) - Math.max(r.x1, l.x1) > 0.5) onLine.push(l.y.toFixed(1)); });
      var inner = { x1: r.x1 + 0.5, y1: r.y1 + 0.5, x2: r.x2 - 0.5, y2: r.y2 - 0.5 };
      segs.forEach(function(s){ if (segHits(s[0], s[1], inner)) flows++; });
      boxes.forEach(function(b){ if (b.id !== c.id && ov(r, b)) onBox.push(b.id); });
      all.forEach(function(o){ if (o !== c) o.rs.forEach(function(q){ if (ov(r, q)) onCap.push(o.id); }); });
    });
    out.caps.push({ id: c.id, kind: c.kind, where: c.where, onLine: onLine, flows: flows, onBox: onBox, onCap: onCap, gap: +c.gap.toFixed(1) });
  });
  // each flow label's distance from its own flow (its drawn path), for L5
  out.fl = {};
  var segRect = function(a, b, r){ if (segHits(a, b, r)) return 0;
    var pd = function(p, a, b){ var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0; return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
    var pr = function(p){ return Math.hypot(Math.max(r.x1 - p.x, 0, p.x - r.x2), Math.max(r.y1 - p.y, 0, p.y - r.y2)); };
    return Math.min(pr(a), pr(b), pd({ x: r.x1, y: r.y1 }, a, b), pd({ x: r.x2, y: r.y1 }, a, b), pd({ x: r.x1, y: r.y2 }, a, b), pd({ x: r.x2, y: r.y2 }, a, b)); };
  document.querySelectorAll('#g-edges text.edge-label[data-el]').forEach(function(t){
    var id = t.getAttribute('data-el'), p = document.querySelector('#g-edges g.edge[data-id="' + CSS.escape(id) + '"] > path.edge-path'), b = t.getBBox();
    if (!p || !b.width) return;
    var pl = polylineFromPath(p.getAttribute('d')), r = { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height }, m = Infinity;
    for (var i = 0; i < pl.length - 1; i++) m = Math.min(m, segRect(pl[i], pl[i + 1], r));
    out.fl[id] = +m.toFixed(1); });
  return out; })()`;

const udd = makeProfileDir('t1559-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) { console.log('SETUP: Chromium did not open a DevTools port'); process.exit(2); }
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const open = async (src, m) => {
    await cl.cmd('Page.navigate', { url: 'file://' + src });
    for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
    await ev(`(function(){ try { localStorage.clear(); } catch (e) {} adoptImportedXml(${JSON.stringify(readFileSync(m, 'utf8'))}, { userImport: true }); return 1; })()`);
    return ev(MEASURE);
  };
  const knownSeen = new Set(), knownL2Seen = new Set(), flFar = [];
  let caps = 0, baseOn = 0; const onLine = [], movedBad = [], moved = [], posDiff = [];
  for (const m of MAPS) {
    const tag = m.split('/').pop().replace('.bpmn', '');
    const b = await open(BASE, m), r = await open(SRC, m);
    const bOf = new Map(b.caps.map(c => [c.id, c]));
    baseOn += b.caps.filter(c => c.onLine.length).length;
    for (const c of r.caps) {
      caps++;
      const key = `${tag} ${c.id}`;
      if (KNOWN.has(key)) { if (c.onLine.length) knownSeen.add(key); }
      else if (c.onLine.length) onLine.push(`${key} (${c.kind}; line at ${c.onLine[0]})`);
      const o = bOf.get(c.id);
      if (o && o.where !== c.where) {
        moved.push(`${tag} ${c.id}`);
        if (KNOWN_L2.has(`${tag} ${c.id}`)) knownL2Seen.add(`${tag} ${c.id}`);
        else if (c.flows || c.onBox.length || c.onCap.length || c.gap < 0.5 || c.gap > NEAR) movedBad.push(`${tag} ${c.id}: flows ${c.flows}, boxes [${c.onBox}], captions [${c.onCap}], ${c.gap} px from its step`);
      }
    }
    for (const [id, dl] of Object.entries(r.fl)) { const bl = b.fl[id]; if (bl !== undefined && dl > Math.max(bl + 4, FL_NEAR)) flFar.push(`${tag} ${id} ${bl} -> ${dl} px`); }
    // the Greenfield fixtures' steps moved after 0.55.0-be.1 for another reason (T-1557: a foreign map's lanes open at
    // their own heights), so L3 holds on the corpus maps; the byte-identity legs hold the rest
    if (m.startsWith(RENDERED)) for (const id of Object.keys(r.pos)) if (b.pos[id] !== r.pos[id]) posDiff.push(`${tag} ${id} ${b.pos[id]} -> ${r.pos[id]}`);
  }
  const stale = [...KNOWN.keys()].filter(k => !knownSeen.has(k));
  leg(onLine.length === 0 && stale.length === 0, `L1 [${MAPS.length} maps] no task id and no event or gateway name has a lane line through it (known: ${KNOWN.size})`,
    onLine.length ? `${onLine.length}: ${onLine.slice(0, 6).join(' | ')}` : stale.length ? `known entry no longer on a line, remove it: ${stale.join(', ')}` : `0 of ${caps} captions besides ${[...KNOWN].map(([k, v]) => k + ' (' + v.split(':')[0] + ')').join(', ')}`);
  // a KNOWN_L2 entry is only checked while the base it was found against is the one measured against
  leg(movedBad.length === 0, `L2 (known: ${knownL2Seen.size} of ${KNOWN_L2.size} seen) every moved caption is clear of flows, boxes, other captions and its own outline, and within ${NEAR} px of its step`, movedBad.length ? `${movedBad.length} of ${moved.length}: ${movedBad.slice(0, 4).join(' | ')}` : `${moved.length} moved, all clear`);
  leg(flFar.length === 0, 'L5 no flow label stands farther from its own flow than before (by 4 px, beyond ' + FL_NEAR + ' px)', flFar.length ? `${flFar.length}: ${flFar.slice(0, 4).join(' | ')}` : 'none moved off');
  leg(posDiff.length === 0, 'L3 drawing only: on the 24 corpus maps every step stands where it stood', posDiff.length ? `${posDiff.length}: ${posDiff.slice(0, 4).join(' | ')}` : 'no step moved');
  leg(baseOn > 10 && caps > 300, 'L4 setup controls: the base has lane lines through captions, and enough captions were measured', `base ${baseOn} captions on a line; ${caps} captions measured`);
  if (process.env.T1559_LIST) { console.log('moved:'); for (const x of moved) console.log('  ' + x); }
  cl.close();
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 400));
} finally {
  try { br.kill('SIGKILL'); } catch {}
  await sleep(300); removeProfileDir(udd); rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `${fails} leg(s) FAILED` : 'T-1559: PASS — all legs passed');
  process.exit(fails ? 1 : 0);
}
