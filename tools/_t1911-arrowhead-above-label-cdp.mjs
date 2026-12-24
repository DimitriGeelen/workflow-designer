#!/usr/bin/env node
// _t1911-arrowhead-above-label-cdp.mjs — T-1911: a flow label's opaque background never hides its own flow's arrowhead.
// The independent reviewer on T-1910 (V-20261224-80c6e3d2, amber) found half an arrowhead covered on five corpus maps at
// Fit: each flow was drawn as line (carrying the markers), then the label's background rect, then the text, so a label set
// next to its target was painted over its own arrowhead. Opens all corpus maps in the REAL designer (src/, or T1911_SRC)
// as Import does, and asserts for every flow:
//   1. every flow's END arrowhead is painted by an element that comes AFTER EVERY flow label background (T-1912: a
//      neighbouring label covered half an arrowhead on verification-gate, reviewer V-20261224-1cbc73fe; T-1911 had
//      lifted a labelled flow's arrowheads above its own label only);
//   2. every flow paints its end arrowhead exactly ONCE (not twice over itself: double painting darkens its edges);
//   3. the carrier takes no pointer events, and the line keeps its marker attributes (label placement reads them, T-1277);
//   4. the arrowhead's carrier has the line's stroke width (markerUnits is strokeWidth: else the arrowhead changes size);
//   5. a SELECTED flow's carrier paints the selected arrowhead (#arrow-selected) at the selected line's width;
//   6. with every flow TRAVERSED (instance overlay, T-1428), each carrier is opaque and has its line's width (a
//      translucent copy lets the line show through the head: reviewer amber on T-1912).
// Leg 3 also asserts the carrier is opaque.
// Exit 0 = all legs pass · 1 = a leg failed · 2 = setup broken.
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1911_SRC ? resolve(process.env.T1911_SRC) : join(ROOT, 'src', 'aef-workflow-designer.html');
const MAPDIR = join(ROOT, 'examples', 'aef-processes', 'rendered');
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!existsSync(SRC)) { console.log('designer missing: ' + SRC); process.exit(2); }
const maps = readdirSync(MAPDIR).filter(f => f.endsWith('.bpmn')).sort();
if (maps.length < 20) { console.log('corpus too small: ' + maps.length + ' maps'); process.exit(2); }
const udd = makeProfileDir('t1911-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
let code = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); if (!ok) code = 1; };
const PROBE = `(function(){
  renderAll();
  var out = { flows: 0, labelled: 0, below: [], twice: [], none: [], ptr: [], attr: [], width: [] };
  var painted = function (p) { var m = getComputedStyle(p).markerEnd; return !!m && m !== 'none'; };
  var rects = document.querySelectorAll('#g-edges rect[data-elr]'), lastRect = rects.length ? rects[rects.length - 1] : null;
  var carriers = Array.prototype.slice.call(document.querySelectorAll('#g-edges path')).filter(function (p) { return p.getAttribute('marker-end') && painted(p); });
  out.labelled = rects.length;
  document.querySelectorAll('#g-edges g.edge[data-id]').forEach(function (g) {
    var id = g.getAttribute('data-id'), line = g.querySelector('path.edge-path');
    out.flows++;
    var mine = carriers.filter(function (p) { return p.closest('g.edge') === g || p.getAttribute('data-head-of') === id; });
    if (!line || !line.getAttribute('marker-end')) out.attr.push(id);
    if (mine.length === 0) { out.none.push(id); return; }
    if (mine.length > 1) out.twice.push(id);
    var last = mine[mine.length - 1];
    if (lastRect && !(lastRect.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING)) out.below.push(id);
    if (last !== line && (getComputedStyle(last).pointerEvents !== 'none' || getComputedStyle(last).opacity !== '1')) out.ptr.push(id);
    if (line && getComputedStyle(last).strokeWidth !== getComputedStyle(line).strokeWidth)
      out.width.push(id + ':' + getComputedStyle(last).strokeWidth + '/' + getComputedStyle(line).strokeWidth);
  });
  return out;
})()`;
const PROBE_TRAV = `(function(){
  var t = {}; state.edges.forEach(function (e) { t[e.uid] = 1; });
  instanceView.overlay = { current: null, done: [], refused: null, mode: 'recorded', traversed: t, unmapped: 0, offMap: 0 }; renderAll();
  var bad = [], n = 0;
  document.querySelectorAll('#g-edges path[data-head-of]').forEach(function (p) {
    var g = document.querySelector('#g-edges g.edge[data-id="' + p.getAttribute('data-head-of') + '"]'), line = g && g.querySelector('path.edge-path'); n++;
    if (p.getAttribute('data-instance') !== 'traversed' || getComputedStyle(p).opacity !== '1' || !line || getComputedStyle(p).strokeWidth !== getComputedStyle(line).strokeWidth)
      bad.push(p.getAttribute('data-head-of') + ':' + getComputedStyle(p).opacity + ' ' + getComputedStyle(p).strokeWidth + '/' + (line ? getComputedStyle(line).strokeWidth : '-'));
  });
  instanceView.overlay = null; renderAll(); return { n: n, bad: bad };
})()`;
const PROBE_SEL = `(function(){
  var e = state.edges.find(function (x) { return findNode(x.source) && findNode(x.target); }); if (!e) return null;
  selection = { kind: 'edge', id: e.id }; renderAll();
  var g = document.querySelector('#g-edges g.edge[data-id="' + e.id + '"]'), line = g && g.querySelector('path.edge-path');
  var c = Array.prototype.slice.call(document.querySelectorAll('#g-edges path')).filter(function (p) {
    return (p.closest('g.edge') === g || p.getAttribute('data-head-of') === e.id) && p.getAttribute('marker-end') && getComputedStyle(p).markerEnd !== 'none'; });
  var r = { id: e.id, n: c.length, mk: c.length ? c[c.length - 1].getAttribute('marker-end') : '', w: c.length ? getComputedStyle(c[c.length - 1]).strokeWidth : '', lw: line ? getComputedStyle(line).strokeWidth : '' };
  selection = null; renderAll(); return r;
})()`;

try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) throw new Error('Chromium did not open a DevTools port');
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cl.cmd('Page.navigate', { url: 'file://' + SRC });
  for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 40000)) throw new Error('editor load timeout'); await sleep(150); }
  const agg = { flows: 0, labelled: 0, below: [], twice: [], none: [], ptr: [], attr: [], width: [], sel: [], selN: 0, trav: [], travN: 0 };
  for (const m of maps) {
    const xml = readFileSync(join(MAPDIR, m), 'utf8');
    await ev(`(function(){ try{ localStorage.clear(); }catch(e){} adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); return 1; })()`);
    const r = await ev(PROBE);
    const tag = m.replace('.bpmn', '');
    agg.flows += r.flows; agg.labelled += r.labelled;
    for (const k of ['below', 'twice', 'none', 'ptr', 'attr', 'width']) for (const x of r[k]) agg[k].push(tag + '/' + x);
    const tv = await ev(PROBE_TRAV); agg.travN += tv.n; for (const x of tv.bad) agg.trav.push(tag + '/' + x);
    const s = await ev(PROBE_SEL);
    if (s) { agg.selN++; if (s.n !== 1 || s.mk !== 'url(#arrow-selected)' || s.w !== s.lw) agg.sel.push(`${tag}/${s.id}:${s.n}x ${s.mk} ${s.w}/${s.lw}`); }
  }
  const show = xs => xs.length ? xs.slice(0, 5).join(', ') + (xs.length > 5 ? ` … (+${xs.length - 5})` : '') : 'none';
  console.log(`T-1911/T-1912 arrowheads above every flow label — ${maps.length} maps, ${agg.flows} flows, ${agg.labelled} labels`);
  leg(agg.flows > 0 && agg.labelled > 0 && agg.below.length === 0 && agg.none.length === 0, '1 every flow paints its end arrowhead AFTER every flow label background', `below: ${show(agg.below)}; no arrowhead: ${show(agg.none)}`);
  leg(agg.flows > 0 && agg.twice.length === 0, '2 every flow paints its end arrowhead once', `twice: ${show(agg.twice)}`);
  leg(agg.ptr.length === 0 && agg.attr.length === 0, "3 the carrier is opaque and takes no pointer events; the line keeps its marker attributes", `translucent or pointer events: ${show(agg.ptr)}; no attribute: ${show(agg.attr)}`);
  leg(agg.width.length === 0, '4 the arrowhead carrier has the line\'s stroke width (same arrowhead size)', `differ: ${show(agg.width)}`);
  leg(agg.selN > 0 && agg.sel.length === 0, '5 a selected flow paints the selected arrowhead once, at the selected line\'s width', `${agg.selN} maps; wrong: ${show(agg.sel)}`);
  leg(agg.travN > 0 && agg.trav.length === 0, '6 every flow traversed: each carrier opaque, at its line\'s width', `${agg.travN} carriers; wrong: ${show(agg.trav)}`);
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); process.exit(code); }
