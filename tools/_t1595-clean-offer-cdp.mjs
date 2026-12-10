#!/usr/bin/env node
// _t1595-clean-offer-cdp.mjs — T-1595: a map written the way AUTHORING section 7 and the kit's exemplar teach must not be
// offered Clean layout when a person opens it. The offer (the "This map could use Clean layout" nudge, T-100) shows when
// mapMessiness() counts CLEAN_NUDGE_MIN or more nodes that overlap or stand in a "wavy row" (centres 1-14 px apart). The
// exemplar used to put events (36 px) and gateways (48 px) at the same TOP as the tasks (64 px), so their centres were
// 14 and 8 px off and the guide's own example drew the offer (AEF-ontology-agent's observation 9, msg d6c4eb4e).
//
//   node tools/_t1595-clean-offer-cdp.mjs [map.bpmn ...]     (default: docs/authoring-kit/exemplar.bpmn)
// Opens each map in the REAL designer (src/, or T1595_SRC) exactly as Import does (adoptImportedXml, userImport) with the
// Clean-on-import preference off, and prints per map: mapMessiness, the threshold, and whether the nudge is shown.
// Exit 0 = no map is offered Clean · 1 = a map is offered Clean · 2 = setup broken.
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.T1595_SRC ? resolve(process.env.T1595_SRC) : join(ROOT, 'src', 'aef-workflow-designer.html');
const maps = process.argv.slice(2).length ? process.argv.slice(2) : [join(ROOT, 'docs', 'authoring-kit', 'exemplar.bpmn')];
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!existsSync(SRC)) { console.log('designer missing: ' + SRC); process.exit(2); }
const udd = makeProfileDir('t1595-');
const br = spawn(findBrowser(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
registerChrome(udd, br);
let code = 0;
try {
  let port; for (let i = 0; i < (+process.env.CDP_READY_MS || 40000) / 100 && !port; i++) { const f = join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = +readFileSync(f, 'utf8').split('\n')[0] || undefined; await sleep(100); }
  if (!port) throw new Error('Chromium did not open a DevTools port');
  const cl = cdp(await pageWsUrl(port), { cmdMs: 120000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cl.cmd('Page.enable');
  await cl.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const load = async () => {
    await cl.cmd('Page.navigate', { url: 'file://' + SRC });
    for (let t0 = Date.now(); ; ) { if (await ev(`typeof renderAll==='function'&&typeof adoptImportedXml==='function'&&typeof mapMessiness==='function'&&typeof state!=='undefined'&&!!state&&window._deepLinkSettled!==null`).catch(() => false)) break; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 40000)) throw new Error('editor load timeout'); await sleep(150); }
  };
  await load();
  await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return 1; })()`);
  for (const m of maps) {
    await load();
    const xml = readFileSync(m, 'utf8');
    const r = await ev(`(function(){
      if (typeof viewPrefs === 'object' && viewPrefs) viewPrefs.cleanOnImport = false;
      adoptImportedXml(${JSON.stringify(xml)}, { userImport: true });
      if (typeof maybeShowCleanNudge === 'function') maybeShowCleanNudge();
      var el = document.getElementById('clean-nudge');
      return { messiness: mapMessiness(), min: CLEAN_NUDGE_MIN, shown: !!el && el.style.display !== 'none' };
    })()`);
    const offered = r.shown || r.messiness >= r.min;
    console.log(`${offered ? 'OFFERED' : 'ok     '} ${m.replace(ROOT + '/', '')}: mapMessiness ${r.messiness} (offer at ${r.min}), nudge ${r.shown ? 'shown' : 'hidden'}`);
    if (offered) code = 1;
  }
  cl.close();
} catch (e) { console.log('ERROR ' + String(e && e.message || e).slice(0, 300)); code = 2; }
finally { try { br.kill('SIGKILL'); } catch {} await sleep(300); removeProfileDir(udd); process.exit(code); }
