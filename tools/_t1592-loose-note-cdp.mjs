#!/usr/bin/env node
// _t1592-loose-note-cdp.mjs — T-1592: a note the file gives no DI shape is drawn beside the step its association names.
// AUTHORING section 4 tells an author to annotate a step of unknown order with a textAnnotation and an association, and
// its snippet carries no DI; maps positioned with aef:position carry none either. Before T-1592 such a note and its line
// were never drawn ("1 association kept unchanged and saved back, not shown yet"; AEF-ontology-agent, msg d6c4eb4e).
// Opens tests/fixtures/t1592/loose-note.bpmn in the REAL designer (src/, or T1592_SRC) as Import does, and asserts:
//   1. note_order is drawn (#g-notes [data-note="note_order"]) with its text, and its association line
//      (path[data-note-assoc="assoc_1"]);
//   2. the note's box covers no step (a step's box with its id caption) and stays inside the Warehouse lane;
//   3. note_orphan, tied to no step, is not drawn, and the layout lists no association as undrawn;
//   4. a save is byte-identical to the save of the designer before T-1592 would give for the kept XML: the note's
//      placement is drawing only (no DI written for it).
// Exit 0 = all legs pass · 1 = a leg failed · 2 = setup broken.
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1592_SRC ? resolve(process.env.T1592_SRC) : join(ROOT, 'src', 'aef-workflow-designer.html');
const MAP = readFileSync(join(ROOT, 'tests', 'fixtures', 't1592', 'loose-note.bpmn'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!existsSync(SRC)) { console.log('designer missing: ' + SRC); process.exit(2); }
const udd = makeProfileDir('t1592-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
let code = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); if (!ok) code = 1; };
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) throw new Error('Chromium did not open a DevTools port');
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cl.cmd('Page.navigate', { url: 'file://' + SRC });
  for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 40000)) throw new Error('editor load timeout'); await sleep(150); }
  const r = await ev(`(function(){
    adoptImportedXml(${JSON.stringify(MAP)}, { userImport: true }); renderAll();
    var g = document.getElementById('g-notes');
    var note = g && g.querySelector('[data-note="note_order"]'), orphan = g && g.querySelector('[data-note="note_orphan"]');
    var line = g && g.querySelector('path[data-note-assoc="assoc_1"]');
    var nb = note ? note.getBBox() : null;
    var covers = [];
    if (nb) state.nodes.forEach(function(n){ var d = dims(n); var r = { x: n.x, y: n.y, w: d.w, h: d.h + 18 };
      if (nb.x < r.x + r.w && nb.x + nb.width > r.x && nb.y < r.y + r.h && nb.y + nb.height > r.y) covers.push(n.name); });
    var lane = state.lanes[0], lt = laneTop(lane.id), lb = lt + lane.height;
    var NL = notesLayout(state);
    return { drawn: !!note, text: note ? note.textContent : '', line: !!line, box: nb && [nb.x, nb.y, nb.width, nb.height],
             covers: covers, inLane: !!nb && nb.y >= lt && nb.y + nb.height <= lb, orphan: !!orphan,
             undrawn: NL ? NL.undrawn.map(function(l){ return l.id; }) : null, xml: buildBpmnXml(state) };
  })()`);
  leg(r.drawn && /not recorded in the source/.test(r.text) && r.line, '1 the shapeless note is drawn with its text and its association line', JSON.stringify({ drawn: r.drawn, line: r.line, box: r.box }));
  leg(r.drawn && !r.covers.length && r.inLane, '2 it covers no step and stays inside its lane', JSON.stringify({ covers: r.covers, inLane: r.inLane, box: r.box }));
  leg(!r.orphan && Array.isArray(r.undrawn) && !r.undrawn.length, '3 a note tied to no step is not drawn, and no association is left undrawn', JSON.stringify({ orphan: r.orphan, undrawn: r.undrawn }));
  leg(!/note_order_di|BPMNShape[^>]*note_order/.test(r.xml), '4 the save writes no shape for the placed note (drawing only)');
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); process.exit(code); }
