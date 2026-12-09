// T-1557 — a map from another tool opens with its lanes as tall as the file drew them. Such a file carries no
// aef:laneMeta, and every lane was 130 px while the steps kept the positions given for the file's own, taller lanes:
// steps hung over their lane's lower edge, the import "moved" others "back into their lane" right under them, and a
// type tag lay under the box above (Greenfield's sample, lanes 170 in the file; T-1460 is the same root). A lane now
// takes its height from its own outline in the file (BPMNShape dc:Bounds) when it has no laneMeta height.
//
//   L1 Greenfield's sample (ws-otb-fasen-voorbeeld): the four lanes are 170 high, as in the file
//   L2 [same] no step was "moved back into its lane", no step's box is outside its lane, no id or type tag lies under
//      another step's box
//   L3 [same] the measure sees a covered tag: with "Open VO" and "Verkooporder compleet" put where 0.55.0-be.1 put
//      them (y 355) their two type tags are under the boxes above
//   L4 the second Greenfield fixture (nooteboom … with notes): as L1 and L2
//   L5 kitchen-sink and caseagile (third-party): lanes as in the file (1160/340; 402/420), no step moved back, none
//      outside its lane
//   L6 a lane that has a laneMeta height keeps it (corpus: audit-process, every lane as its file says); a lane with
//      neither stays 130 (t1327 nested lanes: "Inside sales")
//   L7 a save writes the heights (aef:laneMeta height="170") and the saved file opens with the same positions and
//      heights: nothing moves on the second open
// Teeth: T1557_SRC=<the 0.55.0-be.1 designer> fails L1, L2, L4 and L5.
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
const SRC = process.env.T1557_SRC || join(ROOT, 'src', 'aef-workflow-designer.html');
const rd = p => readFileSync(join(ROOT, p), 'utf8');
const GREENFIELD = rd('tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn');
const NOOTEBOOM = rd('tests/fixtures/greenfield/nooteboom-offerte-tot-order-with-notes.bpmn');
const KITCHEN = rd('tests/fixtures/third-party/kitchen-sink.bpmn');
const CASEAGILE = rd('tests/fixtures/third-party/caseagile-local-ns.bpmn');
const AUDIT = rd('examples/aef-processes/rendered/audit-process.bpmn');
const NESTED = rd('tests/fixtures/t1327/nested-lanes.bpmn');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

// in-page: lane heights, steps moved back on import, steps whose box is outside their lane, captions under another step
const MEASURE = `window.__t1557 = function(){
  var out = { lanes: state.lanes.map(function(l){ return l.height; }), names: state.lanes.map(function(l){ return l.name; }),
              moved: _laneReconcileCount, outside: [], covered: [] };
  state.nodes.forEach(function(n){ var l = findLane(n.lane); if (!l) return; var d = dims(n), t = laneTop(n.lane);
    if (n.y < t - 0.5 || n.y + d.h > t + l.height + 0.5) out.outside.push((n.name || n.id).slice(0, 24)); });
  Array.prototype.forEach.call(document.querySelectorAll('#canvas text.node-id-badge, #canvas text.node-foreign-tag'), function(t){
    if (t.closest('#g-sticky-lanes')) return; var b = t.getBBox(); if (!b.width) return;
    var g = t.closest('g[data-id]'), own = t.getAttribute('data-nl') || (g && g.getAttribute('data-id'));
    state.nodes.forEach(function(n){ if (n.id === own || n.uid === own) return; var d = dims(n);
      var ox = Math.min(b.x + b.width - 0.5, n.x + d.w) - Math.max(b.x + 0.5, n.x), oy = Math.min(b.y + b.height - 0.5, n.y + d.h) - Math.max(b.y + 0.5, n.y);
      if (ox > 0 && oy > 0) out.covered.push(t.textContent + ' under ' + (n.name || n.id).slice(0, 20)); }); });
  out.pos = JSON.stringify(state.nodes.map(function(n){ return [Math.round(n.x * 10) / 10, Math.round(n.y * 10) / 10]; }));
  return out; }; true`;

const doc = mkdtempSync(join(tmpdir(), 't1557-doc-'));
copyFileSync(SRC, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
let br = null, cl = null, udd = null;
try {
  for (let k = 0; k < 100; k++) { try { await fetch(`http://127.0.0.1:${port}/designer.html`); break; } catch { await sleep(100); } }
  udd = makeProfileDir('t1557-');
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
    await ev(MEASURE);
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); return true; })(${JSON.stringify(xml)})`);
  };

  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  // L1, L2, L3
  await open(GREENFIELD);
  const g = await ev(`__t1557()`);
  leg(same(g.lanes, [170, 170, 170, 170]), "L1 Greenfield's sample: the four lanes are 170 high, as in the file", `lanes ${g.lanes.join('/')}`);
  leg(g.moved === 0 && g.outside.length === 0 && g.covered.length === 0,
    'L2 no step moved back into its lane, no step outside its lane, no id or type tag under another step',
    `moved ${g.moved}; outside ${g.outside.length} (${g.outside.slice(0, 4).join('; ')}); covered ${g.covered.length} (${g.covered.join('; ')})`);
  const c3 = await ev(`(function(){ state.nodes.forEach(function(n){ if (/^Open VO|^Verkooporder compleet/.test(n.name || '')) n.y = 355; }); renderAll(); return __t1557().covered; })()`);
  leg(c3.length === 2 && c3.every(h => /^.task. under /.test(h)), 'L3 the measure sees a covered tag: the two steps put where 0.55.0-be.1 put them have their type tags under the boxes above',
    `covered ${c3.length} (${c3.join('; ')})`);
  // L4
  await open(NOOTEBOOM);
  const n4 = await ev(`__t1557()`);
  leg(same(n4.lanes, [170, 170, 170, 170]) && n4.moved === 0 && n4.outside.length === 0 && n4.covered.length === 0,
    'L4 the second Greenfield fixture: lanes 170, no step moved, none outside its lane, nothing covered',
    `lanes ${n4.lanes.join('/')}; moved ${n4.moved}; outside ${n4.outside.length}; covered ${n4.covered.length} (${n4.covered.join('; ')})`);
  // L5
  await open(KITCHEN); const k5 = await ev(`__t1557()`);
  await open(CASEAGILE); const c5 = await ev(`__t1557()`);
  leg(same(k5.lanes, [1160, 340]) && k5.moved === 0 && k5.outside.length === 0 && same(c5.lanes, [402, 420]) && c5.moved === 0 && c5.outside.length === 0,
    'L5 kitchen-sink and caseagile: lanes as in the file, no step moved back, none outside its lane',
    `kitchen-sink lanes ${k5.lanes.join('/')}, moved ${k5.moved}, outside ${k5.outside.length}; caseagile lanes ${c5.lanes.join('/')}, moved ${c5.moved}, outside ${c5.outside.length}`);
  // L6
  await open(AUDIT); const a6 = await ev(`__t1557()`);
  const want6 = Array.from(AUDIT.matchAll(/<aef:laneMeta\b[^>]*\sheight="(\d+)"/g), m => +m[1]);
  await open(NESTED); const n6 = await ev(`__t1557()`);
  const inside = n6.lanes[n6.names.indexOf('Inside sales')];
  leg(want6.length > 0 && same(a6.lanes, want6) && inside === 130,
    'L6 a lane with a laneMeta height keeps it (audit-process), a lane with neither stays 130 (nested lanes: "Inside sales")',
    `audit lanes ${a6.lanes.join('/')} (file ${want6.join('/')}); "Inside sales" ${inside}`);
  // L7
  await open(GREENFIELD);
  const before7 = await ev(`__t1557()`), xml7 = await ev(`buildBpmnXml(state)`);
  await open(xml7);
  const after7 = await ev(`__t1557()`);
  const h7 = (xml7.match(/<aef:laneMeta\b[^>]*\sheight="170"/g) || []).length;
  leg(h7 === 4 && before7.pos === after7.pos && same(after7.lanes, [170, 170, 170, 170]) && after7.moved === 0,
    'L7 a save writes the four heights, and the saved file opens with the same positions and heights',
    `laneMeta height="170" in the save: ${h7}; positions the same ${before7.pos === after7.pos}; lanes ${after7.lanes.join('/')}; moved on reopen ${after7.moved}`);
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
