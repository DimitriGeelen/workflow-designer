#!/usr/bin/env node
// _t1369-documents-cdp.mjs — T-1369 (T-1363 GO, build B1): documents (BPMN data objects) are drawn with their state and
// their associations, inside the lane of the task that produces them, and that lane grows to hold them (operator
// 2026-11-02, option 1). Drives the REAL editor headless on tests/fixtures/t1369/documents.bpmn (made up: a quote, sent
// then signed, three tasks, four associations) and asserts:
//   1. both references are drawn ([data-data-object]), labelled with name and [state], under their producing task;
//   2. every document lies inside its anchor task's lane band, which grew to hold it;
//   3. four dotted associations: two outputs (task -> document) and two inputs (document -> task);
//   4. the save keeps every data element and association (T-1096), and a second open -> save is byte-identical
//      (the grown lane is saved, so nothing grows twice);
//   6. (T-1372) the import notice says how many documents and associations are drawn, and names as "not shown yet"
//      only a data store or a document no task links to;
//   7. (T-1596) a flow that leaves its task through the bottom does not run through that task's document or its label:
//      tests/fixtures/t1596/doc-over-bottom-flow.bpmn (made up, shaped like AEF-ontology-agent's map); the document row
//      stands at least 8 px clear of the flow's x, and the leg says so if the fixture's flow stops leaving the bottom;
//   8. (T-1917) a document and its label do not stand under another step: tests/fixtures/t1917/doc-under-step.bpmn
//      (made up, shaped like AEF-ontology-agent's map @a0dd666: an unconnected step placed 160 px under the task that
//      writes the document); the drawn page and label boxes clear the step's box and its id caption; the leg says so if
//      the fixture's step stops standing where the row would go; and the link to the next step ends beside its id
//      caption, not under it (review round 2);
//   9. (T-1917 review round 1) on kitchen-sink (tests/fixtures/third-party/kitchen-sink.bpmn, where two documents stood
//      behind a step on 0.55.0) no document label overlaps a step, a step's id caption or name, or a flow label: the
//      caption pass counts document labels as obstacles (a caption had moved onto a moved document's label); at Fit;
//   5. a map WITHOUT documents (kitchen-sink is not one: it has one; so tests/fixtures/t1366/plain-event-kinds.bpmn)
//      draws nothing in the data layer and its lanes do not change.
// T1369_SRC substitutes another designer file (the BITE: on the pre-T-1369 source, legs 1-3 are red; on the 0.37.0 source, leg 6 is red).
// Exit 0 = all legs green; 1 = a leg failed; 2 = misconfig.
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const SRC = process.env.T1369_SRC || join(REPO, 'src/aef-workflow-designer.html');
const MAP = readFileSync(join(REPO, 'tests/fixtures/t1369/documents.bpmn'), 'utf8');
const PLAIN = readFileSync(join(REPO, 'tests/fixtures/t1366/plain-event-kinds.bpmn'), 'utf8');
const BOTTOM = readFileSync(join(REPO, 'tests/fixtures/t1596/doc-over-bottom-flow.bpmn'), 'utf8');   // T-1596
const UNDER = readFileSync(join(REPO, 'tests/fixtures/t1917/doc-under-step.bpmn'), 'utf8');   // T-1917
const KSINK = readFileSync(join(REPO, 'tests/fixtures/third-party/kitchen-sink.bpmn'), 'utf8');   // T-1917 leg 9
const sleep = ms => new Promise(r => setTimeout(r, ms));

function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof adoptImportedXml==='function'&&typeof buildBpmnXml==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }

const ASSERT = `(() => {
  var errs = [], info = {};
  function strip(x){ return x.replace(/<!--[\\s\\S]*?-->/g, ''); }
  function lanesNow(){ var y = POOL_Y + POOL_HEADER, out = {}; getLanes().forEach(function(l){ out[l.id] = { top: y, bottom: y + l.height, h: l.height }; y += l.height; }); return out; }
  function load(xml){ adoptImportedXml(xml); renderAll(); }

  load(window.__MAP__);
  var groups = Array.from(document.querySelectorAll('#g-data [data-data-object]'));
  var docs = groups.map(function(g){
    var b = g.querySelector('path').getBBox();
    return { id: g.getAttribute('data-data-object'), placed: g.getAttribute('data-placed'), x: b.x, y: b.y, w: b.width, h: b.height,
             labels: Array.from(g.querySelectorAll('text')).map(function(t){ return t.textContent; }) };
  });
  info.docs = docs;
  var byName = function(nm){ return state.nodes.filter(function(n){ return n.name === nm; })[0]; };
  var want = { R_SENT: ['Send the quote', 'sent'], R_SIGNED: ['Customer signs', 'signed'] };
  Object.keys(want).forEach(function(id){
    var d = docs.filter(function(x){ return x.id === id; })[0], t = byName(want[id][0]);
    if (!d) { errs.push('leg1: ' + id + ' is not drawn'); return; }
    if (d.labels.indexOf('Quote') < 0 || d.labels.indexOf('[' + want[id][1] + ']') < 0) errs.push('leg1: ' + id + ' labels ' + JSON.stringify(d.labels));
    var tw = dims(t);
    if (!(d.y >= t.y + tw.h && Math.abs((d.x + d.w / 2) - (t.x + tw.w / 2)) < 2)) errs.push('leg1: ' + id + ' is not centred under "' + want[id][0] + '": ' + JSON.stringify([d.x, d.y, t.x, t.y]));
    var ln = lanesNow()[t.lane], bottom = 0;
    Array.from(document.querySelectorAll('#g-data [data-data-object="' + id + '"] text')).forEach(function(x){ var bb = x.getBBox(); bottom = Math.max(bottom, bb.y + bb.height); });
    if (!(d.y >= ln.top && bottom <= ln.bottom)) errs.push('leg2: ' + id + ' (to y ' + Math.round(bottom) + ') is not inside its lane ' + JSON.stringify(ln));
  });
  info.lanes = lanesNow();
  var assoc = Array.from(document.querySelectorAll('#g-data [data-data-assoc]')).map(function(p){ return { id: p.getAttribute('data-data-assoc'), dir: p.getAttribute('data-dir'), dash: p.getAttribute('stroke-dasharray') }; });
  info.assoc = assoc;
  var dirOf = {}; assoc.forEach(function(a){ dirOf[a.id] = a.dir; });
  if (assoc.length !== 4 || dirOf.DOA_1 !== 'out' || dirOf.DOA_2 !== 'out' || dirOf.DIA_2 !== 'in' || dirOf.DIA_3 !== 'in' || assoc.some(function(a){ return !a.dash; }))
    errs.push('leg3: expected 4 dotted associations DOA_1/DOA_2 out, DIA_2/DIA_3 in: ' + JSON.stringify(assoc));

  var o1 = strip(buildBpmnXml(state));
  ['dataObject id="DO_Q"', 'dataObjectReference id="R_SENT"', 'dataObjectReference id="R_SIGNED"', 'dataState name="sent"', 'dataState name="signed"',
   'id="DOA_1"', 'id="DOA_2"', 'id="DIA_2"', 'id="DIA_3"'].forEach(function(s2){ if (o1.indexOf(s2) < 0) errs.push('leg4: the save lost ' + s2); });
  state = parseBpmnXml(o1); refreshDisplayIds(); renderAll();   // reopen the save itself (adopt would rename a second copy)
  var o2 = strip(buildBpmnXml(state));
  if (o1 !== o2) errs.push('leg4: a second open -> save differs from the first (lanes grew twice?)');
  info.lanesAfterReopen = lanesNow();

  // 6. T-1372: the import notice says what is drawn, and names as "not drawn" only what is not
  load(window.__MAP__); if (typeof maybeShowLaneFixNotice === 'function') maybeShowLaneFixNotice();
  var n1 = (document.getElementById('lane-fix-msg') || {}).textContent || '';
  info.notice = n1;
  if (!/2 documents drawn/.test(n1) || !/4 links to those tasks/.test(n1) || /but not drawn|not shown yet/.test(n1))
    errs.push('leg6: the notice should say 2 documents and 4 links are drawn and nothing is hidden: ' + JSON.stringify(n1));
  var extra = window.__MAP__.replace('<bpmn:sequenceFlow id="F1"',
    '<bpmn:dataStoreReference id="DS1" name="CRM"/><bpmn:dataObjectReference id="R_LOOSE" name="Memo" dataObjectRef="DO_Q"/><bpmn:sequenceFlow id="F1"');
  load(extra); maybeShowLaneFixNotice();
  var n2 = (document.getElementById('lane-fix-msg') || {}).textContent || '';
  info.noticeExtra = n2;
  // T-1381: data stores are drawn when a task links to them; this added CRM has no link, so it reads "no task links to".
  if (!/1 data store no task links to \\(CRM\\)/.test(n2) || !/1 document no task links to \\(Memo\\)/.test(n2) || !/in the file and saved back unchanged, but not drawn/.test(n2) || !/2 documents drawn/.test(n2))
    errs.push('leg6: with a data store and an unlinked document, both should be NAMED as not drawn: ' + JSON.stringify(n2));

  // 7. T-1596: the document row stands clear of a flow leaving its task through the bottom (drawing only).
  load(window.__BOTTOM__);
  var t1 = state.nodes.filter(function(n){ return n.name === 'Write the sheet'; })[0], t2 = state.nodes.filter(function(n){ return n.name === 'Answer'; })[0];
  var e12 = t1 && t2 && state.edges.filter(function(e){ return findNode(e.source) === t1 && findNode(e.target) === t2; })[0];
  if (!e12) errs.push('leg7: the fixture lost its tasks or its flow');
  else {
    var p0 = computeEdgeGeometry(e12, t1, t2).polyline[0], d1 = dims(t1);
    var g7 = document.querySelector('#g-data [data-data-object="R_SHEET"]');
    if (Math.abs(p0.y - (t1.y + d1.h)) > 1.5) errs.push('leg7: NOT MEASURED: the flow no longer leaves "Write the sheet" through its bottom (' + JSON.stringify(p0) + '); rebuild the fixture');
    else if (!g7) errs.push('leg7: the decision sheet is not drawn');
    else {
      var lo = Infinity, hi = -Infinity;
      Array.from(g7.querySelectorAll('path, text')).forEach(function(x){ var bb = x.getBBox(); lo = Math.min(lo, bb.x); hi = Math.max(hi, bb.x + bb.width); });
      info.leg7 = { flowX: p0.x, doc: [lo, hi] };
      if (p0.x > lo - 8 && p0.x < hi + 8) errs.push('leg7: the flow at x ' + Math.round(p0.x) + ' runs through the document or its label (x ' + Math.round(lo) + '..' + Math.round(hi) + ')');
    }
  }

  // 8. T-1917: the document row stands clear of another step placed where it would go (drawing only).
  load(window.__UNDER__);
  var w8 = state.nodes.filter(function(n){ return n.name === 'Write the candidates'; })[0], o8 = state.nodes.filter(function(n){ return n.name === 'Name the owner'; })[0];
  var g8 = document.querySelector('#g-data [data-data-object="R_CAND"]');
  if (!w8 || !o8) errs.push('leg8: the fixture lost its tasks');
  else if (!g8) errs.push('leg8: the candidates file is not drawn');
  else {
    var dw = dims(w8), od = dims(o8);
    var rowTop = w8.y + dw.h + DATA_DOC_GAP;
    if (!(o8.x < w8.x + dw.w && o8.x + od.w > w8.x && o8.y < rowTop + DATA_DOC_H + 30 && o8.y > w8.y + dw.h))
      errs.push('leg8: NOT MEASURED: "Name the owner" no longer stands under "Write the candidates" where the row goes (' + JSON.stringify([o8.x, o8.y]) + '); rebuild the fixture');
    else {
      var bx = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
      Array.from(g8.querySelectorAll('path, text')).forEach(function(x){ var bb = x.getBBox(); bx.l = Math.min(bx.l, bb.x); bx.r = Math.max(bx.r, bb.x + bb.width); bx.t = Math.min(bx.t, bb.y); bx.b = Math.max(bx.b, bb.y + bb.height); });
      var st = { l: o8.x, r: o8.x + od.w, t: o8.y, b: o8.y + od.h + 14 };   // the step and its id caption
      info.leg8 = { doc: bx, step: st };
      if (bx.l < st.r && bx.r > st.l && bx.t < st.b && bx.b > st.t)
        errs.push('leg8: the candidates file or its label (x ' + Math.round(bx.l) + '..' + Math.round(bx.r) + ', y ' + Math.round(bx.t) + '..' + Math.round(bx.b) + ') stands under "Name the owner" (x ' + st.l + '..' + st.r + ', y ' + st.t + '..' + st.b + ')');
      // round 2: the link to the reader ("Report collisions") ends beside that step's id caption, not under it.
      var rd = state.nodes.filter(function(n){ return n.name === 'Report collisions'; })[0];
      var lk = document.querySelector('#g-data path[data-data-assoc="DIA_1"]');
      var cap = rd && Array.from(document.querySelectorAll('#g-nodes text.node-id-badge, #g-badges text, #g-badges-top text')).filter(function(t){ return t.textContent === displayIdOf(rd); })[0];
      if (!rd || !lk || !cap) errs.push('leg8: NOT MEASURED: the reader, its link or its id caption is missing');
      else {
        var m8 = /L([\\d.-]+),([\\d.-]+)\\s*$/.exec(lk.getAttribute('d')), cb = cap.getBBox();
        var ex = m8 ? +m8[1] : NaN, ey = m8 ? +m8[2] : NaN;
        info.leg8.link = [ex, ey]; info.leg8.caption = [cb.x, cb.y, cb.x + cb.width, cb.y + cb.height];
        if (!(ex === ex) || (ex > cb.x - 2 && ex < cb.x + cb.width + 2 && ey > cb.y - 10 && ey < cb.y + cb.height + 2))
          errs.push('leg8: the link to "Report collisions" ends at ' + Math.round(ex) + ',' + Math.round(ey) + ', under its id caption (x ' + Math.round(cb.x) + '..' + Math.round(cb.x + cb.width) + ')');
      }
    }
  }

  // 9. T-1917 (review round 1): no document label on a step, a step's caption or name, or a flow label (kitchen-sink).
  load(window.__KSINK__);
  setZoom(null);   // at Fit, where the reviewer saw it: the text keeps its legible size, so labels and captions need more room
  var labs9 = Array.from(document.querySelectorAll('#g-data text[data-data-label]'));
  if (labs9.length < 2) errs.push('leg9: NOT MEASURED: kitchen-sink draws ' + labs9.length + ' document label lines (expected its documents); the fixture changed');
  else {
    var bb9 = function(e){ var b = e.getBBox(); return b.width ? { l: b.x, r: b.x + b.width, t: b.y, b: b.y + b.height } : null; };
    var texts9 = Array.from(document.querySelectorAll('#g-nodes text, #g-badges text, #g-badges-top text, #g-edges text.edge-label')), hits9 = [];
    labs9.forEach(function(a){ var A = bb9(a); if (!A) return;
      texts9.forEach(function(t){ var B = bb9(t); if (B && A.l < B.r && B.l < A.r && A.t < B.b && B.t < A.b) hits9.push('"' + a.textContent + '" x "' + t.textContent + '"'); });
      state.nodes.forEach(function(n){ var d = dims(n); if (A.l < n.x + d.w && n.x < A.r && A.t < n.y + d.h && n.y < A.b) hits9.push('"' + a.textContent + '" under ' + n.name); }); });
    info.leg9 = { labels: labs9.length, hits: hits9.length };
    if (hits9.length) errs.push('leg9: document labels overlap: ' + hits9.slice(0, 5).join('; '));
  }

  load(window.__PLAIN__);
  var before = JSON.stringify(state.lanes.map(function(l){ return [l.id, l.height]; }));
  if (document.querySelectorAll('#g-data > *').length) errs.push('leg5: a map without documents drew something in the data layer');
  info.plainLanes = before;
  return { ok: errs.length === 0, errs: errs, info: info, xml: o1 };
})()`;

async function main() {
  if (!existsSync(SRC)) { console.log(JSON.stringify({ ok: false, error: 'designer missing: ' + SRC })); process.exitCode = 2; return; }
  const doc = mkdtempSync(join(tmpdir(), 't1369-doc-'));
  const repo = mkdtempSync(join(tmpdir(), 't1369-repo-'));
  copyFileSync(SRC, join(doc, 'designer.html'));
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let pyErr = ''; py.stderr.on('data', d => pyErr += d.toString());
  const BASE = `http://127.0.0.1:${port}`;
  const udd = makeProfileDir('t1369-udd-');
  const br = spawn(findChrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cl, r = null;
  try {
    let up = false; for (let i = 0; i < 100; i++) { try { const x = await fetch(BASE + '/api/health'); if (x.ok) { up = true; break; } } catch (_) {} await sleep(100); }
    if (!up) throw new Error('sidecar down:\n' + pyErr.slice(-400));
    cl = cdp(await pageWsUrl(await waitPortFile(join(udd, 'DevToolsActivePort')))); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.navigate', { url: `${BASE}/designer.html` });
    await waitReady(cmd); await sleep(300);
    await ev(cmd, `window.__MAP__ = ${JSON.stringify(MAP)}; window.__PLAIN__ = ${JSON.stringify(PLAIN)}; window.__BOTTOM__ = ${JSON.stringify(BOTTOM)}; window.__UNDER__ = ${JSON.stringify(UNDER)}; window.__KSINK__ = ${JSON.stringify(KSINK)};`);
    r = await ev(cmd, ASSERT);
    if (r && r.xml) {
      const p = spawnSync('python3', ['-I', '-c', 'import sys, xml.etree.ElementTree as E; E.fromstring(sys.stdin.buffer.read())'], { input: r.xml });
      if (p.status !== 0) { r.ok = false; r.errs.push('leg4 (expat): ' + String(p.stderr).trim().split('\n').pop()); }
      delete r.xml;
    }
  } catch (e) {
    r = { ok: false, errs: ['run: ' + String(e && e.stack || e)] };
  } finally {
    try { cl && cl.close(); } catch (_) {}
    br.kill('SIGKILL'); py.kill();
    try { rmSync(repo, { recursive: true, force: true }); rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  }
  console.log(JSON.stringify({ ok: !!(r && r.ok), src: SRC, result: r }, null, 2));
  process.exitCode = r && r.ok ? 0 : 1;
}
main();
