#!/usr/bin/env node
// _t1561-ends-on-outline-cdp.mjs — T-1561: a flow end on a gateway or an event lies on the shape's own outline.
//
// The spread moved a flow end along a side's straight line, as for a box; a gateway's side is the corner of a diamond
// and an event's an arc, so the end left the outline by up to the offset (8 px on a 48 px diamond): 57 of 303 such ends
// on the corpus and the Greenfield fixtures stood off it; and the endpoint snap that puts a nearly straight flow on one
// line kept an end's old place on the other axis, inside the shape (7 more).
//
//   O1 on the 24 corpus maps and both Greenfield fixtures, every drawn flow end on a gateway or an event (hand-routed
//      flows and boundary events aside) lies on the shape's outline, within 1 px
//   O2 setup control: more than 250 such ends measured
// Teeth: T1561_SRC=<the 0.55.0-be.1 designer> fails O1.
// Exit 0 pass · 1 a leg failed · 2 setup broken
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1561_SRC || join(ROOT, 'src', 'aef-workflow-designer.html');
const RENDERED = join(ROOT, 'examples', 'aef-processes', 'rendered');
const MAPS = readdirSync(RENDERED).filter(f => f.endsWith('.bpmn')).sort().map(f => join(RENDERED, f))
  .concat(['tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn', 'tests/fixtures/greenfield/nooteboom-offerte-tot-order-with-notes.bpmn'].map(f => join(ROOT, f)));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const MEASURE = `(function(){
  var out = { ends: 0, off: [] };
  var dist = function(node, p){ var d = dims(node), cx = node.x + d.w / 2, cy = node.y + d.h / 2, dx = Math.abs(p.x - cx), dy = Math.abs(p.y - cy);
    if (/Gateway$/.test(node.type)) return Math.abs(dx / (d.w / 2) + dy / (d.h / 2) - 1) * (d.w / 2);
    if (/Event$/.test(node.type)) return Math.abs(Math.hypot(dx, dy) - d.w / 2);
    return null; };
  document.querySelectorAll('#g-edges g.edge[data-id]').forEach(function(g){
    var e = state.edges.find(function(x){ return x.id === g.dataset.id; }), p = g.querySelector('path.edge-path'); if (!e || !p) return;
    if (e.waypoints && e.waypoints.length) return;   // a hand-routed flow's ends are the author's
    var pl = polylineFromPath(p.getAttribute('d')); if (pl.length < 2) return;
    [[findNode(e.source), pl[0]], [findNode(e.target), pl[pl.length - 1]]].forEach(function(q){ var n = q[0]; if (!n || boundaryHostOf(n)) return;
      var o = dist(n, q[1]); if (o === null) return; out.ends++; if (o > 1) out.off.push(e.id + '@' + n.id + ' ' + o.toFixed(1) + ' px'); }); });
  return out; })()`;

const udd = makeProfileDir('t1561-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) { console.log('SETUP: Chromium did not open a DevTools port'); process.exit(2); }
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  let ends = 0; const off = [];
  for (const m of MAPS) {
    await cl.cmd('Page.navigate', { url: 'file://' + SRC });
    for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
    await ev(`(function(){ try { localStorage.clear(); } catch (e) {} adoptImportedXml(${JSON.stringify(readFileSync(m, 'utf8'))}, { userImport: true }); return 1; })()`);
    const r = await ev(MEASURE), tag = m.split('/').pop().replace('.bpmn', '');
    ends += r.ends; for (const o of r.off) off.push(tag + ' ' + o);
  }
  leg(off.length === 0, `O1 [${MAPS.length} maps] every drawn flow end on a gateway or an event lies on the shape's outline (within 1 px)`, off.length ? `${off.length} of ${ends}: ${off.slice(0, 4).join(' | ')}` : `0 of ${ends} ends off`);
  leg(ends > 250, 'O2 setup control: enough gateway and event ends measured', `ends ${ends}`);
  cl.close();
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 400));
} finally {
  try { br.kill('SIGKILL'); } catch {}
  await sleep(300); removeProfileDir(udd);
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
