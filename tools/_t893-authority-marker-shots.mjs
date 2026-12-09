#!/usr/bin/env node
// T-893 — element-level screenshots of the authority marker in all three states x all three
// label sizes, taken in an ISOLATED headless Chromium (own --user-data-dir; never the shared
// Playwright MCP browser — G-006). Also decides two legs on observed bytes:
//   L1  marker counts per state on the fixture match the fixture's construction
//   L2  rendering markers mutates nothing: buildBpmnXml before == after (clause 3)
// Screenshots go to docs/reports/t893-shots/<state>-<size>.png for the task's Visual
// Verification section. Exit 0 = both legs pass and 9 files written; 2 otherwise.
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
const OUT = join(REPO, 'docs', 'reports', 't893-shots');
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof parseBpmnXml==='function'&&typeof buildBpmnXml==='function'&&typeof refreshDisplayIds==='function'&&typeof renderProperties==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }

function fixture() {
  let s = readFileSync(join(REPO, 'examples/aef-processes/rendered/task-lifecycle.bpmn'), 'utf8');
  if (s.indexOf('authority="initiative"') < 0) throw new Error('fixture base lacks an initiative lane');
  s = s.replace('authority="initiative"', 'authority="none"');           // agent lane -> retired sentinel: its elements are MISSING
  const i = s.indexOf('id="frw_2_enter"'); const j = s.indexOf('<aef:meta ', i);
  if (i < 0 || j < 0 || j - i > 3000) throw new Error('fixture: frw_2_enter meta not found');
  s = s.slice(0, j) + '<aef:meta authority="initiative" ' + s.slice(j + '<aef:meta '.length);   // own authority != lane default: DIFFERS
  return s;
}

(async () => {
  const doc = mkdtempSync(join(tmpdir(), 't893-doc-'));
  copyFileSync(join(REPO, 'src/aef-workflow-designer.html'), join(doc, 'designer.html'));
  mkdirSync(join(doc, 'rendered'), { recursive: true });
  writeFileSync(join(doc, 'rendered', 't893.bpmn'), fixture());
  const port = await freePort();
  const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: ['ignore', 'ignore', 'ignore'] });
  const BASE = `http://127.0.0.1:${port}`;
  const chrome = findChrome();
  const udd = makeProfileDir('t893-udd-');
  const br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1400,900', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cl, rc = 0;
  try {
    let up = false; for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/designer.html'); if (r.ok) { up = true; break; } } catch (_) {} await sleep(100); }
    if (!up) throw new Error('static server down');
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdp(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.navigate', { url: `${BASE}/designer.html?load=rendered/t893.bpmn` });
    await waitReady(cmd);
    for (let i = 0; i < 50 && !(await ev(cmd, '(state.nodes||[]).length > 0')); i++) await sleep(200);
    const nodes = await ev(cmd, 'state.nodes.map(n => ({ id: n.id, lane: n.lane, own: (n.aef||{}).authority || null }))');
    const lanes = await ev(cmd, 'getLanes().map(l => ({ id: l.id, authority: l.authority, authoringDefault: l.authoringDefault }))');
    const before = await ev(cmd, 'buildBpmnXml(state)');
    // g.node[data-id] carries the INTERNAL n.id; ask the editor which internal id each display id maps to.
    const pick = await ev(cmd, `(() => { const by = d => (state.nodes.find(n => displayIdOf(n) === d) || {}).id || null; return { none: by('frw_1_start'), differs: by('frw_2_enter'), missing: by('agt_2_perform') }; })()`);
    if (!pick.none || !pick.differs || !pick.missing) throw new Error('display ids not resolved: ' + JSON.stringify(pick) + ' sample=' + JSON.stringify(nodes.slice(0, 3)));
    mkdirSync(OUT, { recursive: true });
    const counts = {};
    const clear = {};
    for (const size of ['s', 'm', 'l']) {
      await ev(cmd, `labelPrefs.size = ${JSON.stringify(size)}; renderAll(); true`);
      await sleep(150);
      const c = await ev(cmd, `({ differs: document.querySelectorAll('[data-authority-marker="differs"]').length, missing: document.querySelectorAll('[data-authority-marker="missing"]').length, nodes: state.nodes.length })`);
      counts[size] = c;
      for (const [st, id] of Object.entries(pick)) {
        // T-1429: the node must be what is painted there. At 1400 px frw_2_enter sat under the properties panel and
        // differs-*.png showed the panel (T-893 review, 2026-11-17); clearShot widens the window past it, or fails.
        let png;
        try {
          png = await clearShot(cmd, ev, `g.node[data-id="${id}"]`, { pad: 24, padTop: 28, rerender: 'renderAll(); true' });
          clear[`${st}-${size}`] = true;
        } catch (e) { clear[`${st}-${size}`] = String(e.message || e); continue; }
        writeFileSync(join(OUT, `${st}-${size}.png`), png);
      }
    }
    const after = await ev(cmd, 'buildBpmnXml(state)');
    const agentNodes = nodes.filter(n => n.lane === 'agent').length;
    const l1 = ['s', 'm', 'l'].every(k => counts[k].differs === 1 && counts[k].missing === agentNodes);
    console.log(`L1 ${l1 ? 'PASS' : 'FAIL'}  marker counts per size: ${JSON.stringify(counts)}; agent-lane nodes=${agentNodes} (all MISSING under the retired sentinel), frw_2_enter DIFFERS`);
    const l2 = before === after && before.length > 1000;
    console.log(`L2 ${l2 ? 'PASS' : 'FAIL'}  buildBpmnXml before == after rendering markers (${before.length} bytes); the default never writes`);
    // Control (T-1429): with widening off, the differs node — under the properties panel at this 1400 px window, which
    // is exactly how the old shots went wrong — must be REFUSED. A guard that never refuses proves nothing.
    let refused = null;
    try { await clearShot(cmd, ev, `g.node[data-id="${pick.differs}"]`, { pad: 24, widen: false }); refused = false; }
    catch (e) { refused = String(e.message || e); }
    const l4 = typeof refused === 'string' && /properties panel|not what is painted/.test(refused);
    console.log(`L4 ${l4 ? 'PASS' : 'FAIL'}  control: the guard refuses the differs node under the panel when it may not widen: ${JSON.stringify(refused)}`);
    const notClear = Object.entries(clear).filter(([, v]) => v !== true);
    const l3 = Object.keys(clear).length === 9 && notClear.length === 0;
    console.log(`L3 ${l3 ? 'PASS' : 'FAIL'}  every shot shows its node (elementFromPoint at the clip centre is inside it; T-1429): ${l3 ? '9/9' : JSON.stringify(notClear)}`);
    console.log(`lanes: ${JSON.stringify(lanes)}`);
    console.log(`screenshots: ${readdirSync(OUT).filter(f => f.endsWith('.png')).length} in ${OUT}`);
    rc = (l1 && l2 && l3 && l4) ? 0 : 2;
  } catch (e) { console.error('DRIVER ERROR', e && e.message); rc = 2; }
  finally { try { br.kill(); } catch (_) {} try { py.kill(); } catch (_) {} }
  process.exit(rc);
})();
