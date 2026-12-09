#!/usr/bin/env node
// T-884 (arc-005 S4) — the instance overlay, driven in an isolated headless Chromium (own
// --user-data-dir; never the shared MCP browser — G-006) against a static server that serves
// the designer, the REAL task-lifecycle artefact, and a fixture snapshot at api/instances
// (python http.server ignores the query string, so the file answers /api/instances?template=…).
// Legs:
//   L1  picker lists the fixture instance; ?instance= pre-selects it; the option text names task · node · status
//   L2  four states drawn, nothing else: exactly one current (badge "● T-9991"), |done| done, one refused
//       ("⛔ template-flow"), one refused-target; every other node carries no data-instance
//   L3  WRITES NOTHING: buildBpmnXml and every node's aef bag byte-identical before / with / after
//   L4  deselect -> zero [data-instance]; select an unknown id -> "instance not found" option, zero overlay
//   L5  refusal on the current node keeps data-instance="current" AND draws the refused badge (second fixture instance)
//   L6  endpoint absent (second doc root without api/instances) -> picker reads "instances: n/a" (was "unavailable"; shortened by T-1241 for the header width),
//       zero overlay, g.node count == state.nodes.length
// Screenshots (element-level, scale 2): docs/reports/t884-shots/<state>-<s|m|l>.png (12) + picker.png.
// Exit 0 = all legs pass; 2 otherwise.
import { makeProfileDir } from './_cdp-profile.mjs';
import { readFileSync, existsSync, readdirSync, mkdtempSync, copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever
import { clearShot } from './_cdp-clear-shot.mjs';   // T-1429: the shot shows its element, or fails
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const OUT = join(REPO, 'docs', 'reports', 't884-shots');
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof parseBpmnXml==='function'&&typeof buildBpmnXml==='function'&&typeof instanceOverlayState==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }
async function waitOverlayLoaded(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(state && (state.nodes||[]).length > 0 && instanceView.available !== null)`).catch(() => false); if (ok) return; if (Date.now() - t0 > 20000) throw new Error('overlay never loaded'); await sleep(150); } }

// The fixture snapshot: T-9991 stands on agt_2_perform (so done = frw_start_task, frw_gw_build, frw_1_start),
// with an out-of-order refusal fired on frw_gw_all toward frw_5_finalize (four DISTINCT states);
// T-9992 stands on frw_3_run with a refusal fired on frw_3_run itself (L5: both badges on one node).
const SNAPSHOT = {
  template: 'task-lifecycle', generated: '2026-09-29T00:00:00Z', state: 'INSTANCES', examined: 3,
  instances: [
    { task: 'T-9991', state: 'NODE', node: 'agt_2_perform', status: 'started-work', owner: 'agent' },
    { task: 'T-9992', state: 'NODE', node: 'frw_3_run', status: 'started-work', owner: 'human' },
    { task: 'T-9993', state: 'NO-POSITION', node: '', status: 'captured', owner: 'agent' },
  ],
  refusals: [
    { ts: '2026-09-29T00:00:01Z', task: 'T-9991', case: 'unmet-input-contract', rule: 'P-010', kind: 'REFUSED-BY-GATE', node: 'frw_gw_all', target: '', template: 'task-lifecycle', detail: 'earlier', actor: 'framework' },
    { ts: '2026-09-29T00:00:02Z', task: 'T-9991', case: 'out-of-order-advance', rule: 'template-flow', kind: 'REFUSED-TRANSITION', node: 'frw_gw_all', target: 'frw_5_finalize', template: 'examples/aef-processes/rendered/task-lifecycle.bpmn', detail: 'latest', actor: 'cli' },
    { ts: '2026-09-29T00:00:03Z', task: 'T-9992', case: 'skipped-human-gateway', rule: 'R-033', kind: 'REFUSED-BY-GATE', node: 'frw_3_run', target: '', template: 'task-lifecycle', detail: 'on the current node', actor: 'framework' },
  ],
};
const legs = []; const leg = (id, name, ok, detail) => { legs.push({ id, name, ok, detail }); console.log(`${id} ${ok ? 'PASS' : 'FAIL'}  ${name}\n      ${detail}`); };

// T-1427: AEF's runtime projection v1 (its T-5185) sends 'refusals' of ANOTHER shape under the same key: task FILES it
// could not place, {task: file name, reason}. Nothing in them is drawable; the title must not promise ⛔ for them.
const SNAPSHOT_AEF = Object.assign({}, SNAPSHOT, {
  refusals: [{ task: 'T-9991-unparseable.md', reason: 'no frontmatter' }, { task: 'T-9991', reason: 'unreadable: OSError' }],
});
// ...and the shape its projection v2 (T-5193) will serve: refusal.schema.json v2 names the rule `reason_code`.
const SNAPSHOT_AEF_V2 = Object.assign({}, SNAPSHOT, {
  refusals: [{ task: 'T-9991', node: 'frw_gw_all', reason_code: 'unresolved_reference', target: 'frw_5_finalize' }],
});
const TITLE = `document.getElementById('instancePicker').title`;
// T-1428: projection v2 with a RECORDED route. T-9991 went start -> build gate -> start work -> perform, then twice
// round perform -> outcome -> enter issues -> perform (e_06, e_07, e_09 taken twice); one hop AEF could not place
// (unmapped) and one edge uid this map version does not have (tl_e99).
const ROUTE = ['e_01', 'e_03', 'e_05', 'e_06', 'e_07', 'e_09', 'e_06', 'e_07', 'e_09', 'tl_e99'];
const SNAPSHOT_V2_ROUTE = Object.assign({}, SNAPSHOT, {
  runtime_projection_version: 2, refusals: [], unplaced: [],
  instances: SNAPSHOT.instances.map(i => i.task === 'T-9991'
    ? Object.assign({}, i, { traversed: ROUTE, unmapped: [{ from: 'parked', to: 'captured', at: '2026-11-16T10:00:00Z' }] })
    : Object.assign({}, i, { traversed: [], unmapped: [] })),
});
// T-1427 evidence for the independent screenshot review: the whole view at three widths, and the picker's title as
// text beside it (a tooltip is not in a headless screenshot).
async function widthShots(cmd, ev, tag, prefix = 't1427') {
  const titles = {};
  for (const w of [1024, 1440, 1920]) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    // Fit the whole map (the ⤢ button): the refused node frw_gw_all is past the canvas at 100% at every width, and the
    // reviewer's amber (V-…, judge-t-1427-r3) was exactly that the v1 and v2 shots were then byte-identical.
    await ev(cmd, 'renderAll(); setZoom(null); true'); await sleep(400);
    const s = await cmd('Page.captureScreenshot', { format: 'png' });
    mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, `${prefix}-${tag}-${w}.png`), Buffer.from(s.data, 'base64'));
    titles[w] = await ev(cmd, TITLE);
  }
  await cmd('Emulation.clearDeviceMetricsOverride');
  writeFileSync(join(OUT, `${prefix}-${tag}-title.txt`), Object.entries(titles).map(([w, t]) => `${w}: ${t}`).join('\n') + '\n');
}

function makeDoc(withApi, snapshot) {
  const doc = mkdtempSync(join(tmpdir(), 't884-doc-'));
  copyFileSync(join(REPO, 'src/aef-workflow-designer.html'), join(doc, 'designer.html'));
  mkdirSync(join(doc, 'rendered'), { recursive: true });
  copyFileSync(join(REPO, 'examples/aef-processes/rendered/task-lifecycle.bpmn'), join(doc, 'rendered', 'task-lifecycle.bpmn'));
  if (withApi) { mkdirSync(join(doc, 'api'), { recursive: true }); writeFileSync(join(doc, 'api', 'instances'), JSON.stringify(snapshot || SNAPSHOT)); }
  return doc;
}
async function serve(doc) {
  const port = await freePort();
  const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: ['ignore', 'ignore', 'ignore'] });
  const BASE = `http://127.0.0.1:${port}`;
  let up = false; for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/designer.html'); if (r.ok) { up = true; break; } } catch (_) {} await sleep(100); }
  if (!up) throw new Error('static server down');
  return { py, BASE };
}
const COUNTS = `({ current: document.querySelectorAll('g.node[data-instance="current"]').length, done: document.querySelectorAll('g.node[data-instance="done"]').length, refused: document.querySelectorAll('g.node[data-instance="refused"]').length, target: document.querySelectorAll('g.node[data-instance="refused-target"]').length, any: document.querySelectorAll('g.node[data-instance]').length, nodes: document.querySelectorAll('g.node').length, stateNodes: (state.nodes||[]).length })`;

(async () => {
  const chrome = findChrome();
  const udd = makeProfileDir('t884-udd-');
  const br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1600,1000', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cl, rc = 0; const servers = [];
  // T-1429: the shared guard (widen past the properties panel; elementFromPoint at the clip centre must be the node),
  // replacing T-1427's local version.
  const shot = async (cmd, sel, file, pad) => {
    const buf = await clearShot(cmd, ev, sel, { pad, padTop: pad + 6, rerender: 'renderAll(); true' });
    mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, file), buf);
  };
  try {
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdp(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');

    // ---- doc A: with the endpoint ----
    const A = await serve(makeDoc(true)); servers.push(A.py);
    await cmd('Page.navigate', { url: `${A.BASE}/designer.html?load=rendered/task-lifecycle.bpmn&instance=T-9991` });
    await waitReady(cmd); await waitOverlayLoaded(cmd);
    await ev(cmd, 'labelPrefs.size = "m"; renderAll(); true');
    const p = await ev(cmd, `(() => { const s = document.getElementById('instancePicker'); return { available: instanceView.available, selected: instanceView.selected, value: s.value, options: Array.from(s.options).map(o => o.textContent), disabled: s.disabled }; })()`);
    leg('L1', 'picker lists the instances, ?instance= pre-selects, option text is task · node · status',
        p.available === true && p.selected === 'T-9991' && p.value === 'T-9991' && p.options.includes('T-9991 · agt_2_perform · started-work') && p.options.includes('T-9993 · NO-POSITION · captured') && !p.disabled,
        JSON.stringify(p));
    const before = await ev(cmd, `({ xml: buildBpmnXml(state), aef: JSON.stringify(state.nodes.map(n => n.aef)) })`);
    const c = await ev(cmd, COUNTS);
    const badges = await ev(cmd, `(() => { const o = {}; for (const t of document.querySelectorAll('[data-instance-badge]')) { const g = t.closest('g.node'); o[t.getAttribute('data-instance-badge')] = { text: t.textContent, node: displayIdOf(findNode(g.getAttribute('data-id'))) }; } return o; })()`);
    const ids = await ev(cmd, `(() => { const o = {}; for (const g of document.querySelectorAll('g.node[data-instance]')) { const k = g.getAttribute('data-instance'); (o[k] = o[k] || []).push(displayIdOf(findNode(g.getAttribute('data-id')))); } return o; })()`);
    leg('L2', 'four states drawn, nothing else: 1 current (● T-9991), 3 done, 1 refused (⛔ template-flow), 1 refused-target',
        c.current === 1 && c.done === 3 && c.refused === 1 && c.target === 1 && c.any === 6 && c.nodes === c.stateNodes
          && ids.current[0] === 'agt_2_perform' && JSON.stringify([...ids.done].sort()) === JSON.stringify(['frw_start_task', 'frw_gw_build', 'frw_1_start'].sort())
          && ids.refused[0] === 'frw_gw_all' && ids['refused-target'][0] === 'frw_5_finalize'
          && badges.current.text === '● T-9991' && badges.refused.text === '⛔ template-flow' && badges['refused-target'].text === '✗ refused target' && badges.done.text === '✓',
        JSON.stringify({ c, ids, badges }));
    // screenshots at every label size, one node per state
    const nodeSel = async did => `g.node[data-id="${await ev(cmd, `(state.nodes.find(n => displayIdOf(n) === '${did}') || {}).id`)}"]`;
    const targets = { current: 'agt_2_perform', done: 'frw_1_start', refused: 'frw_gw_all', 'refused-target': 'frw_5_finalize' };
    for (const size of ['s', 'm', 'l']) {
      await ev(cmd, `labelPrefs.size = "${size}"; renderAll(); true`); await sleep(120);
      for (const [st, did] of Object.entries(targets)) await shot(cmd, await nodeSel(did), `${st}-${size}.png`, 30);
    }
    await ev(cmd, 'labelPrefs.size = "m"; renderAll(); true'); await sleep(100);
    await shot(cmd, '#instancePicker', 'picker.png', 10);

    // ---- L3 / L4 ----
    await ev(cmd, `selectInstance(null); true`);
    const c0 = await ev(cmd, COUNTS);
    const mid = await ev(cmd, `({ xml: buildBpmnXml(state), aef: JSON.stringify(state.nodes.map(n => n.aef)), first: document.getElementById('instancePicker').options[0].textContent })`);
    await ev(cmd, `selectInstance('T-0'); true`);
    const cU = await ev(cmd, COUNTS);
    const pU = await ev(cmd, `(() => { const s = document.getElementById('instancePicker'); return { value: s.value, text: s.options[s.selectedIndex].textContent, notFound: instanceView.notFound }; })()`);
    await ev(cmd, `selectInstance('T-9991'); true`);
    const after = await ev(cmd, `({ xml: buildBpmnXml(state), aef: JSON.stringify(state.nodes.map(n => n.aef)) })`);
    const cB = await ev(cmd, COUNTS);
    leg('L3', 'WRITES NOTHING: export and aef bags byte-identical with the overlay, without it, and with it again',
        before.xml === mid.xml && mid.xml === after.xml && before.aef === mid.aef && mid.aef === after.aef && cB.any === 6,
        `xml equal=${before.xml === mid.xml && mid.xml === after.xml} aef equal=${before.aef === mid.aef && mid.aef === after.aef} re-selected any=${cB.any}`);
    leg('L4', 'deselect -> zero overlay; unknown id -> "instance not found" option and zero overlay',
        c0.any === 0 && mid.first.startsWith('instance: none (3 on task-lifecycle)') && cU.any === 0 && pU.notFound === true && pU.text === 'instance not found: T-0' && pU.value === 'T-0',
        JSON.stringify({ c0: c0.any, first: mid.first, cU: cU.any, pU }));

    // ---- L5: refusal on the current node ----
    await ev(cmd, `selectInstance('T-9992'); true`);
    const c5 = await ev(cmd, COUNTS);
    const b5 = await ev(cmd, `(() => { const g = document.querySelector('g.node[data-instance="current"]'); return { node: displayIdOf(findNode(g.getAttribute('data-id'))), badges: Array.from(g.querySelectorAll('[data-instance-badge]')).map(t => t.getAttribute('data-instance-badge') + ':' + t.textContent) }; })()`);
    leg('L5', 'a refusal fired on the current node: data-instance stays current and BOTH badges draw',
        c5.current === 1 && c5.refused === 0 && b5.node === 'frw_3_run' && b5.badges.includes('current:● T-9992') && b5.badges.includes('refused:⛔ R-033'),
        JSON.stringify({ c5, b5 }));
    await shot(cmd, await nodeSel('frw_3_run'), 'current-and-refused-m.png', 30);
    const tA = await ev(cmd, TITLE);
    leg('L7', "832's transition refusals: the picker's title explains ⛔ (T-1427)",
        tA.includes('⛔ the node a refusal fired on') && tA.includes('● current node') && tA.includes('✓ derived path'),
        JSON.stringify(tA));
    const e12 = await ev(cmd, `document.querySelectorAll('g.edge[data-instance]').length`);
    leg('L12', 'v1 snapshot (no traversed): the title says derived, and no edge is marked (T-1428)',
        tA.includes('✓ derived path') && !tA.includes('recorded path') && e12 === 0, JSON.stringify({ e12 }));

    // ---- doc C: AEF's shape of 'refusals' (unplaceable task files) — T-1427 ----
    const C = await serve(makeDoc(true, SNAPSHOT_AEF)); servers.push(C.py);
    await cmd('Page.navigate', { url: `${C.BASE}/designer.html?load=rendered/task-lifecycle.bpmn&instance=T-9991` });
    await waitReady(cmd); await waitOverlayLoaded(cmd);
    const c8 = await ev(cmd, COUNTS);
    const t8 = await ev(cmd, `({ title: ${TITLE}, kept: instanceView.refusals.length })`);
    leg('L8', "AEF's unplaced-file rows: dropped on load, no refused node, no ⛔ in the title, the current node still drawn (T-1427)",
        t8.kept === 0 && c8.refused === 0 && c8.target === 0 && c8.current === 1 && !t8.title.includes('⛔')
          && t8.title.includes('● current node') && t8.title.endsWith('Reads /api/instances; writes nothing.'),
        JSON.stringify({ c8, t8 }));
    await ev(cmd, 'labelPrefs.size = "m"; renderAll(); true');
    await shot(cmd, await nodeSel('frw_gw_all'), 't1427-aef-v1-gw-all-node.png', 40);
    await widthShots(cmd, ev, 'aef-v1');

    // ---- doc D: AEF's projection v2 shape (reason_code instead of rule) — T-1427 ----
    const D = await serve(makeDoc(true, SNAPSHOT_AEF_V2)); servers.push(D.py);
    await cmd('Page.navigate', { url: `${D.BASE}/designer.html?load=rendered/task-lifecycle.bpmn&instance=T-9991` });
    await waitReady(cmd); await waitOverlayLoaded(cmd);
    await ev(cmd, 'labelPrefs.size = "m"; renderAll(); true');
    const c9 = await ev(cmd, COUNTS);
    const t9 = await ev(cmd, `({ title: ${TITLE}, badge: (document.querySelector('[data-instance-badge="refused"]') || {}).textContent || null })`);
    leg('L9', 'a v2 transition refusal (reason_code, no rule) draws: refused node, target, "⛔ unresolved_reference", ⛔ in the title (T-1427)',
        c9.refused === 1 && c9.target === 1 && t9.badge === '⛔ unresolved_reference' && t9.title.includes('⛔ the node a refusal fired on'),
        JSON.stringify({ c9, t9 }));
    await shot(cmd, await nodeSel('frw_gw_all'), 't1427-aef-v2-refused-node.png', 40);
    await widthShots(cmd, ev, 'aef-v2');

    // ---- doc E: projection v2 with a RECORDED route — T-1428 ----
    const E = await serve(makeDoc(true, SNAPSHOT_V2_ROUTE)); servers.push(E.py);
    await cmd('Page.navigate', { url: `${E.BASE}/designer.html?load=rendered/task-lifecycle.bpmn&instance=T-9991` });
    await waitReady(cmd); await waitOverlayLoaded(cmd);
    await ev(cmd, 'labelPrefs.size = "m"; renderAll(); true');
    const r10 = await ev(cmd, `(() => {
      const ov = instanceView.overlay;
      const taken = Array.from(document.querySelectorAll('g.edge[data-instance="traversed"]')).map(g => (state.edges.find(e => e.id === g.getAttribute('data-id')) || {}).uid).sort();
      const counts = Array.from(document.querySelectorAll('[data-instance-count]')).map(t => { const g = t.closest('g.edge'); return (state.edges.find(e => e.id === g.getAttribute('data-id')) || {}).uid + ':' + t.textContent; }).sort();
      const done = Array.from(document.querySelectorAll('g.node[data-instance="done"]')).map(g => displayIdOf(findNode(g.getAttribute('data-id')))).sort();
      const cur = Array.from(document.querySelectorAll('g.node[data-instance="current"]')).map(g => displayIdOf(findNode(g.getAttribute('data-id'))));
      return { mode: ov && ov.mode, taken, counts, done, cur, unmapped: ov && ov.unmapped, offMap: ov && ov.offMap, title: document.getElementById('instancePicker').title };
    })()`);
    leg('L10', 'v2 recorded route: exactly the traversed edges marked, ×2 on the three taken twice, ✓ on their ends, current kept (T-1428)',
        r10.mode === 'recorded'
          && JSON.stringify(r10.taken) === JSON.stringify(['e_01', 'e_03', 'e_05', 'e_06', 'e_07', 'e_09'])
          && JSON.stringify(r10.counts) === JSON.stringify(['e_06:×2', 'e_07:×2', 'e_09:×2'])
          && JSON.stringify(r10.done) === JSON.stringify(['frw_1_start', 'frw_2_enter', 'frw_gw_build', 'frw_gw_outcome', 'frw_start_task'])
          && JSON.stringify(r10.cur) === JSON.stringify(['agt_2_perform']),
        JSON.stringify(r10));
    leg('L11', 'the title says recorded, and names the unmapped hop and the edge not in this map version (T-1428)',
        r10.title.includes('✓ recorded path') && r10.title.includes('1 hop not on this map')
          && r10.title.includes('1 recorded edge not in this map version') && !r10.title.includes('derived'),
        JSON.stringify(r10.title));
    // L13 (T-1428 review r3 amber): no instance pill covers a flow label, and every ×N pill found a clear spot (not on
    // a crossing, a node or another pill). Measured in the page's own coordinates.
    const r13 = await ev(cmd, `(() => {
      const bb = e => { const b = e.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
      const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const labels = Array.from(document.querySelectorAll('#g-edges text.edge-label')).map(t => ({ t: t.textContent, b: bb(t) }));
      const pills = Array.from(document.querySelectorAll('#g-edges rect.edge-instance-count-bg, #g-nodes rect[data-instance-pill]')).map(r => ({ k: r.getAttribute('data-instance-pill') || 'count', b: bb(r) }));
      const covered = [];
      for (const p of pills) for (const l of labels) if (hit(p.b, l.b)) covered.push(p.k + ' on "' + l.t + '"');
      const un = Array.from(document.querySelectorAll('[data-instance-count]')).filter(t => t.getAttribute('data-instance-clear') !== '1');
      const unclearIds = un.map(t => { const g = t.closest('g.edge'); const e = state.edges.find(x => x.id === g.getAttribute('data-id')); return e && e.uid + ' poly=' + g.getAttribute('data-instance-poly'); });
      return { covered, unclear: un.length, unclearIds, pills: pills.length };
    })()`);
    leg('L13', 'no instance pill covers a flow label, and every ×N pill sits clear of crossings, nodes and other pills (T-1428 review)',
        r13.covered.length === 0 && r13.unclear === 0 && r13.pills >= 3, JSON.stringify(r13));
    // A close-up of the loop at normal zoom, where ×2 can be read (at fit-to-map it is a few pixels).
    await ev(cmd, 'setZoom(1); renderAll(); true'); await sleep(200);
    for (const uid of ['e_07', 'e_09']) {
      const id = await ev(cmd, `(state.edges.find(e => e.uid === ${JSON.stringify(uid)}) || {}).id`);
      await shot(cmd, `g.edge[data-id="${id}"]`, `t1428-recorded-${uid}.png`, 50);
    }
    await widthShots(cmd, ev, 'recorded', 't1428');

    // ---- doc B: endpoint absent ----
    const B = await serve(makeDoc(false)); servers.push(B.py);
    await cmd('Page.navigate', { url: `${B.BASE}/designer.html?load=rendered/task-lifecycle.bpmn&instance=T-9991` });
    await waitReady(cmd); await waitOverlayLoaded(cmd);
    const c6 = await ev(cmd, COUNTS);
    const p6 = await ev(cmd, `(() => { const s = document.getElementById('instancePicker'); return { available: instanceView.available, text: s.options[s.selectedIndex].textContent, n: s.options.length, notFound: instanceView.notFound }; })()`);
    leg('L6', 'endpoint absent: picker reads "instances: n/a", zero overlay, every node still drawn',
        p6.available === false && p6.text === 'instances: n/a' && c6.any === 0 && c6.nodes === c6.stateNodes && c6.nodes > 0,
        JSON.stringify({ c6, p6 }));

    rc = legs.every(l => l.ok) ? 0 : 2;
    console.log(`${legs.filter(l => l.ok).length}/${legs.length} legs passed; screenshots: ${readdirSync(OUT).filter(f => f.endsWith('.png')).sort().join(', ')}`);
  } catch (e) { console.error('DRIVER ERROR', e && e.message); rc = 2; }
  finally { try { br.kill(); } catch (_) {} for (const s of servers) { try { s.kill(); } catch (_) {} } }
  process.exit(rc);
})();
