#!/usr/bin/env node
// _t1249-v11-io-cdp.mjs — T-1249 (slice 1 of T-1242): the designer SHOWS every mapping v1.1 io construct, read-only,
// and saves it byte-exactly. Standard: AEF's aef-bpmn-mapping-v1.1-io.md (T-4548); fixtures are its section-11 worked
// examples plus AEF's FULL case (test_t4549_aef_io_v11_roundtrip.py), wrapped in a minimal map in the designer's own
// layout. Drives the REAL editor runtime (parseBpmnXml -> buildBpmnXml, renderProperties) headless:
//   a. each v1.1 example map opens and saves with every <aef:io> block, and the process-level <aef:meta>
//      (mappingVersion, aef:prefixes), byte-identical; a second save equals the first;
//   b. every tracked .bpmn that carries aef:input/aef:output: io bytes unchanged after open + save;
//   c. greenfield's VZN-T1 v29 (client material, read in place, never printed): io bytes unchanged. Absent = not measured;
//   d. the io panel shows each construct of a v1.1 step, and the workflow panel mappingVersion and the prefixes
//      (asserted on DOM text), with no new input/select inside the v1.1 display (read-only);
//   e. a v1 io with no attribute beyond name/type/required shows no v1.1 section, and its row is exactly the editable
//      row it was before;
//   f. T-1304: greenfield's style A (ref="nid:attr-…" role dataType, in a map with no mappingVersion and no prefixes,
//      as VZN-T1) shows ref, dataType and role, and derives no fieldRef. Leg c measured VZN-T1 by bytes only, so a hidden
//      ref/dataType passed it; this leg asserts what is SHOWN;
//   g. T-1304: the same io in a map declaring its prefix kind="field": ref is read as fieldRef (derived) and shown once.
// T1249_SRC substitutes another designer file (e.g. the pre-T-1249 source). T1249_BITE=display runs a temp copy whose
// display function returns nothing: leg d must go red. Exit 0 = all legs green; 1 = a leg failed; 2 = misconfig.
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const SRC = process.env.T1249_SRC || join(REPO, 'src/aef-workflow-designer.html');
const BITE = process.env.T1249_BITE || '';
const VZN = process.env.T1249_VZN || join(REPO, '.context/working/intake-t4415/greenfield/VZN-T1-v29-nodoc.bpmn');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof parseBpmnXml==='function'&&typeof buildBpmnXml==='function'&&typeof refreshDisplayIds==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }

// ── fixtures: the section-11 worked examples and AEF's FULL case, verbatim, one io per line block ──
const AEF = 'http://anchorpoint.framework/aef/extensions';
const V11_META = [
  '<aef:meta mappingVersion="1.1">',
  '  <aef:prefixes>',
  '    <aef:prefix name="sfdc" iri="https://example.org/sfdc#" system="sys:salesforce" kind="field"/>',
  '    <aef:prefix name="tacton" iri="https://example.org/tacton#" kind="type"/>',
  '  </aef:prefixes>',
  '</aef:meta>'];
const EX = {
  h042: ['<aef:output typeRef="tacton:Opportunity" operation="upsert">',
    '  <aef:field fieldRef="tacton:Opportunity.crmOppExtId" role="match"/>',
    '  <aef:field fieldRef="tacton:Opportunity.name" role="write"/>',
    '  <aef:field fieldRef="tacton:Opportunity.accountId" role="create"/>',
    '</aef:output>'],
  // T-1948 (AEF's task-lifecycle v7, found by the T-1945 dogfood): an attribute single-quoted because its value holds
  // double quotes must come back byte for byte; the serializer used to rewrite it as "...&quot;...&quot;..."
  quoted: ['<aef:output typeRef="sfdc:Contact" operation="update">',
    '  <aef:field fieldRef="sfdc:Contact.Id" role="match"/>',
    "  <aef:expect path=\"Status\" const=\"archived\" description='set by \"archive\" (see the \"retention\" rule)'/>",
    '</aef:output>'],
  account: ['<aef:output typeRef="sfdc:Account" targetSystem="sys:salesforce" operation="create">',
    '  <aef:field fieldRef="sfdc:Account.Name" role="write"/>',
    '  <aef:field path="Phone" role="write"/>',
    '  <aef:field path="OwnerId" role="write" required="true"/>',
    '</aef:output>'],
  styleB: ['<aef:output typeRef="sfdc:Opportunity" operation="update">',
    '  <aef:field fieldRef="sfdc:Opportunity.Id" role="match"/>',
    '  <aef:expect path="StageName" const="Closed Won"/>',
    '</aef:output>'],
  deletes: ['<aef:output typeRef="sfdc:Contact" operation="update">',
    '  <aef:field fieldRef="sfdc:Contact.Id" role="match"/>',
    '  <aef:expect path="Status" const="archived"/>',
    '</aef:output>',
    '<aef:output typeRef="sfdc:Contact" operation="delete">',
    '  <aef:field fieldRef="sfdc:Contact.Id" role="match"/>',
    '  <aef:expect fieldRef="sfdc:Contact.Id" absent="true"/>',
    '</aef:output>'],
  full: ['<aef:input name="opp" typeRef="sf:Opportunity" sourceSystem="sys:crm" required="true" cardinality="one" conceptRef="biz:Deal" ref="nid:x" dataType="id">',
    '  <aef:field path="LineItems[]" cardinality="many"><aef:when path="Kind" const="TradeIn"/></aef:field>',
    '  <aef:expect path="Status"><aef:value>Won</aef:value><aef:value>Closed Won</aef:value></aef:expect>',
    '  <aef:expect path="Amount" minimum="10000" exclusiveMaximum="1e9" pattern="^[0-9]+$"/>',
    '  <aef:expect path="Notes" description="free text" ruleRef="rules:notes" ruleLanguage="shacl" present="true"/>',
    '  <aef:expect path="Horizon" null="true"/>',   // T-1931: key present, value null (AEF update-task.sh on archive)
    '  <aef:example path="Amount" value="12500"/>',
    '</aef:input>',
    '<aef:input fieldRef="sfdc:Opportunity.Id" role="read" type="ref"/>',
    '<aef:output schemaRef="https://example.org/s.json" operation="read" targetSystem="sys:erp"/>'],
};
const ind = (lines, n) => lines.map(l => ' '.repeat(n) + l).join('\n');
// A minimal map in the designer's own layout (process ext at 6, node ext at 8, io items at 10, io children at 12), so a
// byte comparison measures the io, not the designer's indentation. stepMeta: an optional step-level aef:meta line.
function v11Map(key, ioLines, opts = {}) {
  const meta = opts.noMeta ? '' : ind(opts.meta || V11_META, 6) + '\n';
  const stepMeta = opts.stepMeta ? `        ${opts.stepMeta}\n` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="${AEF}" id="Definitions_${key}" targetNamespace="https://aef.anchorpoint.dev/workflows">
  <bpmn:process id="Process_${key}" isExecutable="true">
    <bpmn:extensionElements>
      <aef:workflowMeta id="${key}" version="1" schemaVersion="2" title="${key}" tier_default="1"/>
${meta}    </bpmn:extensionElements>
    <bpmn:startEvent id="Start_1" name="Start"/>
    <bpmn:serviceTask id="Task_1" name="Sync ${key}">
      <bpmn:extensionElements>
        <aef:uid value="t1249_${key}"/>
${stepMeta}        <aef:io>
${ind(ioLines, 10)}
        </aef:io>
      </bpmn:extensionElements>
    </bpmn:serviceTask>
    <bpmn:endEvent id="End_1" name="End"/>
    <bpmn:sequenceFlow id="f1" sourceRef="Start_1" targetRef="Task_1"/>
    <bpmn:sequenceFlow id="f2" sourceRef="Task_1" targetRef="End_1"/>
  </bpmn:process>
</bpmn:definitions>
`;
}
const FIXTURES = Object.entries(EX).map(([k, v]) => ({ key: k, xml: v11Map(k, v) }));
// leg d: a step with a step default (sourceSystem on the step's aef:meta) and an io whose system comes from a prefix
const DISPLAY = v11Map('display', [...EX.full, ...EX.h042, ...EX.styleB, ...EX.account.slice(0, 2), '</aef:output>',
  '<aef:input name="acct" fieldRef="sfdc:Account.Id" role="match"/>'], { stepMeta: '<aef:meta sourceSystem="sys:crm-default"/>' });
// T-1939: a v1 step with one named row and one blank row (a freshly added, still empty io): the badge counts only the first
const V1_BLANK = v11Map('v1blank', ['<aef:input name="owner" type="string" required="true"/>', '<aef:input name="" type="string"/>'], { noMeta: true });
const V1 = v11Map('v1', ['<aef:input name="owner" type="string" required="true"/>', '<aef:output name="assignment" type="ref"/>'], { noMeta: true });
// T-1304: greenfield's style A as VZN-T1 writes it (synthetic values): v1 attributes, no mappingVersion, no prefixes
const STYLE_A_IO = ['<aef:input name="sfdc:Opportunity.Id" type="object" ref="nid:attr-opportunity-id" role="read" dataType="id"/>',
  '<aef:output name="tacton:Account.companyName" type="object" ref="nid:attr-account-company" role="write" dataType="reference"/>'];
const STYLE_A = v11Map('stylea', STYLE_A_IO, { noMeta: true });
const STYLE_A_FIELD = v11Map('styleaf', ['<aef:input name="sfdc:Opportunity.Id" type="object" ref="sfdc:Opportunity.Id" role="read" dataType="id"/>'],
  { meta: ['<aef:meta>', '  <aef:prefixes>', '    <aef:prefix name="sfdc" iri="https://example.org/sfdc#" kind="field"/>', '  </aef:prefixes>', '</aef:meta>'] });

function trackedMaps() {
  const files = execFileSync('git', ['ls-files', '*.bpmn'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean);
  const seen = new Set(), out = [];
  for (const f of files) {
    const t = readFileSync(join(REPO, f), 'utf8');
    if (!/<aef:(input|output)\b/.test(t)) continue;
    const h = createHash('sha256').update(t).digest('hex');
    if (seen.has(h)) continue;
    seen.add(h); out.push({ key: f, xml: t });
  }
  return out;
}

const PAGE = `(function(){
  function strip(x){ return x.replace(/<!--[\\s\\S]*?-->/g, ''); }
  var IO = /<aef:io>[\\s\\S]*?<\\/aef:io>|<aef:io\\/>/g;
  var PMETA = /<bpmn:process\\b[\\s\\S]*?<bpmn:extensionElements>([\\s\\S]*?)<\\/bpmn:extensionElements>/;
  function procMeta(x){ var m = strip(x).match(PMETA); return m ? (m[1].match(/<aef:meta\\b[\\s\\S]*?(?:\\/>|<\\/aef:meta>)/g) || []) : []; }
  function ioByStep(x){
    var o = {}, parts = strip(x).split('<bpmn:extensionElements>');
    for (var i = 1; i < parts.length; i++) {
      var body = parts[i].split('</bpmn:extensionElements>')[0], io = body.match(IO);
      if (!io) continue;
      // the step: the id of the BPMN element that owns this extensionElements, else its aef:uid
      var uid = body.match(/<aef:uid value="([^"]*)"/), owner = parts[i - 1].match(/<bpmn:\w+\b[^>]*?\sid="([^"]*)"[^>]*>\s*$/);
      var k = owner ? 'id:' + owner[1] : uid ? uid[1] : '#' + i;
      while (o[k] !== undefined) k += "'";
      o[k] = io.join('');
    }
    return o;
  }
  // a content-free description of how two io blocks differ (VZN-T1 is client material: never print its bytes)
  function kind(p, q){
    if (q === undefined) return 'dropped';
    if (p.replace(/>\\s+</g, '><') === q.replace(/>\\s+</g, '><')) return 'whitespace-between-elements';
    var tags = function(x){ return (x.match(/<aef:(input|output)\\b/g) || []).join(','); };
    if (tags(p) !== tags(q)) return 'io item order or count';
    var norm = function(x){ return x.replace(/<([^\\s>\\/]+)((?:\\s+[^\\s=>]+="[^"]*")*)\\s*(\\/?)>/g, function(m, t, at, sl){ return '<' + t + ' ' + (at.match(/[^\\s=]+="[^"]*"/g) || []).sort().join(' ') + sl + '>'; }).replace(/>\\s+</g, '><'); };
    if (norm(p) === norm(q)) return 'attribute order';
    return 'value or element (len ' + p.length + ' -> ' + q.length + ')';
  }
  window.__round = function(xml, withMeta){
    var r = { io: 0, ioDiff: [], meta: 0, metaDiff: false, second: true };
    state = parseBpmnXml(xml); refreshDisplayIds();
    // how much of the new state a map needs (a map the designer wrote should need none of it)
    r.kept = state.nodes.filter(function(n){ return n.io && n.io.kept; }).length;
    r.raw = state.nodes.reduce(function(c, n){ return c + ((n.io && n.io.inputs) || []).concat((n.io && n.io.outputs) || []).filter(function(i){ return i.raw; }).length; }, 0);
    r.procMeta = (state.procMetaKept || []).length;
    var out = buildBpmnXml(state);
    // io blocks keyed by their step's aef:uid (the designer may emit the steps in another order; that is not io bytes)
    var a = ioByStep(xml), b = ioByStep(out), ka = Object.keys(a);
    r.io = ka.length; r.outIo = Object.keys(b).length; r.sameKeys = ka.filter(function(k){ return k in b; }).length;
    if (ka.length !== Object.keys(b).length) r.ioDiff.push('count ' + ka.length + ' -> ' + Object.keys(b).length);
    if (r.sameKeys === ka.length) ka.forEach(function(k){ if (a[k] !== b[k]) r.ioDiff.push(kind(a[k], b[k])); });
    else {   // the designer re-identified the steps (a map with no aef:uid): compare the blocks as a sorted multiset
      var sa = ka.map(function(k){ return a[k]; }).sort(), sb = Object.keys(b).map(function(k){ return b[k]; }).sort();
      sa.forEach(function(x, i){ if (x !== sb[i]) r.ioDiff.push(kind(x, sb[i])); });
      r.pairing = 'multiset';
    }
    if (withMeta) { var ma = procMeta(xml), mb = procMeta(out); r.meta = ma.length; r.metaDiff = ma.join('') !== mb.join(''); }
    state = parseBpmnXml(out); refreshDisplayIds();
    r.second = strip(buildBpmnXml(state)) === strip(out);
    return r;
  };
  // T-1949: every step with io in a map, Technical details opened: the elements wider than their box (text out of its column)
  window.__clipAll = function(xml){
    state = parseBpmnXml(xml); refreshDisplayIds();
    var out = [], steps = 0;
    state.nodes.forEach(function(n){
      var io = n.io || {}; if (!((io.inputs || []).length + (io.outputs || []).length)) return;
      steps++;
      selection = { kind: 'node', id: n.id }; multiSelect = new Set([n.id]); renderProperties();
      var p = document.getElementById('properties');
      p.querySelectorAll('.io-v11-tech').forEach(function(x){ x.open = true; });
      Array.from(p.querySelectorAll('.io-v11 *')).forEach(function(x){
        if (x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 1) out.push(n.id + ' ' + x.className + ': ' + (x.textContent || '').slice(0, 40)); });
    });
    selection = null; multiSelect = new Set(); renderProperties();
    return { steps: steps, clipped: out };
  };
  // T-1939: the step's io badge as drawn on the canvas, beside the io rows the model holds for it
  window.__badge = function(xml, uid){
    state = parseBpmnXml(xml); refreshDisplayIds(); renderAll();
    var n = state.nodes.filter(function(x){ return x.uid === uid; })[0];
    var t = document.querySelector('text.node-io-badge[data-iob="' + uid + '"]');
    return { badge: t ? t.textContent : '', ins: ((n.io || {}).inputs || []).length, outs: ((n.io || {}).outputs || []).length };
  };
  window.__show = function(xml, uid){
    state = parseBpmnXml(xml); refreshDisplayIds();
    var n = state.nodes.filter(function(x){ return x.uid === uid; })[0];
    selection = { kind: 'node', id: n.id }; multiSelect = new Set([n.id]); renderProperties();
    var p = document.getElementById('properties');
    var v11 = Array.from(p.querySelectorAll('.io-v11'));
    // T-1943: the hierarchy's parts: head lines, what is visible, and the closed Technical details (textContent)
    // T-1943: with every Technical details opened, no element inside an io block may be wider than its box (clipped)
    var dsOpen = Array.from(p.querySelectorAll('.io-v11-tech')); dsOpen.forEach(function(x){ x.open = true; });
    var clipped = Array.from(p.querySelectorAll('.io-v11 *')).filter(function(x){ return x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 1; })
      .map(function(x){ return x.className + ': ' + (x.textContent || '').slice(0, 40); });
    dsOpen.forEach(function(x){ x.open = false; });
    // T-1943 review: a head stays on one line where it fits; when a long object pushes the system phrase on, it moves WHOLE
    // to the next line (round 3, style A): the verb never sits alone, and neither the object nor the system phrase splits.
    // Fails: a system phrase taller than one line, or a verb on a line of its own.
    var tallHeads = Array.from(p.querySelectorAll('.io-v11-head')).filter(function(h){
      var sp = h.querySelector('.io-v11-sys'), vb = h.querySelector('.io-v11-verb'), ob = h.querySelector('.io-v11-obj');
      var lh = sp ? parseFloat(getComputedStyle(sp).lineHeight) || 16 : 16;
      var spSplit = sp && sp.getClientRects().length > 1;
      var verbAlone = vb && ob && Math.abs(vb.getBoundingClientRect().top - ob.getBoundingClientRect().top) > lh / 2;
      return spSplit || verbAlone; }).map(function(h){ return h.innerText.replace(/\\s+/g, ' ').trim(); });
    var r = { tallHeads: tallHeads, clipped: clipped, titles: Array.from(p.querySelectorAll('.io-v11 [title]')).map(function(e){ return e.title; }),
              heads: Array.from(p.querySelectorAll('.io-v11-head')).map(function(e){ return e.innerText.replace(/\\s+/g, ' ').trim(); }),
              techText: Array.from(p.querySelectorAll('.io-v11-tech')).map(function(e){ return e.textContent; }).join('\\n'),
              techOpen: p.querySelectorAll('.io-v11-tech[open]').length, tech: p.querySelectorAll('.io-v11-tech').length,
              text: p.innerText, v11: v11.length, v11Text: v11.map(function(e){ return e.innerText.replace(/\\u00a0/g, ' '); }).join('\\n'),   // T-1949: an operator's non-breaking space reads as a space
              v11Inputs: v11.reduce(function(s, e){ return s + e.querySelectorAll('input,select,textarea,[contenteditable="true"]').length; }, 0),
              rows: Array.from(p.querySelectorAll('.io-row')).map(function(r){ return r.querySelectorAll('input,select,textarea').length; }) };   // T-1305: the name may be a textarea
    selection = null; multiSelect = new Set(); renderProperties();
    r.wfText = p.innerText; r.wfV11 = p.querySelectorAll('.wf-v11').length;
    return r;
  };
})()`;

async function main() {
  if (!existsSync(SRC)) { console.log(JSON.stringify({ ok: false, error: 'designer missing: ' + SRC })); process.exitCode = 2; return; }
  const doc = mkdtempSync(join(tmpdir(), 't1249-doc-'));
  const repo = mkdtempSync(join(tmpdir(), 't1249-repo-'));
  let html = readFileSync(SRC, 'utf8');
  if (BITE === 'display') {
    const before = html;
    html = html.replace(/function ioV11Block\(([^)]*)\) \{/, 'function ioV11Block($1) { return null;');
    html = html.replace(/function wfV11Section\(([^)]*)\) \{/, 'function wfV11Section($1) { return null;');
    if (html === before) { console.log(JSON.stringify({ ok: false, error: 'bite: display functions not found' })); process.exitCode = 2; return; }
  }
  writeFileSync(join(doc, 'designer.html'), html);
  mkdirSync(join(doc, 'rendered'), { recursive: true });
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let pyErr = ''; py.stderr.on('data', d => pyErr += d.toString());
  const BASE = `http://127.0.0.1:${port}`;
  const udd = makeProfileDir('t1249-udd-');
  const br = spawn(findChrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cl;
  const legs = {}, errs = [];
  try {
    let up = false; for (let i = 0; i < 100; i++) { try { const r = await fetch(BASE + '/api/health'); if (r.ok) { up = true; break; } } catch (_) {} await sleep(100); }
    if (!up) throw new Error('sidecar down:\n' + pyErr.slice(-400));
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdp(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.navigate', { url: `${BASE}/designer.html` });
    await waitReady(cmd); await sleep(300);
    await ev(cmd, PAGE);
    const round = (xml, withMeta) => ev(cmd, `window.__round(${JSON.stringify(xml)}, ${!!withMeta})`);

    // a. section-11 examples + FULL
    legs.a = { maps: 0, io: 0, failed: [] };
    for (const f of FIXTURES) {
      const r = await round(f.xml, true);
      legs.a.maps++; legs.a.io += r.io;
      if (r.ioDiff.length || r.metaDiff || r.meta !== 1 || !r.second) legs.a.failed.push({ key: f.key, ioDiff: r.ioDiff, metaKept: r.meta === 1 && !r.metaDiff, second: r.second });
    }
    if (legs.a.failed.length) errs.push('a: ' + legs.a.failed.length + ' v1.1 example map(s) changed io or process aef:meta bytes');

    // b. tracked maps
    legs.b = { maps: 0, io: 0, failed: [] };
    for (const f of trackedMaps()) {
      const r = await round(f.xml, false);
      legs.b.maps++; legs.b.io += r.io;
      if (r.kept || r.raw || r.procMeta) legs.b.usesNewState = (legs.b.usesNewState || []).concat([{ key: f.key, keptBlocks: r.kept, rawItems: r.raw, procMeta: r.procMeta }]);
      if (r.ioDiff.length) legs.b.failed.push({ key: f.key, ioDiff: r.ioDiff.slice(0, 5) });
    }
    if (!legs.b.maps) errs.push('b: no tracked map with io found');
    if (legs.b.failed.length) errs.push('b: ' + legs.b.failed.length + ' tracked map(s) changed io bytes');

    // c. VZN-T1 (client material: counts only, nothing from the file is printed)
    if (existsSync(VZN)) {
      const r = await round(readFileSync(VZN, 'utf8'), false);
      legs.c = { measured: true, ioBlocks: r.io, keptBlocks: r.kept, rawItems: r.raw, changedBlocks: r.ioDiff.length, how: Array.from(new Set(r.ioDiff)), outIo: r.outIo, pairing: r.pairing || 'by step', second: r.second };
      if (r.ioDiff.length || !r.io) errs.push('c: VZN-T1 io bytes changed (' + r.ioDiff.length + ' block(s))');
    } else legs.c = { measured: false, note: 'VZN-T1 not present: not measured' };

    // d. display
    const d = await ev(cmd, `window.__show(${JSON.stringify(DISPLAY)}, 't1249_display')`);
    if (process.env.T1249_DUMP) { console.log(JSON.stringify({ heads: d.heads, visible: d.v11Text, tech: d.techText, titles: d.titles, techOpen: d.techOpen, tech_n: d.tech }, null, 1)); }   // T-1943: a look at what the panel renders
    // T-1943 (T-1937 GO, slice A): object -> fields -> rules. The head line names verb, object and system; rules read
    // as phrases under their field; the raw XML is in each rule's tooltip; the rest sits in a CLOSED Technical details.
    // the head names the short system only (T-1943 review: the derivation note pushed it to a second line); where a
    // derived system came from is the system's tooltip and a Technical details row (techWant below)
    // operator, 2026-12-26: always the direction and the system: "from X" / "to X", or "system not named"
    const headWant = ['READS Opportunity from crm', 'READS Opportunity.Id from crm-default',
      'WRITES schema s.json to erp', 'WRITES Opportunity to \u2014 system not named', 'WRITES Opportunity to salesforce',
      'WRITES Account to salesforce'];
    const headMiss = headWant.filter(w => (d.heads || []).indexOf(w) < 0);
    // operator, 2026-12-26: operators (= ≥ ≤ > <, | between values, & between one field's checks), states as tokens,
    // and a condition labelled "condition"
    const want = ['one record', 'LineItems[]', 'list', 'condition when Kind = TradeIn', 'Status', '= Won | Closed Won',
      'Amount', '\u2265 10000 & < 1e9 & matches ^[0-9]+$', 'e.g. 12500', 'is_present', 'means: free text',
      'rule rules:notes (shacl)', 'Horizon', 'is_null', 'update, or create if missing', 'crmOppExtId', 'key finds the record',
      'written', 'set when created', 'StageName', '= Closed Won', 'Technical details'];
    const miss = want.filter(w => d.v11Text.indexOf(w) < 0).concat(headMiss.map(h => 'head "' + h + '"'));
    const rawVisible = ['minimum 10000', 'exclusiveMaximum', 'const TradeIn', 'null true', 'typeRef', 'conceptRef', 'at least', 'less than', 'is one of'].filter(w => d.v11Text.indexOf(w) >= 0);
    if (rawVisible.length) errs.push('d: a raw keyword is still visible: ' + rawVisible.join(' | '));
    const techWant = ['typeRef', 'sf:Opportunity', 'conceptRef', 'biz:Deal', 'sys:crm', 'nid:x (v1 attribute)', 'dataType',
      'tacton:Opportunity.crmOppExtId', 'sys:crm-default (derived \u00b7 step default)',
      'sys:salesforce (derived \u00b7 from its prefix sfdc)', 'schemaRef', 'https://example.org/s.json', 'sys:erp', 'upsert'];
    const techMiss = techWant.filter(w => (d.techText || '').indexOf(w) < 0);
    if (techMiss.length) errs.push('d: Technical details lacks ' + techMiss.join(' | '));
    if ((d.tallHeads || []).length) errs.push('d: a head line splits its system phrase or leaves the verb alone: ' + d.tallHeads.join(' | '));
    if ((d.clipped || []).length) errs.push('d: clipped inside an io block (details open): ' + d.clipped.slice(0, 5).join(' | '));
    if (d.techOpen || d.tech !== d.v11) errs.push('d: Technical details should be one per block (' + d.v11 + '), all closed; saw ' + d.tech + ', ' + d.techOpen + ' open');
    const tWant = ['minimum="10000"', 'exclusiveMaximum="1e9"', 'pattern="^[0-9]+$"', 'present="true"', 'null="true"',
      'aef:value: Won, Closed Won', 'role="match"', 'aef:when const="TradeIn"', 'aef:example value="12500"'];
    const tMiss = tWant.filter(w => (d.titles || []).indexOf(w) < 0);
    if (tMiss.length) errs.push('d: the raw XML is not in the tooltip for ' + tMiss.join(' | '));
    const wfWant = ['mappingVersion', '1.1', 'sfdc', 'https://example.org/sfdc#', 'sys:salesforce', 'field', 'tacton', 'https://example.org/tacton#', 'type'];
    const wfMiss = wfWant.filter(w => d.wfText.indexOf(w) < 0);
    legs.d = { v11Blocks: d.v11, missing: miss, wfMissing: wfMiss, editableInV11: d.v11Inputs, wfV11: d.wfV11 };
    if (d.v11 < 5) errs.push('d: expected a v1.1 display on each of the 5+ v1.1 io, saw ' + d.v11);
    if (miss.length) errs.push('d: io panel does not show ' + miss.join(' | '));
    if (!d.wfV11 || wfMiss.length) errs.push('d: workflow panel does not show mappingVersion/prefixes (' + wfMiss.join(' | ') + ')');
    if (d.v11Inputs) errs.push('d: the v1.1 display contains ' + d.v11Inputs + ' editable control(s)');

    // e. v1 io: no v1.1 section, rows unchanged (name input + type select (+ req checkbox))
    const e = await ev(cmd, `window.__show(${JSON.stringify(V1)}, 't1249_v1')`);
    legs.e = { v11Blocks: e.v11, rows: e.rows, wfV11: e.wfV11 };
    if (e.v11 || e.wfV11) errs.push('e: a v1 map shows a v1.1 section');
    if (JSON.stringify(e.rows) !== JSON.stringify([3, 2])) errs.push('e: v1 io rows changed shape ' + JSON.stringify(e.rows));

    // h. T-1939: the io badge counts every io row that carries something (a name, a v1.1 attribute, or a child), as the
    //    panel lists them; a blank row is not counted. Before, it counted named rows only, so unnamed v1.1 io showed as 0.
    const hd = await ev(cmd, `window.__badge(${JSON.stringify(DISPLAY)}, 't1249_display')`);
    const hb = await ev(cmd, `window.__badge(${JSON.stringify(V1_BLANK)}, 't1249_v1blank')`);
    legs.h = { display: hd, v1blank: hb };
    if (hd.badge !== hd.ins + '\u2192' + hd.outs) errs.push('h: the v1.1 step badge reads "' + hd.badge + '", its panel holds ' + hd.ins + ' input(s) and ' + hd.outs + ' output(s)');
    if (hb.badge !== '1\u21920') errs.push('h: a named row plus a blank row should read 1\u21920, read "' + hb.badge + '"');

    // f. T-1304: style A shows ref, dataType and role (one block per io), derives no fieldRef, stays read-only, and is kept
    const f = await ev(cmd, `window.__show(${JSON.stringify(STYLE_A)}, 't1249_stylea')`);
    // T-1943: the ref (a producer's ontology link, T-1304) is the visible object of each head line; role in words;
    // ref and dataType written out in Technical details
    const fHeads = ['READS nid:attr-opportunity-id from \u2014 system not named', 'WRITES nid:attr-account-company to \u2014 system not named'];
    const fMiss = fHeads.filter(h => (f.heads || []).indexOf(h) < 0).map(h => 'head "' + h + '"')
      .concat(['read', 'written'].filter(w => f.v11Text.indexOf(w) < 0))
      .concat(['nid:attr-opportunity-id (v1 attribute)', 'id (informational)', 'reference (informational)', 'role']
        .filter(w => (f.techText || '').indexOf(w) < 0).map(w => 'details "' + w + '"'));
    const fr = await round(STYLE_A, false);
    legs.f = { v11Blocks: f.v11, missing: fMiss, derivedFieldRef: (f.techText || '').indexOf('fieldRef') >= 0 || f.v11Text.indexOf('fieldRef') >= 0, editable: f.v11Inputs, rows: f.rows,
               ioDiff: fr.ioDiff };
    if (f.v11 !== 2) errs.push('f: expected one read-only block per style-A io (2), saw ' + f.v11);
    if (fMiss.length) errs.push('f: style-A io panel does not show ' + fMiss.join(' | '));
    if (legs.f.derivedFieldRef) errs.push('f: a fieldRef was derived although no prefix is declared kind="field"');
    if (f.v11Inputs) errs.push('f: the style-A display contains ' + f.v11Inputs + ' editable control(s)');
    if (fr.ioDiff.length) errs.push('f: style-A io bytes changed on save (' + fr.ioDiff.join(', ') + ')');

    // g. T-1304: declared kind="field" -> ref read as fieldRef, shown once (no separate "ref" line)
    const g = await ev(cmd, `window.__show(${JSON.stringify(STYLE_A_FIELD)}, 't1249_styleaf')`);
    // T-1943: the field it names is the head's object, once; the derivation and dataType are in Technical details, and
    // no separate "ref" row says the same value again
    legs.g = { heads: g.heads, derived: (g.techText || '').indexOf('sfdc:Opportunity.Id (derived \u00b7 from ref)') >= 0,
               refRow: (g.techText || '').indexOf('(v1 attribute)') >= 0, dataType: (g.techText || '').indexOf('id (informational)') >= 0 };
    if (JSON.stringify(g.heads) !== JSON.stringify(['READS Opportunity.Id from \u2014 system not named'])) errs.push('g: the head line should read "READS Opportunity.Id from \u2014 system not named", read ' + JSON.stringify(g.heads));
    if (!legs.g.derived) errs.push('g: ref under a kind="field" prefix is not shown as a derived fieldRef in Technical details');
    if (legs.g.refRow) errs.push('g: the ref value is shown again as a separate ref row');
    if (!legs.g.dataType) errs.push('g: dataType not in Technical details');

    // i. T-1947 (found by the T-1945 dogfood on AEF's maps): a field path that repeats the io's object shows only what
    //    follows it (aef.worker_run.model_used under WorkerRun reads model_used); the full path is in Technical details
    const AEF_DL = join(REPO, 'tests', 'fixtures', 'aef', 'aef-dispatch-loop-v6.bpmn');
    if (existsSync(AEF_DL)) {
      const iv = await ev(cmd, `window.__show(${JSON.stringify(readFileSync(AEF_DL, 'utf8'))}, 'dl_spawn')`);
      legs.i = { heads: iv.heads, shortShown: iv.v11Text.indexOf('model_used') >= 0, prefixShown: iv.v11Text.indexOf('aef.worker_run.') >= 0,
                 fullInDetails: (iv.techText || '').indexOf('aef.worker_run.model_used') >= 0, clipped: iv.clipped };
      if (!legs.i.shortShown || legs.i.prefixShown) errs.push('i: AEF WorkerRun rows should read model_used without the aef.worker_run. prefix');
      if (!legs.i.fullInDetails) errs.push('i: the full path aef.worker_run.model_used is not in Technical details');
      if ((iv.clipped || []).length) errs.push('i: clipped on an AEF step: ' + iv.clipped.slice(0, 3).join(' | '));
    } else legs.i = { measured: false, note: 'tests/fixtures/aef/aef-dispatch-loop-v6.bpmn absent' };

    // j. T-1949 (found by T-1945's review): on every step with io in every AEF map, Technical details open, no text in an
    //    io block leaves its column (multi-value checks wrap between values; long keys break after . or _)
    const AEF_DIR = join(REPO, 'tests', 'fixtures', 'aef');
    if (existsSync(AEF_DIR)) {
      legs.j = { maps: 0, steps: 0, clipped: [] };
      for (const f of readdirSync(AEF_DIR).filter(x => x.endsWith('.bpmn')).sort()) {
        const r = await ev(cmd, `window.__clipAll(${JSON.stringify(readFileSync(join(AEF_DIR, f), 'utf8'))})`);
        legs.j.maps++; legs.j.steps += r.steps;
        r.clipped.forEach(c => legs.j.clipped.push(f.replace(/\.bpmn$/, '') + ' ' + c));
      }
      if (legs.j.clipped.length) errs.push('j: ' + legs.j.clipped.length + ' element(s) out of their column on AEF steps, e.g. ' + legs.j.clipped.slice(0, 4).join(' | '));
    } else legs.j = { measured: false, note: 'tests/fixtures/aef absent' };

    const ok = errs.length === 0;
    console.log(JSON.stringify({ ok, src: SRC, bite: BITE || null, errs, legs }, null, 2));
    process.exitCode = ok ? 0 : 1;
  } catch (e) {
    console.log(JSON.stringify({ ok: false, error: String(e && e.stack || e), legs }, null, 2));
    process.exitCode = 1;
  } finally {
    try { cl && cl.close(); } catch (_) {}
    try { br.kill('SIGKILL'); } catch (_) {}
    try { py.kill('SIGKILL'); } catch (_) {}
    for (const d of [doc, repo, udd]) { try { rmSync(d, { recursive: true, force: true }); } catch (_) {} }
  }
}
main();
