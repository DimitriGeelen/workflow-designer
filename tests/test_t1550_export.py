#!/usr/bin/env python3
"""T-1550 — `node tools/designer.mjs export` (T-1548 GO, build 2 of 3): the picture the designer's Export menu gives,
from the command line.

  E1 the tool writes what the menu downloads: SVG, PNG 1x and PNG 2x of a map equal, byte for byte, the file the
     browser downloads after real clicks on Export and the menu's item (tools/_t1549-save-reference-cdp.mjs: another
     route, HTTP and a ?load= deep link); the SVG of a second, larger map too
  E2 the picture is what the report says: the PNG's own header gives width x height, equal to --json's and to the
     SVG's size times the scale; the default scale is 1; stderr names the designer version, the node count and the size
  E3 fonts are said, never silently another picture: the current designer's picture carries the fonts it asks for
     (T-1554; --json fonts.carried, no note); through dist 0.55.0-be.1 the SVG's note names the fonts it does not carry
     and a PNG drawn without them on this host says so
  E4 each failure exits 2 with its reason and writes nothing: no format, both formats, a scale out of range, no --out,
     --out the input, a picture too large to encode, --svg given to roundtrip, a designer from before the export
     (dist 0.43.0), and roundtrip's failures on the shared opening (artifact sha256, 0 nodes)
  E5 the input is never written
  E6 (T-1551) the command runs from a built authoring kit copied outside this repository, with the kit's own two files
     only (designer.mjs, _cdp-profile.mjs): the same SVG and the same save as through tools/

Browser tier (~35 s). T1550_TOOL=<a copy of designer.mjs> runs the checks against that copy (a copy that exports at
another scale fails E1 and E2). Exit 0 all pass, 1 a check failed.
"""
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.environ.get('T1550_TOOL') or os.path.join(ROOT, 'tools', 'designer.mjs')
REF = os.path.join(ROOT, 'tools', '_t1549-save-reference-cdp.mjs')
CURRENT = os.path.join(ROOT, 'src', 'aef-workflow-designer.html')
BEFORE_EXPORT = os.path.join(ROOT, 'dist', 'aef-workflow-designer-0.43.0.html')
BE1 = os.path.join(ROOT, 'dist', 'aef-workflow-designer-0.55.0-be.1.html')   # the last designer whose pictures do not carry their fonts (T-1554)
SMALL = os.path.join(ROOT, 'tests', 'fixtures', 'aef-bpmn', 's4-exemplar.bpmn')
LARGE = os.path.join(ROOT, 'tests', 'fixtures', 'third-party', 'aef-draft-inception-readiness-v2.bpmn')
WIDE = os.path.join(ROOT, 'tests', 'fixtures', 'greenfield', 'ws-otb-fasen-voorbeeld.bpmn')   # 2897 px wide: 8x is past the canvas limit
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def run(*args, env=None):
    e = dict(os.environ)
    if env:
        e.update(env)
    p = subprocess.run(['node', TOOL, *args], capture_output=True, text=True, timeout=180, env=e)
    return p.returncode, p.stdout, p.stderr


def read(p):
    with open(p, 'rb') as f:
        return f.read()


def png_size(b):
    if b[:8] != b'\x89PNG\r\n\x1a\n' or b[12:16] != b'IHDR':
        return None
    return struct.unpack('>II', b[16:24])


def main():
    tmp = tempfile.mkdtemp(prefix='t1550-')
    try:
        version = re.search(r"const APP_VERSION = '([^']+)'", open(CURRENT, encoding='utf-8').read()).group(1)

        # E1
        e1 = []
        for mapf, what, flags in [(SMALL, 'svg', ['--svg']), (SMALL, 'png1', ['--png', '1']), (SMALL, 'png2', ['--png', '2x']), (LARGE, 'svg', ['--svg'])]:
            t, r = os.path.join(tmp, 'tool.' + what), os.path.join(tmp, 'ref.' + what)
            for f in (t, r):
                if os.path.exists(f):
                    os.remove(f)
            rc, _, err = run('export', mapf, '--designer', CURRENT, *flags, '--out', t)
            pr = subprocess.run(['node', REF, CURRENT, mapf, r, what], capture_output=True, text=True, timeout=180)
            same = os.path.exists(t) and os.path.exists(r) and read(t) == read(r)
            e1.append((os.path.basename(mapf)[:14], what, rc, pr.returncode, same, (pr.stderr or '').strip()[:120] or err.strip()[:80]))
        leg(all(x[2] == 0 and x[3] == 0 and x[4] for x in e1),
            'E1 the tool writes what the Export menu downloads (real clicks, HTTP, ?load=): SVG, PNG 1x, PNG 2x, and a larger map\'s SVG', str(e1)[:700])

        # E2
        svg, p1, p2, pd = (os.path.join(tmp, n) for n in ('a.svg', 'a1.png', 'a2.png', 'ad.png'))
        rc_s, out_s, err_s = run('export', SMALL, '--designer', CURRENT, '--svg', '--out', svg, '--json')
        rc_1, out_1, err_1 = run('export', SMALL, '--designer', CURRENT, '--png', '1', '--out', p1, '--json')
        rc_2, out_2, err_2 = run('export', SMALL, '--designer', CURRENT, '--png', '2', '--out', p2, '--json')
        rc_d, out_d, _ = run('export', SMALL, '--designer', CURRENT, '--png', '--out', pd, '--json')
        js, j1, j2, jd = (json.loads(o) if o.strip().startswith('{') else {} for o in (out_s, out_1, out_2, out_d))
        head = re.search(r'<svg\b[^>]*>', read(svg).decode('utf-8')) if os.path.exists(svg) else None
        sw = int(re.search(r'\bwidth="(\d+)"', head.group(0)).group(1)) if head else None
        sh = int(re.search(r'\bheight="(\d+)"', head.group(0)).group(1)) if head else None
        s1, s2 = (png_size(read(p)) if os.path.exists(p) else None for p in (p1, p2))
        e2 = (rc_s == rc_1 == rc_2 == rc_d == 0 and sw and (js.get('width'), js.get('height')) == (sw, sh)
              and s1 == (sw, sh) == (j1.get('width'), j1.get('height')) and s2 == (2 * sw, 2 * sh) == (j2.get('width'), j2.get('height'))
              and j1.get('scale') == 1 and j2.get('scale') == 2 and jd.get('scale') == 1 and read(pd) == read(p1)
              and j2.get('bytes') == os.path.getsize(p2) and j2.get('designer_version') == version and j2.get('nodes') == 5 and j2.get('format') == 'png'
              and f'designer {version}, 5 nodes: PNG 2x, {2 * sw} x {2 * sh} px' in err_2 and f'SVG, {sw} x {sh} px' in err_s)
        leg(e2, 'E2 the PNG\'s own header, --json and the SVG agree on the size (x scale); default scale 1; stderr names version, nodes and size',
            f'svg={sw}x{sh} png1={s1} png2={s2} j2={ {k: j2.get(k) for k in ("width", "height", "scale", "nodes")} } err={err_2.strip()[:90]}')

        # E3: the current designer puts its fonts inside the picture (T-1554); 0.55.0-be.1 names them and does not
        fonts = js.get('fonts') or {}
        asked, carried, missing = fonts.get('asked', []), fonts.get('carried', []), fonts.get('missing', [])
        font_notes = [n for n in js.get('notes', []) + j2.get('notes', []) if 'font' in n]
        now_ok = 'Outfit' in asked and 'JetBrains Mono' in asked and sorted(carried) == sorted(asked) and missing == [] and not font_notes
        osvg, opng = os.path.join(tmp, 'old.svg'), os.path.join(tmp, 'old.png')
        _, o_s, _ = run('export', SMALL, '--designer', BE1, '--svg', '--out', osvg, '--json')
        _, o_p, _ = run('export', SMALL, '--designer', BE1, '--png', '--out', opng, '--json')
        ojs, ojp = (json.loads(o) if o.strip().startswith('{') else {} for o in (o_s, o_p))
        of = ojs.get('fonts') or {}
        o_asked, o_missing = of.get('asked', []), of.get('missing', [])
        svg_note = [n for n in ojs.get('notes', []) if 'names fonts it does not carry' in n]
        png_note = [n for n in ojp.get('notes', []) if "drawn with the host's fallback fonts" in n]
        old_ok = ('Outfit' in o_asked and of.get('carried') == [] and set(o_missing) <= set(o_asked)
                  and len(svg_note) == 1 and all(a in svg_note[0] for a in o_asked)
                  and bool(png_note) == bool(o_missing) and all(m in png_note[0] for m in o_missing))
        leg(now_ok and old_ok, 'E3 fonts are said: the current designer\'s picture carries the fonts it asks for (no note); 0.55.0-be.1\'s names them, and a PNG drawn without them on this host says so',
            f'now: asked={asked} carried={carried} missing={missing} notes={len(font_notes)} | be.1: asked={o_asked} carried={of.get("carried")} missing={o_missing} svg_note={bool(svg_note)} png_note={bool(png_note)}')

        # E4
        o = os.path.join(tmp, 'never.png')
        s1b = os.path.join(tmp, 'copy.bpmn')
        shutil.copy(SMALL, s1b)
        empty = os.path.join(tmp, 'empty.bpmn')
        open(empty, 'w').write('<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"><bpmn:process id="p"/></bpmn:definitions>')
        cases = [
            ('no format', ('export', SMALL, '--designer', CURRENT, '--out', o), 'export needs a picture format'),
            ('both formats', ('export', SMALL, '--designer', CURRENT, '--svg', '--png', '--out', o), 'one picture format only'),
            ('scale 0', ('export', SMALL, '--designer', CURRENT, '--png', '0', '--out', o), "is not a number from 0.1 to 8"),
            ('scale 99', ('export', SMALL, '--designer', CURRENT, '--png', '99x', '--out', o), "is not a number from 0.1 to 8"),
            ('no --out', ('export', SMALL, '--designer', CURRENT, '--svg'), 'export needs --out'),
            ('--out is the input', ('export', s1b, '--designer', CURRENT, '--svg', '--out', s1b), 'never writes its input'),
            ('too large to encode', ('export', WIDE, '--designer', CURRENT, '--png', '8', '--out', o), 'more than the browser can encode'),
            ('--svg given to roundtrip', ('roundtrip', SMALL, '--designer', CURRENT, '--svg'), '--svg belongs to export'),
            ('a designer from before the export', ('export', SMALL, '--designer', BEFORE_EXPORT, '--svg', '--out', o), 'has no picture export'),
            ('sha256 not the one given', ('export', SMALL, '--designer', CURRENT, '--sha256', '0' * 64, '--svg', '--out', o), 'not the --sha256 given'),
            ('0 nodes', ('export', empty, '--designer', CURRENT, '--svg', '--out', o), '0 nodes'),
        ]
        bad = []
        for name, args, why in cases:
            rc, _, err = run(*args)
            if rc != 2 or why not in err or os.path.exists(o):
                bad.append(f'{name}: rc={rc} wrote={os.path.exists(o)} err={err.strip()[:150]}')
        leg(not bad and read(s1b) == read(SMALL), 'E4 each failure exits 2 with its reason and writes nothing', '; '.join(bad)[:800])

        # E5
        unchanged = subprocess.run(['git', '-C', ROOT, 'diff', '--quiet', '--', os.path.relpath(SMALL, ROOT), os.path.relpath(LARGE, ROOT)]).returncode == 0
        leg(unchanged and hashlib.sha256(read(s1b)).hexdigest() == hashlib.sha256(read(SMALL)).hexdigest(), 'E5 the input is never written', f'fixtures-unchanged={unchanged}')

        # E6 (T-1551): from a built kit, copied outside this repository with nothing but the kit's own files
        kit = os.path.join(tmp, 'kit')
        b = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build-authoring-kit.py'), '--version', '0.0.0-test', '--out', kit],
                           capture_output=True, text=True, timeout=120)
        cmd = os.path.join(kit, 'designer', 'designer.mjs')
        inside = sorted(os.listdir(os.path.join(kit, 'designer'))) if os.path.isdir(os.path.join(kit, 'designer')) else []
        art = os.path.join(tmp, 'designer-artifact.html')
        shutil.copy(CURRENT, art)
        ksvg, kout = os.path.join(tmp, 'kit.svg'), os.path.join(tmp, 'kit-saved.bpmn')

        def kitrun(*args):
            p = subprocess.run(['node', cmd, *args], capture_output=True, text=True, timeout=180, cwd=tmp)
            return p.returncode, p.stdout, p.stderr
        rc_e, _, err_e = kitrun('export', SMALL, '--designer', art, '--sha256', hashlib.sha256(read(CURRENT)).hexdigest(), '--svg', '--out', ksvg)
        rc_r, _, err_r = kitrun('roundtrip', SMALL, '--designer', art, '--out', kout)
        rc_t, _, _ = run('roundtrip', SMALL, '--designer', CURRENT, '--out', os.path.join(tmp, 'tools-saved.bpmn'))
        leg(b.returncode == 0 and inside == ['SKILL.md', '_cdp-profile.mjs', 'designer.mjs'] and not os.path.realpath(cmd).startswith(ROOT + os.sep)
            and rc_e == 0 and os.path.exists(ksvg) and read(ksvg) == read(svg)
            and rc_r == rc_t == 1 and read(kout) == read(os.path.join(tmp, 'tools-saved.bpmn')),
            'E6 the command runs from a built kit outside the repository (its two files only): the same SVG and the same save as through tools/',
            f'build={b.returncode} designer/={inside} export={rc_e} roundtrip={rc_r}/{rc_t} {(err_e or err_r).strip()[:160]}')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


main()
print(f'{fails} check(s) FAILED' if fails else 'all checks passed')
sys.exit(1 if fails else 0)
