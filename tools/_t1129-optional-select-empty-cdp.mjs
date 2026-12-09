#!/usr/bin/env node
// _t1129-optional-select-empty-cdp.mjs — T-1129: an optional select must offer an empty choice, or an unset field
// DISPLAYS its first option (and writes it on any change). Drives the REAL editor:
//   A  guard: every FIELD_META entry with special 'select' starts with '' (the next optional select cannot repeat it)
//   B  live DOM: an unset Agent type (service task) and an unset Decision owner (gateway) read '' in the details view
//   C  choosing a value writes it to the model and the export; choosing '' again removes it from the export
//   D  an element that HAS a value still shows it
//   E  export of every examples/ file byte-identical to the 0.17.0 release's (no value changed by the fix)
//   node tools/_t1129-optional-select-empty-cdp.mjs [--designer PATH]   (the 0.17.0 designer must FAIL A and B)
// Exit 0 = pass; 1 = assertion failed; 2 = misconfig.
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const argv = process.argv.slice(2);
const DESIGNER = (argv.indexOf('--designer') >= 0 && argv[argv.indexOf('--designer') + 1]) || join(REPO, 'src', 'aef-workflow-designer.html');
const BASELINE = join(REPO, 'dist', 'aef-workflow-designer-0.17.0.html');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof adoptImportedXml==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }

const LOAD = xml => `(function(){ adoptImportedXml(${JSON.stringify(xml)}, { userImport: true }); renderAll(); return true; })()`;
const SYN = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="http://anchorpoint.framework/aef/extensions" id="Defs_1" targetNamespace="https://example.invalid/t1129">
  <bpmn:process id="Process_t1129" isExecutable="false">
    <bpmn:laneSet id="LaneSet_1"><bpmn:lane id="lane_a" name="Agent"><bpmn:flowNodeRef>s1</bpmn:flowNodeRef><bpmn:flowNodeRef>s2</bpmn:flowNodeRef><bpmn:flowNodeRef>g1</bpmn:flowNodeRef></bpmn:lane></bpmn:laneSet>
    <bpmn:serviceTask id="s1" name="Unset agent"><bpmn:extensionElements><aef:meta endpoint="svc/call"/></bpmn:extensionElements></bpmn:serviceTask>
    <bpmn:serviceTask id="s2" name="Set agent"><bpmn:extensionElements><aef:meta agentType="human"/></bpmn:extensionElements></bpmn:serviceTask>
    <bpmn:exclusiveGateway id="g1" name="Decide"/>
    <bpmn:sequenceFlow id="f1" sourceRef="s1" targetRef="g1"/>
    <bpmn:sequenceFlow id="f2" sourceRef="g1" targetRef="s2"/>
  </bpmn:process>
</bpmn:definitions>`;
const BYNAME = name => `(state.nodes.find(function(x){ return x.name === ${JSON.stringify(name)}; }) || {}).uid`;
// The select for a field label, in the side panel with every field shown (Show all fields on).
const SELVAL = (uid, label) => `(function(){ setViewPref('showAllFields', true); selection = { kind: 'node', id: ${JSON.stringify(uid)} }; multiSelect = new Set([${JSON.stringify(uid)}]); renderProperties();
  var f = Array.prototype.slice.call(document.querySelectorAll('#properties .field')).find(function(x){ var l = x.querySelector('.field-label'); return l && l.firstChild.textContent.trim() === ${JSON.stringify(label)}; });
  var s = f && f.querySelector('select'); return s ? { value: s.value, options: Array.prototype.map.call(s.options, function(o){ return o.value; }) } : null; })()`;
const CHOOSE = (uid, label, v) => `(function(){ selection = { kind: 'node', id: ${JSON.stringify(uid)} }; renderProperties();
  var f = Array.prototype.slice.call(document.querySelectorAll('#properties .field')).find(function(x){ var l = x.querySelector('.field-label'); return l && l.firstChild.textContent.trim() === ${JSON.stringify(label)}; });
  var s = f.querySelector('select'); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true }));
  return state.nodes.find(function(x){ return x.uid === ${JSON.stringify(uid)}; }).aef.agentType; })()`;

async function exportsOf(cmd, BASE, page, corpus) {
  await cmd('Page.navigate', { url: `${BASE}/${page}` }); await waitReady(cmd); await sleep(300);
  const out = {};
  for (const f of corpus) { await ev(cmd, LOAD(readFileSync(f, 'utf8'))); await sleep(30); out[f] = await ev(cmd, `buildBpmnXml(state)`); }
  return out;
}

async function main() {
  if (!existsSync(DESIGNER) || !existsSync(BASELINE)) { console.log(JSON.stringify({ ok: false, error: 'missing designer or baseline' })); process.exitCode = 2; return; }
  const corpus = [];
  const walk = d => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.bpmn')) corpus.push(p); } };
  walk(join(REPO, 'examples'));
  const doc = mkdtempSync(join(tmpdir(), 't1129-doc-'));
  const repo = mkdtempSync(join(tmpdir(), 't1129-repo-'));
  copyFileSync(DESIGNER, join(doc, 'designer.html'));
  copyFileSync(BASELINE, join(doc, 'baseline.html'));
  mkdirSync(join(doc, 'rendered'), { recursive: true });
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const BASE = `http://127.0.0.1:${port}`;
  const udd = makeProfileDir('t1129-udd-');
  const br = spawn(findChrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1400,900', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const legs = []; const leg = (ok, name, detail) => legs.push({ ok: !!ok, name, detail });
  let cl;
  try {
    for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/api/health'); if (r.ok) break; } catch (_) {} await sleep(100); }
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdp(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.alert = function(){}; window.confirm = function(){ return true; }; try { localStorage.clear(); } catch (_) {}' });
    await cmd('Page.navigate', { url: `${BASE}/designer.html` }); await waitReady(cmd); await sleep(300);

    // A — guard over every select
    const bad = await ev(cmd, `Object.keys(FIELD_META).filter(function(k){ var m = FIELD_META[k]; return m.special === 'select' && (!Array.isArray(m.options) || m.options[0] !== ''); })`);
    leg(bad.length === 0, 'A every optional select in FIELD_META starts with an empty choice', bad);

    // B — live DOM, unset
    await ev(cmd, LOAD(SYN)); await sleep(150);
    const U = await ev(cmd, BYNAME('Unset agent')), S = await ev(cmd, BYNAME('Set agent')), G = await ev(cmd, BYNAME('Decide'));
    const a = await ev(cmd, SELVAL(U, 'Agent type'));
    const gTypes = await ev(cmd, `Object.keys(AEF_FIELDS).filter(function(t){ return (AEF_FIELDS[t] || []).indexOf('decisionOwner') >= 0; })`);
    const g = gTypes.includes('exclusiveGateway') ? await ev(cmd, SELVAL(G, 'Decision owner')) : { value: '', options: [''], note: 'decisionOwner not offered on exclusiveGateway: ' + gTypes.join(',') };
    leg(a && a.value === '' && g && g.value === '', 'B unset Agent type and Decision owner display the empty choice', { a, g, gTypes });

    // C — choose, then clear
    const set = await ev(cmd, CHOOSE(U, 'Agent type', 'termlink-worker'));
    const x1 = await ev(cmd, `buildBpmnXml(state)`);
    await ev(cmd, CHOOSE(U, 'Agent type', ''));
    const x2 = await ev(cmd, `buildBpmnXml(state)`);
    const has = x => /agentType="termlink-worker"/.test(x);
    leg(set === 'termlink-worker' && has(x1) && !has(x2) && !/agentType=""/.test(x2), 'C choose writes it; the empty choice removes it from the export', { set, x1: has(x1), x2: has(x2) });

    // D — a set value still shows
    const d = await ev(cmd, SELVAL(S, 'Agent type'));
    leg(d && d.value === 'human', 'D a set value still shows', d);
    await ev(cmd, `(setViewPref('showAllFields', false), true)`);

    // E — export parity with 0.17.0
    const now = await exportsOf(cmd, BASE, 'designer.html', corpus);
    const was = await exportsOf(cmd, BASE, 'baseline.html', corpus);
    const firstDiff = (a, b) => { const A = a.split('\n'), B = b.split('\n'); for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) return { line: i + 1, now: (A[i] || '').trim().slice(0, 200), was: (B[i] || '').trim().slice(0, 200) }; return null; };
    // A map whose file has no workflowMeta uuid gets a FRESH one minted on every load (by design, T-226), so two
    // loads always differ there; compare without it for those files only.
    // T-1168 changed node ids on purpose (activities-only step numbers): 0.17.0 writes `frw_7_all`, now `frw_gw_all`.
    // E is about field VALUES, so node-id tokens are masked on both sides; every other byte still has to match.
    const ID = /(?<![A-Za-z0-9.-])[a-z][a-z0-9]{1,2}_(?:\d+|start|end|gw|link|error|timer|message|ev)_[a-z0-9-]+(?:_\d+(?![a-z]))?/g;
    // T-1352: T-1262 (0.32.0) changed the container ids on purpose: a save keeps the file's own definitions,
    // collaboration and process ids where 0.17.0 renamed them (customer-refund: process `Pool_customer_refund`,
    // 0.17.0 `Process_customer-refund`). Each side's own container ids are masked as whole attribute values, so
    // their declarations and every reference to them (processRef, bpmnElement) read the same; values still compare.
    const CONT = /<bpmn:(?:definitions|collaboration|participant|process)\b[^>]*?\sid="([^"]+)"/g;
    const maskCont = x => { let y = x; for (const m of new Set(Array.from(x.matchAll(CONT), m => m[1]))) y = y.split(`"${m}"`).join('"CONT"'); return y; };
    // T-1352: two more deliberate changes since 0.17.0. T-1262 keeps the file's isExecutable (0.17.0 added
    // isExecutable="true" to customer-refund, which declares none), and T-1271 keeps nodes in the order the file
    // declares them (0.17.0 grouped them by type). So the attribute is dropped and the export is compared as a sorted
    // list of its blocks (each element, each diagram shape and edge): every block must still match byte for byte.
    const blocks = x => x.replace(/(<bpmn:process\b[^>]*?)\sisExecutable="[^"]*"/g, '$1')
      .split(/\n\s*\n|(?=\n\s*<bpmndi:BPMN(?:Shape|Edge) )/).map(b => b.trim().replace(/[ \t]+/g, ' ')).filter(Boolean).sort().join('\n');
    // T-358 pool half (operator ruling 2026-11-09, AB): a file that declares no participant (customer-refund, written by
    // tools/yaml-to-bpmn.py) no longer gains the collaboration + participant 0.17.0 invented, and is marked
    // poolProvenance on aef:workflowMeta. For such a file only, both are removed from both sides; every other byte
    // still compares. A file that declares its participant is untouched by this.
    // T-1456 (2026-11-20, a deliberate routing change): a loop bar outside the lanes a flow connects costs more, and a
    // side whose ends would land closer than a pitch is re-spread. A corpus file's bends equal the designer's own
    // routing, so a save writes the new routing for exactly these flows. Their waypoint COORDINATES are masked; every
    // other byte of those edges, and every other edge, still compares. Listed by measure (saving before vs after).
    const T1456_REROUTED = { 'promotion-pipeline': ['flow_6', 'flow_7'], 'release-pipeline': ['flow_13', 'flow_14', 'flow_15', 'flow_17'],
      'session-capture': ['flow_4', 'flow_6'], 'task-gate': ['flow_13', 'flow_14'], 'task-lifecycle': ['flow_6', 'flow_9'] };
    // T-1459 (2026-12-05, a deliberate routing change): a flow is no longer drawn through its own source or target; an
    // automatic end keeps a full pitch from a hand-routed end; ends that leave a side on one line are ordered by where
    // they turn. 18 corpus flows in seven maps are drawn differently, so a save writes other waypoints for exactly
    // these. Listed by measure (every examples/ file saved by the designer before the change and after it; nothing but
    // these edges' waypoints differed).
    const T1459_REROUTED = { 'assumption-validation': ['flow_5'], 'error-escalation-ladder': ['flow_6', 'flow_15', 'flow_16'],
      'harvest-pipeline': ['flow_17', 'flow_18', 'flow_20'], 'inception-lifecycle': ['flow_8', 'flow_10'],
      'task-gate': ['flow_3', 'flow_5', 'flow_8', 'flow_10', 'flow_11', 'flow_12'], 'tier0-escalation': ['flow_6'],
      'upgrade-process': ['flow_2', 'flow_3'] };
    // T-1561 (2026-12-06, a deliberate change): a flow end on a gateway or an event is put on the shape's outline, so a
    // save writes other waypoints for exactly these flows (every examples/ file saved before and after; nothing but
    // these edges' waypoints differed).
    const T1561_REROUTED = { 'assumption-validation': ['flow_5'], 'audit-process': ['flow_2', 'flow_3', 'flow_4', 'flow_7', 'flow_8', 'flow_9', 'flow_11', 'flow_14', 'flow_15'],
      'customer-refund': ['flow_3'], 'error-escalation-ladder': ['flow_3', 'flow_4', 'flow_6', 'flow_15', 'flow_16'],
      'harvest-pipeline': ['flow_12', 'flow_14', 'flow_15', 'flow_17', 'flow_18', 'flow_20', 'flow_21', 'flow_22', 'flow_26'],
      'inception-lifecycle': ['flow_8', 'flow_10'], 'inception-review': ['flow_9', 'flow_11'], 'release-pipeline': ['flow_14', 'flow_15', 'flow_16', 'flow_17'],
      'resume-status': ['flow_5', 'flow_6'], 'revisit-due-scan': ['flow_4', 'flow_5'], 'session-handover': ['flow_4'],
      'task-gate': ['flow_3', 'flow_5', 'flow_8', 'flow_11'], 'task-lifecycle': ['flow_2', 'flow_4', 'flow_11', 'flow_12'],
      'tier0-escalation': ['flow_6', 'flow_8', 'flow_9'], 'upgrade-process': ['flow_9', 'flow_10'],
      'verification-gate': ['flow_2', 'flow_3', 'flow_5', 'flow_6', 'flow_7', 'flow_11', 'flow_13'] };
    // T-1558 (2026-12-06, a deliberate change): no two flow ends of one step on one point; listed by measure as above.
    const T1558_REROUTED = { 'audit-process': ['flow_2', 'flow_3', 'flow_4'], 'customer-refund': ['flow_3', 'flow_5'],
      'error-escalation-ladder': ['flow_6', 'flow_7'], 'fabric-blast-radius': ['flow_6'], 'harvest-pipeline': ['flow_12', 'flow_14', 'flow_15'],
      'session-handover': ['flow_4', 'flow_5'], 'task-gate': ['flow_5', 'flow_8'], 'tier0-escalation': ['flow_3'],
      'upgrade-process': ['flow_9', 'flow_10'], 'verification-gate': ['flow_3'] };
    const maskRerouted = (f, x) => {
      const name = f.replace(/^.*\//, '').replace(/\.bpmn$/, '');
      const ids = (T1456_REROUTED[name] || []).concat(T1459_REROUTED[name] || [], T1561_REROUTED[name] || [], T1558_REROUTED[name] || []);
      if (!ids.length) return x;
      return x.replace(/(<bpmndi:BPMNEdge\b[^>]*\sbpmnElement="([^"]+)"[^>]*>)([\s\S]*?)(<\/bpmndi:BPMNEdge>)/g,
        (all, open, id, body, close) => ids.includes(id) ? open + body.replace(/(?:<di:waypoint\b[^>]*\/>\s*)+/, '<di:waypoint (rerouted, T-1456, T-1459, T-1561 or T-1558)/>') + close : all);
    };
    const noPool = f => !/<(?:[A-Za-z0-9_]+:)?participant\b/.test(readFileSync(f, 'utf8'));
    const dropPool = (f, x) => noPool(f) ? x.replace(/\n?[ \t]*<bpmn:collaboration\b[\s\S]*?<\/bpmn:collaboration>\n?/, '\n').replace(/\spoolProvenance="[^"]*"/, '') : x;
    const norm = (f, x0) => { const x = maskRerouted(f, dropPool(f, x0)); return blocks(maskCont((/<aef:workflowMeta[^>]*\suuid="/.test(readFileSync(f, 'utf8')) ? x : x.replace(/(<aef:workflowMeta[^>]*?)\suuid="[^"]*"/, '$1')).replace(ID, 'ID'))); };
    const diffs = corpus.filter(f => norm(f, now[f]) !== norm(f, was[f])).map(f => ({ file: f.replace(REPO + '/', ''), at: firstDiff(norm(f, now[f]), norm(f, was[f])) }));
    leg(diffs.length === 0, `E export of ${corpus.length} examples identical to 0.17.0`, diffs);
  } catch (e) {
    leg(false, 'harness', String(e && e.stack || e));
  } finally {
    try { cl && cl.close(); } catch (_) {}
    br.kill('SIGKILL'); py.kill('SIGKILL');
  }
  const ok = legs.length > 0 && legs.every(l => l.ok);
  for (const l of legs) console.log(`${l.ok ? 'ok  ' : 'FAIL'} ${l.name}${l.ok ? '' : '  ' + JSON.stringify(l.detail).slice(0, 700)}`);
  console.log(`T-1129: ${legs.filter(l => l.ok).length}/${legs.length}`);
  process.exitCode = ok ? 0 : 1;
}
main();
