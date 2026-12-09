// T-1554 — an exported picture carries the fonts its text needs. Up to 0.55.0-be.1 buildExportSvg() inlined each
// element's font-family and not the fonts, so Export > PNG (the SVG drawn as an image, which sees only the fonts inside
// it and the host's) came out in a fallback font on any machine without Outfit and JetBrains Mono, while the boxes were
// sized for ours. Found by looking at a PNG (T-1550).
//
//   F1 a map with Latin text carries exactly two font files (Outfit, JetBrains Mono), each written once with the weight
//      range the page declares for that file; every rule's src is a data: URI
//   F2 a map with an extended-Latin name (Příprava předání) also carries Outfit's ext file, and only that one more
//   F3 the picture is drawn in those fonts and loses nothing by the selection: the PNG's pixels equal a drawing of the
//      same SVG with ALL the page's @font-face rules put in verbatim, and differ from a drawing with none (unless this
//      host has both families installed, which is said, not passed silently)
//   F4 complete on the first draw and deterministic: the first PNG after opening equals the 20th; two SVG exports of one
//      map are byte-identical
//   F5 the SVG stays standalone: parses as XML, no remote reference, one <style> holding only @font-face rules
//   F6 no text, no fonts: exportFontCss on a drawing without text gives nothing
//   F7 the PDF sheet is as before: its picture is the same export, and the print sheet's text is laid out at the same
//      width with and without the picture's own font rules (they only repeat the page's)
// Teeth: T1554_EDITOR=<dist 0.55.0-be.1> fails F1, F2 and F3.
import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { makeProfileDir, removeProfileDir, registerChrome } from './_cdp-profile.mjs';
import { pageWsUrl } from './_cdp-attach.mjs';
import { cdp } from './_cdp-client.mjs';
import { findBrowser } from './designer.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EDITOR = process.env.T1554_EDITOR || join(ROOT, 'src', 'aef-workflow-designer.html');
const MAP = readFileSync(join(ROOT, 'tests/fixtures/aef-bpmn/s4-exemplar.bpmn'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const leg = (ok, name, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) fails++; };
if (!MAP.includes('name="Prepare handoff"')) { console.log('harness: the fixture has no "Prepare handoff" step'); process.exit(2); }
const MAP_EXT = MAP.replace('name="Prepare handoff"', 'name="Příprava předání"');

// in-page helpers: the @font-face rules of an SVG text, and an SVG drawn as an image to a PNG data URL (the path renderPng takes)
const HELPERS = `window.__t1554 = {
  faces: function(svg){ return (svg.match(/@font-face\\s*\\{[^}]*\\}/g) || []).map(function(r){
    var g = function(re){ var m = re.exec(r); return m ? m[1].trim() : null; };
    return { family: g(/font-family:\\s*['"]?([^;'"]+)/), weight: g(/font-weight:\\s*([^;]+)/), data: /src:\\s*url\\(["']?data:/.test(r),
             ext: /U\\+0*100-/i.test(r), bytes: r.length }; }); },
  draw: function(svg, w, h){ return new Promise(function(res, rej){ var img = new Image();
    img.onload = function(){ var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); res(c.toDataURL('image/png')); };
    img.onerror = function(){ rej(new Error('svg not drawable')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); },
  png: function(){ return renderPng(1).then(function(b){ return new Promise(function(res){ var fr = new FileReader(); fr.onload = function(){ res(fr.result); }; fr.readAsDataURL(b); }); }); },
  pageRules: function(){ var out = []; for (var i = 0; i < document.styleSheets.length; i++) { var rs; try { rs = document.styleSheets[i].cssRules; } catch (e) { continue; }
    for (var j = 0; j < rs.length; j++) if (rs[j] instanceof CSSFontFaceRule) out.push(rs[j].cssText); } return out; },
  withStyle: function(svg, css){ var bare = svg.replace(/<style[^>]*>[\\s\\S]*?<\\/style>/, '');
    return css === null ? bare : bare.replace(/(<\\/title>)/, '$1<style>' + css.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</style>'); },
  hostHas: async function(family){ var t = function(f){ return __t1554.draw('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="40"><text x="2" y="28" font-size="24" font-family="' + f + '">Handgloves 0123 wiQ</text></svg>', 400, 40); };
    return (await t("'" + family + "', serif")) !== (await t('serif')) || (await t("'" + family + "', monospace")) !== (await t('monospace')); }
}; true`;

const doc = mkdtempSync(join(tmpdir(), 't1554-doc-'));
copyFileSync(EDITOR, join(doc, 'designer.html'));
const port = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const py = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', doc], { stdio: 'ignore' });
let br = null, cl = null, udd = null;
try {
  for (let k = 0; k < 100; k++) { try { await fetch(`http://127.0.0.1:${port}/designer.html`); break; } catch { await sleep(100); } }
  udd = makeProfileDir('t1554-');
  br = spawn(findBrowser(), ['--headless=new', '--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--window-size=1440,900',
    '--remote-debugging-port=0', `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
  registerChrome(udd, br);
  let dp; for (let k = 0; k < (+process.env.CDP_READY_MS || 15000) / 100 && !dp; k++) { try { dp = parseInt(readFileSync(join(udd, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10); } catch { await sleep(100); } }
  if (!dp) throw new Error('no devtools port');
  cl = cdp(await pageWsUrl(dp), { cmdMs: 90000 }); await cl.ready;
  const ev = async e => { const r = await cl.cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cl.cmd('Page.enable'); await cl.cmd('Runtime.enable');
  const fresh = async xml => {
    for (const pass of [0, 1]) {
      await cl.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/designer.html` });
      for (let k = 0; k < 200; k++) { if (await ev(`typeof _appReady!=='undefined'&&_appReady===true`).catch(() => false)) break; await sleep(100); }
      if (!pass) await ev(`(function(){ try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} return true; })()`);
    }
    await ev(HELPERS);
    await ev(`(function(x){ adoptImportedXml(x, { userImport: true }); return true; })(${JSON.stringify(xml)})`);
  };

  // F4 first: the very first picture after opening, before anything else has drawn or waited
  await fresh(MAP);
  const firstPng = await ev(`__t1554.png()`);
  await ev(`document.fonts.ready.then(function(){ return true; })`);
  const ex = await ev(`(function(){ var e = buildExportSvg(); return { svg: e.svg, width: e.width, height: e.height }; })()`);
  const faces = await ev(`__t1554.faces(${JSON.stringify(ex.svg)})`);
  const fam = faces.map(f => `${f.family} ${f.weight}${f.ext ? ' ext' : ''}`).sort();
  leg(faces.length === 2 && faces.every(f => f.data && !f.ext) && fam.join('|') === 'JetBrains Mono 400 600|Outfit 400 700',
    'F1 a Latin map carries exactly two font files (Outfit 400-700, JetBrains Mono 400-600), each once, as data: URIs',
    `${fam.join(' | ') || 'no @font-face rule'}; font rules ${faces.reduce((a, f) => a + f.bytes, 0)} of ${ex.svg.length} chars`);

  // F3 pixels
  const hostHas = { outfit: await ev(`__t1554.hostHas('Outfit')`), mono: await ev(`__t1554.hostHas('JetBrains Mono')`) };
  const own = await ev(`__t1554.draw(${JSON.stringify(ex.svg)}, ${ex.width}, ${ex.height})`);
  const all = await ev(`__t1554.draw(__t1554.withStyle(${JSON.stringify(ex.svg)}, __t1554.pageRules().join('\\n')), ${ex.width}, ${ex.height})`);
  const none = await ev(`__t1554.draw(__t1554.withStyle(${JSON.stringify(ex.svg)}, null), ${ex.width}, ${ex.height})`);
  const nRules = await ev(`__t1554.pageRules().length`);
  const hostBoth = hostHas.outfit && hostHas.mono;
  leg(own === all && (own !== none || hostBoth) && nRules >= 4,
    `F3 the picture is drawn in its fonts: its pixels equal a drawing with all ${nRules} page font rules, and differ from one with none`
    + (hostBoth ? ' (NOT MEASURED: this host has both families installed, so a drawing without them looks the same)' : ''),
    `own==all ${own === all}; own!=none ${own !== none}; host has Outfit ${hostHas.outfit}, JetBrains Mono ${hostHas.mono}`);

  // F4 the rest
  let same = firstPng === (await ev(`__t1554.png()`)), n = 1;
  for (; n < 20 && same; n++) same = (await ev(`__t1554.png()`)) === firstPng;
  const svg2 = await ev(`buildExportSvg().svg`);
  leg(same && svg2 === ex.svg && firstPng === own, 'F4 complete on the first draw and deterministic: the first PNG after opening equals each of 20, and the drawing of the SVG; two SVG exports are byte-identical',
    `pngs identical ${same} (${n}); first==drawing ${firstPng === own}; svg identical ${svg2 === ex.svg}`);

  // F5 standalone
  const f5 = await ev(`(function(svg){ var d = new DOMParser().parseFromString(svg, 'image/svg+xml');
    var styles = d.getElementsByTagName('style');
    var css = styles.length ? styles[0].textContent : '';
    return { parse: d.getElementsByTagName('parsererror').length === 0, styles: styles.length,
      onlyFaces: css.replace(/@font-face\\s*\\{[^}]*\\}/g, '').trim() === '',
      remote: (svg.match(/url\\(\\s*['"]?(https?:)?\\/\\/|(xlink:)?href="https?:|@import/g) || []).length,
      urls: (css.match(/url\\(/g) || []).length, dataUrls: (css.match(/url\\(["']?data:font\\//g) || []).length }; })(${JSON.stringify(ex.svg)})`);
  leg(f5.parse && f5.remote === 0 && (faces.length === 0 || (f5.styles === 1 && f5.onlyFaces && f5.urls === f5.dataUrls && f5.urls === faces.length)),
    'F5 the SVG stays standalone: parses as XML, no remote reference, one <style> holding only @font-face rules with data: fonts', JSON.stringify(f5));

  // F6 no text
  const noText = await ev(`(function(){ if (typeof exportFontCss !== 'function') return 'no exportFontCss';
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.innerHTML = '<title>t</title><rect width="5" height="5"/><text style="font-family:Outfit">   </text>';
    return exportFontCss(s); })()`);
  leg(noText === '', 'F6 no text, no fonts: a drawing without text carries no font rule', JSON.stringify(String(noText).slice(0, 60)));

  // F7 the print sheet
  const f7 = await ev(`(function(){ if (typeof printMapSheet !== 'function') return { skip: true };
    var realPrint = window.print; window.print = function(){};
    try { printMapSheet('a4'); } finally { window.print = realPrint; }
    var sheet = document.querySelector('#print-sheet, .print-sheet, [data-print-sheet]');
    var svg = sheet ? sheet.querySelector('svg') : null;
    if (!svg) return { sheet: !!sheet, svg: false };
    var texts = Array.prototype.slice.call(svg.querySelectorAll('text')).filter(function(t){ return t.textContent.trim(); });
    var width = function(){ return texts.map(function(t){ return Math.round(t.getComputedTextLength() * 100) / 100; }).join(','); };
    var withRules = width();
    var st = svg.querySelector('style'); var had = !!st; if (st) st.remove();
    var without = width();
    return { sheet: true, svg: true, texts: texts.length, had: had, same: withRules === without }; })()`);
  leg(f7.skip || (f7.svg && f7.texts > 0 && f7.same), 'F7 the PDF sheet is as before: its text is laid out at the same widths with and without the picture\'s own font rules', JSON.stringify(f7));

  // F2 extended Latin
  await fresh(MAP_EXT);
  await ev(`document.fonts.ready.then(function(){ renderAll(); return document.fonts.ready; }).then(function(){ return true; })`);
  const exE = await ev(`buildExportSvg().svg`);
  const facesE = await ev(`__t1554.faces(${JSON.stringify(exE)})`);
  const famE = facesE.map(f => `${f.family}${f.ext ? ' ext' : ''}`).sort();
  leg(exE.includes('Příprava') && famE.join('|') === 'JetBrains Mono|Outfit|Outfit ext',
    'F2 a map with an extended-Latin name also carries Outfit\'s ext file, and only that one more', famE.join(' | ') || 'no @font-face rule');
} catch (e) {
  leg(false, 'harness error', String(e && e.message || e).slice(0, 400));
} finally {
  try { cl && cl.close(); } catch {}
  if (br) { const d = new Promise(r => br.once('exit', r)); try { br.kill('SIGKILL'); } catch {} await Promise.race([d, sleep(3000)]); }
  py.kill('SIGKILL');
  if (udd) removeProfileDir(udd);
  try { rmSync(doc, { recursive: true, force: true }); } catch {}
  console.log(fails ? `${fails} leg(s) FAILED` : 'all legs passed');
  process.exit(fails ? 1 : 0);
}
