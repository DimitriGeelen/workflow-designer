#!/usr/bin/env node
// _t1911-arrowhead-above-label-cdp.mjs — T-1911: a flow label's opaque background never hides its own flow's arrowhead.
// The independent reviewer on T-1910 (V-20261224-80c6e3d2, amber) found half an arrowhead covered on five corpus maps at
// Fit: each flow was drawn as line (carrying the markers), then the label's background rect, then the text, so a label set
// next to its target was painted over its own arrowhead. Opens all corpus maps in the REAL designer (src/, or T1911_SRC)
// as Import does, and asserts for every flow:
//   1. a labelled flow's END arrowhead is painted by an element that comes AFTER its label background (drawn above it);
//   2. a labelled flow paints its end arrowhead exactly ONCE (not twice over itself: double painting darkens its edges);
//   3. control: an unlabelled flow still paints its end arrowhead on its own line (.edge-path);
//   4. the arrowhead's carrier has the line's stroke width (markerUnits is strokeWidth: else the arrowhead changes size).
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
  var out = { labelled: 0, unlabelled: 0, below: [], twice: [], none: [], unlabNoHead: [], width: [] };
  var painted = function (p) { var m = getComputedStyle(p).markerEnd; return !!m && m !== 'none'; };
  document.querySelectorAll('#g-edges g.edge').forEach(function (g) {
    var id = g.getAttribute('data-id'), rect = g.querySelector('rect[data-elr]');
    var line = g.querySelector('path.edge-path');
    var heads = Array.prototype.filter.call(g.querySelectorAll('path'), function (p) { return p.getAttribute('marker-end') && painted(p); });
    if (!rect) {
      out.unlabelled++;
      if (!line || !painted(line)) out.unlabNoHead.push(id);
      return;
    }
    out.labelled++;
    if (heads.length === 0) { out.none.push(id); return; }
    if (heads.length > 1) out.twice.push(id);
    var last = heads[heads.length - 1];
    if (!(rect.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING)) out.below.push(id);
    if (line && getComputedStyle(last).strokeWidth !== getComputedStyle(line).strokeWidth)
      out.width.push(id + ':' + getComputedStyle(last).strokeWidth + '/' + getComputedStyle(line).strokeWidth);
  });
  return out;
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
  const agg = { labelled: 0, unlabelled: 0, below: [], twice: [], none: [], unlabNoHead: [], width: [] };
  for (const m of maps) {
    const xml = readFileSync(join(MAPDIR, m), 'utf8');
    await ev(`(function(){ try{ localStorage.clear(); }catch(e){} adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); return 1; })()`);
    const r = await ev(PROBE);
    const tag = m.replace('.bpmn', '');
    agg.labelled += r.labelled; agg.unlabelled += r.unlabelled;
    for (const k of ['below', 'twice', 'none', 'unlabNoHead', 'width']) for (const x of r[k]) agg[k].push(tag + '/' + x);
  }
  const show = xs => xs.length ? xs.slice(0, 5).join(', ') + (xs.length > 5 ? ` … (+${xs.length - 5})` : '') : 'none';
  console.log(`T-1911 arrowheads above their own label — ${maps.length} maps, ${agg.labelled} labelled and ${agg.unlabelled} unlabelled flows`);
  leg(agg.labelled > 0 && agg.below.length === 0 && agg.none.length === 0, '1 every labelled flow paints its end arrowhead AFTER its label background', `below: ${show(agg.below)}; no arrowhead: ${show(agg.none)}`);
  leg(agg.labelled > 0 && agg.twice.length === 0, '2 every labelled flow paints its end arrowhead once', `twice: ${show(agg.twice)}`);
  leg(agg.unlabelled > 0 && agg.unlabNoHead.length === 0, '3 control: every unlabelled flow paints its arrowhead on its own line', `without: ${show(agg.unlabNoHead)}`);
  leg(agg.width.length === 0, '4 the arrowhead carrier has the line\'s stroke width (same arrowhead size)', `differ: ${show(agg.width)}`);
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); process.exit(code); }
