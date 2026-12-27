#!/usr/bin/env node
// _t1965-profile-save-keeps-fields-cdp.mjs — saving Settings → "Fields shown by default" keeps the profile's
// operator-approved fields (832 T-1965). Before, _fdTidy sent {version, types} only and tools/gallery-serve.py stored
// exactly that, so one save of the show/hide defaults erased every approved field of the scope.
// Drives the REAL save path (saveFieldDefaults -> PUT /api/field-profile) against gallery-serve.py:
//   leg 1  after a show/hide change and a save, the stored profile holds both approved fields with every key (multiline
//          and approval included) and the new default
// exit 0 = pass; 1 = failed; 2 = CANNOT RUN. Fails on the code before T-1965.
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
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; for (const x of ['/usr/bin/chromium', '/usr/bin/google-chrome']) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 20000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof adoptImportedXml==='function'&&typeof _appReady!=='undefined'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > 25000) throw new Error('editor not ready'); await sleep(100); } }

const APPROVED = { approved_by: 'operator', approved_at: '2026-12-27' };
// multiline is written only when the server knows it (T-1960); on an older server the profile carries the rest.
const FIELDS = { s_settings: { label: 'Settings', hint: 'key=value per line', types: ['serviceTask'], multiline: true, ...APPROVED },
                 s_mode: { label: 'Mode', types: ['serviceTask'], ...APPROVED } };
const PROFILE = { version: 1, types: { serviceTask: { show: ['s_settings'] } }, fields: FIELDS };

async function main() {
  const legs = []; const leg = (ok, name, d) => legs.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${d ? ' — ' + d : ''}`);
  if (!existsSync(EDITOR)) { console.log('CANNOT RUN: editor missing: ' + EDITOR); return 2; }
  const doc = mkdtempSync(join(tmpdir(), 't1965-doc-')), repo = mkdtempSync(join(tmpdir(), 't1965-repo-')), udd = makeProfileDir('t1965-udd-');
  copyFileSync(EDITOR, join(doc, 'designer.html'));
  mkdirSync(join(repo, 'examples', 'aef-processes', 'rendered'), { recursive: true });
  const PF = join(repo, 'field-profile.json');
  writeFileSync(PF, JSON.stringify(PROFILE));
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const BASE = `http://127.0.0.1:${port}`;
  let chrome; try { chrome = findChrome(); } catch (e) { console.log('CANNOT RUN: ' + e.message); py.kill(); return 2; }
  const br = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', `--remote-debugging-port=0`, `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  let cl;
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(BASE + '/api/health')).ok) break; } catch (_) {} await sleep(100); }
    const pre = await (await fetch(BASE + '/api/field-profile')).json().catch(() => ({}));
    if (!pre.ok) { console.log('CANNOT RUN: the server refused the starting profile: ' + (pre.error || '?')); return 2; }
    const dp = await waitPortFile(join(udd, 'DevToolsActivePort'));
    cl = cdpShared(await pageWsUrl(dp)); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.alert = function(){}; window.confirm = function(){ return true; }; try { localStorage.clear(); } catch (_) {}' });
    await cmd('Page.navigate', { url: BASE + '/designer.html' });
    await waitReady(cmd); await sleep(300);
    // the editor's own path: the profile loaded, a draft of it changed (Mode now hidden for service tasks), Save
    const r = await ev(cmd, `(async function(){
      for (var i = 0; i < 50 && !_apiAvailable; i++) await new Promise(function(res){ setTimeout(res, 100); });
      await loadFieldProfile();
      var d = _fdDraft.project || (_fdDraft.project = _fdClone(_fieldProfile));
      d.types.serviceTask = d.types.serviceTask || {}; d.types.serviceTask.hide = ['s_mode'];
      await saveFieldDefaults();
      return { api: _apiAvailable, status: _fieldProfileStatus, msg: _fdMsg && _fdMsg.text }; })()`);
    const stored = JSON.parse(readFileSync(PF, 'utf8'));
    // same keys and values, whatever order the server writes them in
    const canon = o => JSON.stringify(o, Object.keys(o || {}).sort());
    const keptBoth = stored.fields && stored.fields.s_settings && stored.fields.s_mode
      && canon(stored.fields.s_settings) === canon(pre.profile.fields.s_settings)
      && canon(stored.fields.s_mode) === canon(pre.profile.fields.s_mode);
    const newDefault = stored.types && stored.types.serviceTask && (stored.types.serviceTask.hide || []).includes('s_mode');
    leg(r.msg === 'Saved.' && keptBoth && newDefault,
      '1 a save of the show/hide defaults keeps both approved fields with every key, and stores the new default',
      JSON.stringify({ save: r, storedFields: stored.fields ? Object.keys(stored.fields) : null, newDefault }));
  } catch (e) { console.log('CANNOT RUN: ' + e.message); return 2; }
  finally { try { cl && cl.close(); } catch (_) {} br.kill(); py.kill();
    await new Promise(r => { if (br.exitCode !== null) return r(); br.once('exit', r); setTimeout(r, 3000); });
    for (const d of [doc, repo, udd]) { try { rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) {} } }
  console.log(legs.join('\n'));
  const bad = legs.filter(l => l.startsWith('FAIL')).length;
  console.log(bad ? `\n${bad} leg(s) failed` : `\n${legs.length}/${legs.length} T-1965 legs passed`);
  return bad ? 1 : 0;
}
main().then(rc => process.exit(rc));
