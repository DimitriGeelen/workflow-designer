// T-1544 — a name drawn OUTSIDE its shape takes the mouse for its element. Greenfield's owner (msg 9d53aadb, 93cb6848)
// "cannot change labels": in 0.54.0 the name under an event or a gateway had pointer-events none, so a click on it fell
// through to the lane (nothing selected) and a drag on it moved nothing. On AEF's task lifecycle
// (examples/aef-processes/rendered/task-lifecycle.bpmn: a start event, gateways and an end event with names below them),
// real mouse events at 1440x900:
//
//   O1 a click on the start event's name selects the start event
//   O2 a drag on the start event's name moves the start event 80 px; one undo gives the save from before
//   O3 a double-click on a gateway's name opens that gateway's details
//   O4 a click on the end event's name selects the end event
//   O5 a click on a task's name (inside its box) still selects the task (a flow label click is reported, not asserted:
//      on this map it does not reach its flow in 0.54.0 either; T-1545)
//   O6 a click 40 px beside a name reaches what is there (the lane), not the name
// Teeth: T1544_EDITOR=<dist 0.54.0> fails O1-O4.
import { readFileSync, mkdtempSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1544_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const MAP = readFileSync(join(ROOT, 'examples', 'aef-processes', 'rendered', 'task-lifecycle.bpmn'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };

const doc = mkdtempSync(join(tmpdir(), 't1544-doc-'));
copyFileSync(EDITOR, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse().map(d => join(cache, d, 'chrome-linux64', 'chrome')).find(existsSync);
const profiles = [], dialogs = [];
let br = null, cl = null;
const stop = async () => { try { cl && cl.close(); } catch (_) {} if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch (_) {} await Promise.race([d, sleep(3000)]); } cl = null; br = null; };
try {
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const udd = makeProfileDir('t1544-'); profiles.push(udd);
  br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch (_) { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 60000, onEvent: m => {
    if (m.method === 'Page.javascriptDialogOpening') { dialogs.push(`${m.params.type}: ${String(m.params.message).slice(0, 200)}`); cl.cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
  } }); await cl.ready;
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const frames = () => ev(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))`);
  const origin = `http://127.0.0.1:${port}`;
  await cl.cmd('Page.navigate', { url: `${origin}/designer.html` });
  for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(150); }
  await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return true; })()`);
  await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); if (typeof openingZoom === 'function') openingZoom(); return true; })(${JSON.stringify(MAP)})`);
  await frames(); await sleep(300);
  // close the advisory notices with their ✕ (they hold the top of the view)
  await ev(`(function(){ document.querySelectorAll('.clean-nudge .clean-nudge-x').forEach(function(b){ if (b.offsetParent) b.click(); }); return true; })()`);
  await frames();
  const mouse = (type, x, y, extra = {}) => cl.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  const click = async (p, count = 1) => { await mouse('mouseMoved', p.x, p.y); for (let c = 1; c <= count; c++) { await mouse('mousePressed', p.x, p.y, { clickCount: c }); await mouse('mouseReleased', p.x, p.y, { clickCount: c }); } await frames(); };
  const drag = async (p, dx) => { await mouse('mouseMoved', p.x, p.y); await mouse('mousePressed', p.x, p.y); for (let k = 1; k <= 8; k++) await mouse('mouseMoved', p.x + dx * k / 8, p.y, { buttons: 1 }); await mouse('mouseReleased', p.x + dx, p.y); await frames(); };
  // the centre of a node's name drawn below it (data-nl), scrolled into the middle of the canvas, and what is under it
  const labelOf = id => ev(`(function(){ var q = ${JSON.stringify(id)}; var n = state.nodes.find(function(n){ return q === 'start' ? n.type === 'startEvent' : q === 'end' ? n.type === 'endEvent' : (n.name || '').indexOf(q) === 0; }); if (!n) return null;
    var t = document.querySelector('text.node-label[data-nl="' + n.uid + '"]'); if (!t) return { node: n.id, none: true };
    var sc = svg.parentElement, b = t.getBoundingClientRect(), c = sc.getBoundingClientRect(); sc.scrollLeft += (b.left + b.width / 2) - (c.left + c.width / 2); sc.scrollTop += (b.top + b.height / 2) - (c.top + c.height / 2);
    b = t.getBoundingClientRect(); var x = b.left + b.width / 2, y = b.top + b.height / 2, e = document.elementFromPoint(x, y);
    return { node: n.id, x: x, y: y, left: b.left, under: e ? e.tagName + '.' + (e.getAttribute('class') || '') : null }; })()`);
  const sel = () => ev(`selection ? selection.kind + ':' + selection.id : null`);
  const clear = () => ev(`(selection = null, multiSelect = new Set(), renderAll(), true)`);
  const save = () => ev(`buildBpmnXml(state)`);
  const x0 = await save();

  // O1 the start event's name
  const s = await labelOf('start');
  await clear(); await click(s);
  leg(!s.none && await sel() === 'node:' + s.node, 'O1 a click on the start event\'s name selects the start event', JSON.stringify({ under: s.under, sel: await sel() }));

  // O2 a drag on it moves the start event; undo gives the save from before
  await clear();
  const nx0 = await ev(`findNode(${JSON.stringify(s.node)}).x`);
  const s2 = await labelOf('start');
  await drag(s2, 80); await sleep(100);
  const nx1 = await ev(`findNode(${JSON.stringify(s.node)}).x`);
  await ev(`undo()`); await frames();
  const x2 = await save();
  leg(Math.abs(nx1 - nx0 - 80) < 2 && x2 === x0, 'O2 a drag on the start event\'s name moves it 80 px; one undo gives the save from before', JSON.stringify({ nx0, nx1, undone: x2 === x0 }));

  // O3 a double-click on a gateway's name opens its details
  const gw = await labelOf('Build-ready?');
  await clear(); await click(gw, 2); await sleep(150);
  const det = await ev(`typeof _detailsUid === 'undefined' ? null : _detailsUid`);
  leg(!gw.none && det === gw.node, 'O3 a double-click on a gateway\'s name opens that gateway\'s details', JSON.stringify({ under: gw.under, details: det }));
  await ev(`(function(){ if (typeof closeDetails === 'function') closeDetails(); return true; })()`);
  await cl.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await cl.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await frames();

  // O4 the end event's name
  const en = await labelOf('end');
  await clear(); await click(en);
  leg(!en.none && await sel() === 'node:' + en.node, 'O4 a click on the end event\'s name selects the end event', JSON.stringify({ under: en.under, sel: await sel() }));

  // O5 a task's name inside its box, and a flow's label
  const tk = await ev(`(function(){ var n = state.nodes.find(function(n){ return /Task$/.test(n.type); }); var g = document.querySelector('#g-nodes [data-id="' + n.id + '"] text.node-label');
    var sc = svg.parentElement, b = g.getBoundingClientRect(), c = sc.getBoundingClientRect(); sc.scrollLeft += (b.left + b.width / 2) - (c.left + c.width / 2); sc.scrollTop += (b.top + b.height / 2) - (c.top + c.height / 2);
    b = g.getBoundingClientRect(); return { node: n.id, x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  await clear(); await click(tk);
  const tkSel = await sel();
  const fl = await ev(`(function(){ var t = document.querySelector('text.edge-label[data-el]'); if (!t) return null; var sc = svg.parentElement, b = t.getBoundingClientRect(), c = sc.getBoundingClientRect(); sc.scrollLeft += (b.left + b.width / 2) - (c.left + c.width / 2); sc.scrollTop += (b.top + b.height / 2) - (c.top + c.height / 2);
    b = t.getBoundingClientRect(); var x = b.left + b.width / 2, y = b.top + b.height / 2, e = document.elementFromPoint(x, y); return { edge: t.getAttribute('data-el'), x: x, y: y, under: e ? e.tagName + '.' + (e.getAttribute('class') || '') + (e.getAttribute('data-elr') ? '[data-elr]' : '') + ' in ' + (e.closest('g.edge') ? 'edge ' + e.closest('g.edge').getAttribute('data-id') + ' ' + e.closest('g.edge').getAttribute('class') : (e.parentNode && e.parentNode.id) || '?') : null, pe: e ? getComputedStyle(e).pointerEvents + '/' + getComputedStyle(e.closest('g.edge') || e).pointerEvents : null, inView: x > sc.getBoundingClientRect().left && x < sc.getBoundingClientRect().right && y > sc.getBoundingClientRect().top && y < sc.getBoundingClientRect().bottom }; })()`);
  await clear(); await ev(`(function(){ window._t1544c = []; var f = onEdgeClick; onEdgeClick = function(e){ window._t1544c.push('edgeClick ' + e.id); return f.apply(this, arguments); }; return true; })()`); if (fl) await click(fl); fl.calls = await ev(`window._t1544c`);
  const flSel = await sel();
  leg(tkSel === 'node:' + tk.node, 'O5 a task\'s name (inside its box) still selects the task', JSON.stringify({ tkSel }));
  // recorded, not asserted: a click on this map's first flow label does not reach the flow in 0.54.0 either
  // (onEdgeClick is not called; filed as T-1545). On Greenfield's map a flow label click did select its flow.
  console.log('INFO  flow label click: ' + JSON.stringify({ flSel, fl }));

  // O6 a click on empty lane beside a name reaches the lane: the selection is cleared
  const s6 = await labelOf('start');
  const beside = await ev(`(function(){ var x = ${s6.left} - 40, y = ${s6.y}, e = document.elementFromPoint(x, y); return { x: x, y: y, under: e ? e.tagName + '.' + (e.getAttribute('class') || '') : null }; })()`);
  await ev(`(selection = { kind: 'node', id: ${JSON.stringify(s6.node)} }, renderAll(), true)`); await frames();
  await click(beside);
  const s6Sel = await sel();
  leg(!/node-label|node-id-badge/.test(beside.under || '') && s6Sel !== 'node:' + s6.node, 'O6 a click 40 px beside a name reaches what is there (here the lane), not the name', JSON.stringify({ under: beside.under, sel: s6Sel }));
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 300));
} finally {
  if (dialogs.length) leg(false, 'no dialog opened during the run', JSON.stringify(dialogs).slice(0, 300));
  await stop(); py.kill('SIGKILL');
  for (const d of profiles) removeProfileDir(d);
  try { rmSync(doc, { recursive: true, force: true }); } catch (_) {}
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
