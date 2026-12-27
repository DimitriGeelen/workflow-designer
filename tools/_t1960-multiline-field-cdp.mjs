#!/usr/bin/env node
// _t1960-multiline-field-cdp.mjs — a field-profile field marked "multiline": true is edited as a text area (832 T-1960;
// project 100, msg 2c4980ad: their Module settings, one "key=value; ..." text, was cut off by a one-line input).
// Drives the REAL editor against tools/gallery-serve.py with a project field profile:
//   leg 1  the server takes multiline: true, refuses multiline: "yes" (422, naming the field)
//   leg 2  in the properties panel the multiline field is a <textarea>, a field without the key stays an <input>
//   leg 3  a multi-line value typed into it is saved and read back byte-identical (save -> adopt -> same value)
// exit 0 = all legs pass; 1 = a leg failed; 2 = CANNOT RUN. Fails on the code before T-1960 (legs 1 and 2).
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, mkdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp as cdpShared } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const argi = process.argv.indexOf('--src');
const EDITOR = argi > -1 ? process.argv[argi + 1] : join(REPO, 'src', 'aef-workflow-designer.html');
// --shots <dir>: after the legs, the whole window with the step selected and its multi-line Settings in the text area,
// at 1024, 1440 and 1920 wide (review evidence for T-1960). Whole-window captures, no clip.
const shi = process.argv.indexOf('--shots');
const SHOTS = shi > -1 ? process.argv[shi + 1] : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; for (const x of ['/usr/bin/chromium', '/usr/bin/google-chrome']) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 20000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof adoptImportedXml==='function'&&typeof _appReady!=='undefined'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > 25000) throw new Error('editor not ready'); await sleep(100); } }

const APPROVED = { approved_by: 'operator', approved_at: '2026-12-27' };
const PROFILE = { version: 1, types: { serviceTask: { show: ['s_settings', 's_mode'] } },
  fields: { s_settings: { label: 'Settings', types: ['serviceTask'], multiline: true, ...APPROVED },
            s_mode: { label: 'Mode', types: ['serviceTask'], ...APPROVED } } };
const MAP = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="http://anchorpoint.framework/aef/extensions" id="d1" targetNamespace="x">
  <bpmn:process id="p1" isExecutable="false">
    <bpmn:laneSet id="ls"><bpmn:lane id="lane_a" name="Agent"><bpmn:flowNodeRef>s1</bpmn:flowNodeRef></bpmn:lane></bpmn:laneSet>
    <bpmn:serviceTask id="s1" name="Translate"><bpmn:extensionElements><aef:uid value="u-t1960"/><aef:meta s_settings="targets=de; engine=local" s_mode="keep-all"/></bpmn:extensionElements></bpmn:serviceTask>
  </bpmn:process>
</bpmn:definitions>`;
// The control under each Extensions field, by its label: 'textarea' | 'input' | 'select' | null.
const CONTROLS = `(function(){
  var out = {};
  document.querySelectorAll('#properties .field').forEach(function(f){
    var l = f.querySelector('.field-label'); if (!l) return;
    var name = (l.firstChild ? l.firstChild.textContent : l.textContent).trim();
    var c = f.querySelector('textarea, input, select'); out[name] = c ? c.tagName.toLowerCase() : null; });
  return out; })()`;

async function main() {
  const legs = []; const leg = (ok, name, d) => legs.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${d ? ' — ' + d : ''}`);
  if (!existsSync(EDITOR)) { console.log('CANNOT RUN: editor missing: ' + EDITOR); return 2; }
  const doc = mkdtempSync(join(tmpdir(), 't1960-doc-')), repo = mkdtempSync(join(tmpdir(), 't1960-repo-')), udd = makeProfileDir('t1960-udd-');
  copyFileSync(EDITOR, join(doc, 'designer.html'));
  mkdirSync(join(repo, 'examples', 'aef-processes', 'rendered'), { recursive: true });
  const PF = join(repo, 'field-profile.json');
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const BASE = `http://127.0.0.1:${port}`;
  let chrome; try { chrome = findChrome(); } catch (e) { console.log('CANNOT RUN: ' + e.message); py.kill(); return 2; }
  const br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', `--remote-debugging-port=0`, `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let cl;
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(BASE + '/api/health')).ok) break; } catch (_) {} await sleep(100); }

    // leg 1 — the server's shape check
    writeFileSync(PF, JSON.stringify({ ...PROFILE, fields: { ...PROFILE.fields, s_settings: { ...PROFILE.fields.s_settings, multiline: 'yes' } } }));
    const bad = await fetch(BASE + '/api/field-profile'); const badBody = await bad.json().catch(() => ({}));
    writeFileSync(PF, JSON.stringify(PROFILE));
    const good = await fetch(BASE + '/api/field-profile'); const goodBody = await good.json().catch(() => ({}));
    leg(bad.status === 422 && /s_settings\.multiline/.test(badBody.error || '') && good.status === 200
        && goodBody.profile && goodBody.profile.fields.s_settings.multiline === true,
      '1 the server takes multiline: true and refuses multiline: "yes" (422, naming the field)',
      JSON.stringify({ bad: bad.status, badErr: badBody.error, good: good.status }));

    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdpShared(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.alert = function(){}; window.confirm = function(){ return true; }; try { localStorage.clear(); } catch (_) {}' });
    await cmd('Page.navigate', { url: BASE + '/designer.html' });
    await waitReady(cmd); await sleep(300);
    const status = await ev(cmd, `loadFieldProfile().then(function(){ return _fieldProfileStatus; })`);
    await ev(cmd, `(function(){ adoptImportedXml(${JSON.stringify(MAP)}, { userImport: true }); renderAll(); var n = state.nodes.find(function(x){ return x.uid === 'u-t1960'; }); selection = { kind: 'node', id: n.uid }; renderProperties(); return true; })()`);
    await sleep(200);

    // leg 2 — textarea for the multiline field, input for the other
    const c = await ev(cmd, CONTROLS);
    leg(status === 'loaded' && c['Settings'] === 'textarea' && c['Mode'] === 'input',
      '2 the multiline field is a textarea, the other approved field an input', JSON.stringify({ status, Settings: c['Settings'], Mode: c['Mode'] }));

    // leg 3 — a multi-line value survives a save and a read-back
    const typed = 'targets=de, fr\nengine=openrouter\nbatch-size=20';
    const back = await ev(cmd, `(function(){
      var ta = Array.prototype.slice.call(document.querySelectorAll('#properties .field')).filter(function(f){ var l = f.querySelector('.field-label'); return l && /^Settings/.test(l.textContent.trim()); }).map(function(f){ return f.querySelector('textarea, input'); })[0];
      if (!ta) return { err: 'no control' };
      ta.focus(); ta.value = ${JSON.stringify(typed)}; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true })); ta.blur();
      var n = state.nodes.find(function(x){ return x.uid === 'u-t1960'; });
      var inState = n.aef.s_settings;
      var xml = buildBpmnXml(state);
      adoptImportedXml(xml, { userImport: true });
      var m = state.nodes.find(function(x){ return x.uid === 'u-t1960'; });
      return { inState: inState, readBack: m && m.aef ? m.aef.s_settings : null, mode: m && m.aef ? m.aef.s_mode : null }; })()`);
    leg(back.inState === typed && back.readBack === typed && back.mode === 'keep-all',
      '3 a multi-line value typed into it is saved and read back byte-identical (the other field untouched)', JSON.stringify(back));

    // leg 4 — the text area shows the whole value (it grows to its content), not two rows that scroll
    await ev(cmd, `(function(){ var n = state.nodes.find(function(x){ return x.uid === 'u-t1960'; }); selection = { kind: 'node', id: n.uid }; renderProperties(); return true; })()`);
    await sleep(200);
    const fit = await ev(cmd, `(function(){ var f = Array.prototype.slice.call(document.querySelectorAll('#properties .field')).filter(function(x){ var l = x.querySelector('.field-label'); return l && /^Settings/.test(l.textContent.trim()); })[0];
      var ta = f && f.querySelector('textarea'); return ta ? { scrollH: ta.scrollHeight, clientH: ta.clientHeight, lines: ta.value.split('\\n').length } : null; })()`);
    leg(fit && fit.lines === 3 && fit.scrollH <= fit.clientH + 2,
      '4 the text area grows to show all three lines without scrolling', JSON.stringify(fit));

    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      for (const w of [1024, 1440, 1920]) {
        await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
        const r = await ev(cmd, `(function(){ var n = state.nodes.find(function(x){ return x.uid === 'u-t1960'; }); selection = { kind: 'node', id: n.uid }; renderAll(); renderProperties();
          var f = Array.prototype.slice.call(document.querySelectorAll('#properties .field')).filter(function(x){ var l = x.querySelector('.field-label'); return l && /^Settings/.test(l.textContent.trim()); })[0];
          if (f) f.scrollIntoView({ block: 'center' });
          var ta = f && f.querySelector('textarea'); var b = ta && ta.getBoundingClientRect();
          return ta ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), rows: ta.rows, scrollH: ta.scrollHeight, clientH: ta.clientHeight } : null; })()`);
        await sleep(300);
        const png = await cmd('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(SHOTS, `multiline-${w}.png`), Buffer.from(png.data, 'base64'));
        console.log(`shot multiline-${w}.png textarea=${JSON.stringify(r)}`);
      }
    }
  } catch (e) { console.log('CANNOT RUN: ' + e.message); return 2; }
  finally { try { cl && cl.close(); } catch (_) {} br.kill(); py.kill();
    await new Promise(r => { if (br.exitCode !== null) return r(); br.once('exit', r); setTimeout(r, 3000); });
    for (const d of [doc, repo, udd]) { try { rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) {} } }
  console.log(legs.join('\n'));
  const bad = legs.filter(l => l.startsWith('FAIL')).length;
  console.log(bad ? `\n${bad} leg(s) failed` : `\n${legs.length}/${legs.length} T-1960 legs passed`);
  return bad ? 1 : 0;
}
main().then(rc => process.exit(rc));
