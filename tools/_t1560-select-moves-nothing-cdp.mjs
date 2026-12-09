#!/usr/bin/env node
// _t1560-select-moves-nothing-cdp.mjs — T-1560: selecting a flow moves no label, and a redraw that changes nothing
// moves nothing.
//
// Before: a click on a flow redrew the flows only (onEdgeClick -> renderEdges), while the passes that place flow labels
// and move names and ids off flows run at the end of renderNodes. Every flow label went back to its first place: on 19
// of the 24 corpus maps EVERY click moved 1 to 12 labels. Separately, a note's line was read as fitNoteEnds had last
// slid it against the PREVIOUS render's captions, so Greenfield's notes sample placed an id one way on opening and
// another on the next render.
//
//   K1 on the 24 corpus maps and both Greenfield fixtures, each flow selected in turn: no flow label, name or id moves
//   K2 the same maps: a full render after opening (renderAll) moves no text — the opening render is the settled one
//   K3 a setting that redraws the flows (Routing: channel separation set to its current value) moves no text
//   K4 setup control: the maps hold more than 300 flows and 1000 texts (else K1-K3 assert nothing)
// Teeth: T1560_SRC=<the 0.55.0-be.1 designer> fails K1 and K3; the designer just before this change (with T-1557's lane
// heights, under which the notes sample shows it) also fails K2.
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
const SRC = process.env.T1560_SRC || join(ROOT, 'src', 'aef-workflow-designer.html');
const RENDERED = join(ROOT, 'examples', 'aef-processes', 'rendered');
const MAPS = readdirSync(RENDERED).filter(f => f.endsWith('.bpmn')).sort().map(f => join(RENDERED, f))
  .concat(['tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn', 'tests/fixtures/greenfield/nooteboom-offerte-tot-order-with-notes.bpmn'].map(f => join(ROOT, f)));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const MEASURE = `(function(){
  var snap = function(sel){ var o = {}; document.querySelectorAll(sel).forEach(function(t){ if (t.closest('#g-sticky-lanes')) return;
    var k = (t.getAttribute('class') || '?') + '|' + t.textContent.slice(0, 40), i = 0; while (o[k + '#' + i]) i++;
    o[k + '#' + i] = t.getAttribute('x') + ',' + t.getAttribute('y'); }); return o; };
  var diff = function(a, b){ var out = []; Object.keys(a).forEach(function(k){ if (a[k] !== b[k]) out.push(k.split('#')[0] + ' ' + a[k] + ' -> ' + b[k]); });
    Object.keys(b).forEach(function(k){ if (!(k in a)) out.push('new ' + k); }); return out; };
  var LBL = '#canvas text.edge-label, #canvas text.node-label, #canvas text.node-id-badge, #canvas text.node-foreign-tag';
  var out = { flows: state.edges.length, texts: 0, k1: [], k2: [], k3: [] };
  var open0 = snap('#canvas text');   // the map as it opened
  var a = snap(LBL);
  state.edges.forEach(function(e){ onEdgeClick(e); var d = diff(a, snap(LBL)); if (d.length) out.k1.push(e.id + ': ' + d[0] + (d.length > 1 ? ' (+' + (d.length - 1) + ')' : '')); });
  selection = null; multiSelect = new Set();
  renderAll(); var all0 = snap('#canvas text'); out.texts = Object.keys(all0).length;
  out.k2 = diff(open0, all0);   // the opening render against a full render afterwards
  if (typeof setChannelSep === 'function') { setChannelSep(routingPrefs.channelSep); out.k3 = diff(all0, snap('#canvas text')); }
  return out; })()`;

const udd = makeProfileDir('t1560-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) { console.log('SETUP: Chromium did not open a DevTools port'); process.exit(2); }
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  let flows = 0, texts = 0; const k1 = [], k2 = [], k3 = [], k1maps = new Set();
  for (const m of MAPS) {
    await cl.cmd('Page.navigate', { url: 'file://' + SRC });
    for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > 40000) throw new Error('editor load timeout'); await sleep(150); }
    await ev(`(function(){ try { localStorage.clear(); } catch (e) {} adoptImportedXml(${JSON.stringify(readFileSync(m, 'utf8'))}, { userImport: true }); return 1; })()`);
    const r = await ev(MEASURE), tag = m.split('/').pop().replace('.bpmn', '');
    flows += r.flows; texts += r.texts;
    if (r.k1.length) { k1maps.add(tag); k1.push(tag + ' ' + r.k1.length + ' of ' + r.flows + ' (' + r.k1[0] + ')'); }
    if (r.k2.length) k2.push(tag + ': ' + r.k2.slice(0, 2).join('; '));
    if (r.k3.length) k3.push(tag + ': ' + r.k3.slice(0, 2).join('; '));
  }
  leg(k1.length === 0, `K1 [${MAPS.length} maps] selecting each flow in turn moves no flow label, name or id`, k1.length ? `${k1maps.size} maps: ${k1.slice(0, 3).join(' | ')}` : `0 of ${flows} selections`);
  leg(k2.length === 0, `K2 [${MAPS.length} maps] a full render after opening moves no text`, k2.length ? k2.slice(0, 3).join(' | ') : `0 of ${texts} texts`);
  leg(k3.length === 0, `K3 [${MAPS.length} maps] a routing setting set to its own value moves no text`, k3.length ? k3.slice(0, 3).join(' | ') : 'none');
  leg(flows > 300 && texts > 1000, 'K4 setup control: enough flows and texts measured', `flows ${flows}, texts ${texts}`);
  cl.close();
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 400));
} finally {
  try { br.kill('SIGKILL'); } catch {}
  await sleep(300); removeProfileDir(udd);
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
