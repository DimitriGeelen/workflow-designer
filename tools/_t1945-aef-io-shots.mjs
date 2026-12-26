#!/usr/bin/env node
// _t1945-aef-io-shots.mjs — T-1945: dogfood of the io panel hierarchy (T-1943) on AEF's maps (tests/fixtures/aef/, read-only
// copies with AEF's consent). For every step carrying io in each map: select it, make the window tall enough that the
// properties panel shows the whole I/O section, and shoot that section twice: as opened (Technical details closed) and
// with every Technical details opened (-tech). The panel is 320 px at every window width (T-1937 F3), so one width
// suffices. Usage: node tools/_t1945-aef-io-shots.mjs [outdir]   (default docs/reports/T-1945-evidence)
import { makeProfileDir } from './_cdp-profile.mjs';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';   // T-1395: rejects on Chrome's death and after cmdMs, never waits for ever

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const SERVER = join(HERE, 'gallery-serve.py');
const SRC = process.env.T1945_SRC || join(REPO, 'src/aef-workflow-designer.html');
const OUT = process.argv[2] || join(REPO, 'docs/reports/T-1945-evidence');
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findChrome() { const cache = join(homedir(), '.cache', 'ms-playwright'); const c = []; if (existsSync(cache)) for (const d of readdirSync(cache)) if (d.startsWith('chromium-')) c.push(join(cache, d, 'chrome-linux64', 'chrome')); c.sort().reverse(); for (const x of c) if (existsSync(x)) return x; throw new Error('no chromium'); }
function freePort() { return new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); }); }
async function waitPortFile(f) { const t0 = Date.now(); while (Date.now() - t0 < (+process.env.CDP_READY_MS || 15000)) { if (existsSync(f)) { const t = readFileSync(f, 'utf8').split('\n'); if (t[0] && t[0].trim()) return parseInt(t[0].trim(), 10); } await sleep(100); } throw new Error('no devtools port'); }
async function ev(cmd, e) { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails)); return r.result.value; }
async function waitReady(cmd) { const t0 = Date.now(); for (;;) { const ok = await ev(cmd, `(typeof parseBpmnXml==='function'&&_appReady===true&&(typeof _deepLinkSettled==='undefined'||_deepLinkSettled!==null))`).catch(() => false); if (ok) return; if (Date.now() - t0 > (+process.env.CDP_READY_MS || 20000)) throw new Error('editor not ready'); await sleep(150); } }

const AEF = 'http://anchorpoint.framework/aef/extensions';

const MAPS_DIR = join(REPO, 'tests', 'fixtures', 'aef');

async function main() {
  mkdirSync(OUT, { recursive: true });
  const maps = readdirSync(MAPS_DIR).filter(f => f.endsWith('.bpmn')).sort();
  const doc = mkdtempSync(join(tmpdir(), 't1945s-doc-')), repo = mkdtempSync(join(tmpdir(), 't1945s-repo-'));
  copyFileSync(SRC, join(doc, 'designer.html')); mkdirSync(join(doc, 'rendered'), { recursive: true });
  const port = await freePort();
  const py = spawn('python3', [SERVER, String(port), '--repo', repo, '--docroot', doc, '--bind', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const BASE = `http://127.0.0.1:${port}`;
  const udd = makeProfileDir('t1945s-udd-');
  const br = spawn(findChrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900', '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cl; const written = []; const index = [];
  try {
    for (let i = 0; i < 100; i++) { try { if ((await fetch(BASE + '/api/health')).ok) break; } catch (_) {} await sleep(100); }
    cl = cdp(await pageWsUrl(await waitPortFile(join(udd, 'DevToolsActivePort')))); await cl.ready; const { cmd } = cl;
    await cmd('Page.enable'); await cmd('Runtime.enable');
    for (const m of maps) {
      const xml = readFileSync(join(MAPS_DIR, m), 'utf8');
      const base = m.replace(/\.bpmn$/, '');
      await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await cmd('Page.navigate', { url: `${BASE}/designer.html` });
      await waitReady(cmd); await sleep(400);
      await ev(cmd, `adoptImportedXml(${JSON.stringify(xml)}); true`);
      await sleep(300);
      const steps = await ev(cmd, `state.nodes.filter(function(n){ var io = n.io || {}; return ((io.inputs || []).length + (io.outputs || []).length) > 0; })
        .map(function(n){ return { id: n.id, name: n.name || n.id, ins: (n.io.inputs || []).length, outs: (n.io.outputs || []).length }; })`);
      for (const [k, s] of steps.entries()) {
        // tall enough that the panel holds the whole I/O section; then clip to that section. Sized for EACH state, after
        // its details are opened or closed (T-1945 review: sizing once, before opening them, cut the bottom off).
        const files = { closed: [], tech: [] };
        let none = false;
        for (const tech of [false, true]) {
          await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          const need = await ev(cmd, `(function(){
            selection = { kind: 'node', id: ${JSON.stringify(s.id)} }; multiSelect = new Set([${JSON.stringify(s.id)}]);
            if (typeof findingsView !== 'undefined' && findingsView.state !== 'unchecked') { var c = document.getElementById('findings-close'); if (c) c.click(); }
            renderAll(); renderProperties();
            var p = document.getElementById('properties');
            p.querySelectorAll('details.io-v11-tech').forEach(function(d){ d.open = ${tech}; });
            var blk = p.querySelector('.io-block'), sec = blk && blk.closest('.props-section');
            return sec ? Math.ceil(sec.scrollHeight + 400) : 0; })()`);
          if (!need) { none = true; break; }
          await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: Math.max(900, Math.min(need + 900, 30000)), deviceScaleFactor: 1, mobile: false });
          await sleep(250);
          const r = await ev(cmd, `(function(){
            var p = document.getElementById('properties');
            p.querySelectorAll('details.io-v11-tech').forEach(function(d){ d.open = ${tech}; });
            var sec = p.querySelector('.io-block').closest('.props-section');
            p.scrollTop = Math.max(0, sec.offsetTop - p.offsetTop - 4);
            var b = sec.getBoundingClientRect(), pr = p.getBoundingClientRect();
            return { x: pr.x, y: Math.max(pr.y, b.y), w: pr.width, h: Math.min(b.bottom, pr.bottom) - Math.max(pr.y, b.y), cut: b.bottom > pr.bottom + 1 }; })()`);
          if (r.cut) console.error(`warn: ${base} ${s.id}${tech ? ' (details open)' : ''}: the section still runs past the panel`);
          await sleep(150);
          // T-1945 review: a reviewer seat cannot open a very tall image, so a section taller than PART px is cut into
          // overlapping parts (-p1, -p2, ...), each listed by name in index.json (a seat that cannot list a folder can
          // still open every shot)
          const PART = 1400, OVER = 60, stem = `${base}-${String(k + 1).padStart(2, '0')}-${s.id}${tech ? '-tech' : ''}`;
          const h = Math.max(40, r.h), parts = h <= PART + OVER ? 1 : Math.ceil((h - OVER) / (PART - OVER));
          for (let pi = 0; pi < parts; pi++) {
            // a single part keeps its full height (review round 2: one section of 1400-1460 px lost its last line)
            const y0 = r.y + pi * (PART - OVER), ph = parts === 1 ? h : Math.min(PART, r.y + h - y0);
            const file = parts === 1 ? `${stem}.png` : `${stem}-p${pi + 1}.png`;
            const shot = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: r.x, y: y0, width: r.w, height: ph, scale: 1 } });
            writeFileSync(join(OUT, file), Buffer.from(shot.data, 'base64')); written.push(file);
            files[tech ? 'tech' : 'closed'].push(file);
          }
        }
        if (none) { console.error(`warn: ${base} ${s.id}: no I/O section`); continue; }
        index.push({ map: m, step: s.id, name: s.name, inputs: s.ins, outputs: s.outs, files });
      }
    }
    writeFileSync(join(OUT, 'index.json'), JSON.stringify(index, null, 1));
    console.log(JSON.stringify({ ok: true, out: OUT, maps: maps.length, steps: index.length, files: written.length }));
  } catch (e) { console.log(JSON.stringify({ ok: false, error: String(e && e.stack || e) })); process.exitCode = 1; }
  finally {
    try { cl && cl.close(); } catch (_) {} try { br.kill('SIGKILL'); } catch (_) {} try { py.kill('SIGKILL'); } catch (_) {}
    for (const d of [doc, repo, udd]) { try { rmSync(d, { recursive: true, force: true }); } catch (_) {} }
  }
}
main();
