#!/usr/bin/env python3
"""T-1549 — `node tools/designer.mjs roundtrip` (T-1548 GO, build 1 of 3): open a map in the real designer headless,
take what Save writes, compare it with the input.

  R1 a map the designer saved roundtrips: exit 0, --json says identical with the version and the node count, and the
     --out bytes equal the input
  R2 the tool's save is what a person's Save writes: for a designer-saved map and for two that a save changes, the
     --out bytes equal the file the toolbar's Save button downloads after a ?load= deep link over HTTP
     (tools/_t1549-save-reference-cdp.mjs: another route, a real mouse click)
  R3 T-1507's teeth: a lane carrying camunda:candidateGroups, stabilised by one save, is identical through the current
     designer (exit 0) and differs through dist 0.53.0 (exit 1), the removed line naming the attribute
  R4 a map with no workflowMeta uuid differs on every open, and the report says why (a note on stderr and in --json)
  R5 each failure exits 2 with its reason, and writes nothing: no browser (CHROME missing), a browser that crashes at
     start (killed by a signal: reported at once with what it said), the artifact missing, its
     sha256 not the --sha256 given, --out the input (also through a symlink), not BPMN XML, XML that does not parse,
     a map with 0 nodes; a right --sha256 is accepted
  R6 the input is never written, and without --out nothing is written beside it
  R7 offline: a designer copy reaching for a local server (img, script, fetch) gets nothing through; --json lists them

Browser tier (it starts Chrome about two dozen times, ~20 s). T1549_TOOL=<a copy of designer.mjs> runs the checks
against that copy (a copy saving one character differently fails R2). Exit 0 all pass, 1 a check failed.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import hashlib
import http.server
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.environ.get('T1549_TOOL') or os.path.join(ROOT, 'tools', 'designer.mjs')
REF = os.path.join(ROOT, 'tools', '_t1549-save-reference-cdp.mjs')
CURRENT = os.environ.get('T1549_DESIGNER') or os.path.join(ROOT, 'src', 'aef-workflow-designer.html')
OLD = os.path.join(ROOT, 'dist', 'aef-workflow-designer-0.53.0.html')
GF = os.path.join(ROOT, 'tests', 'fixtures', 'greenfield', 'ws-otb-fasen-voorbeeld.bpmn')
CHANGED = [os.path.join(ROOT, 'tests', 'fixtures', 'aef-bpmn', 's4-exemplar.bpmn'),
           os.path.join(ROOT, 'tests', 'fixtures', 'third-party', 'aef-draft-inception-readiness-v2.bpmn')]
CAM = 'http://camunda.org/schema/1.0/bpmn'
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def rt(mapf, designer=CURRENT, *extra, env=None):
    e = dict(os.environ)
    if env:
        e.update(env)
    p = subprocess.run(['node', TOOL, 'roundtrip', mapf, '--designer', designer, *extra],
                       capture_output=True, text=True, timeout=180, env=e)
    return p.returncode, p.stdout, p.stderr


def read(p):
    with open(p, 'rb') as f:
        return f.read()


def main():
    tmp = tempfile.mkdtemp(prefix='t1549-')
    try:
        # a designer-saved map: the Greenfield sample (another tool's) saved once
        s1 = os.path.join(tmp, 's1.bpmn')
        rc0, _, err0 = rt(GF, CURRENT, '--out', s1)
        if rc0 != 1 or not os.path.exists(s1):
            leg(False, 'harness: the first save of the Greenfield sample', f'rc={rc0} {err0.strip()[:300]}')
            return
        version = re.search(r"const APP_VERSION = '([^']+)'", open(CURRENT, encoding='utf-8').read()).group(1)

        # R1
        s2 = os.path.join(tmp, 's2.bpmn')
        rc, out, err = rt(s1, CURRENT, '--out', s2, '--json')
        j = json.loads(out) if out.strip().startswith('{') else {}
        leg(rc == 0 and j.get('identical') is True and j.get('diff') == [] and j.get('designer_version') == version
            and j.get('nodes') == 24 and read(s2) == read(s1)
            and f'designer {version}, 24 nodes' in err,
            'R1 a designer-saved map roundtrips: exit 0, identical, version and node count on stderr and in --json, --out equals the input',
            f'rc={rc} json={str(j)[:200]} err={err.strip()[:200]}')

        # R2
        r2 = []
        for m in [s1] + CHANGED:
            t, r = os.path.join(tmp, 'tool.bpmn'), os.path.join(tmp, 'ref.bpmn')
            for f in (t, r):
                if os.path.exists(f):
                    os.remove(f)
            rc_t, _, et = rt(m, CURRENT, '--out', t)
            pr = subprocess.run(['node', REF, CURRENT, m, r], capture_output=True, text=True, timeout=180)
            same = os.path.exists(t) and os.path.exists(r) and read(t) == read(r)
            r2.append((os.path.basename(m), rc_t, pr.returncode, same, (pr.stderr or et).strip()[:160]))
        leg(all(x[2] == 0 and x[3] for x in r2) and r2[0][1] == 0 and all(x[1] == 1 for x in r2[1:]),
            'R2 the tool writes what Save writes: --out equals the Save button\'s download (?load= over HTTP), unchanged and changed maps',
            str(r2)[:600])

        # R3
        x = open(s1, encoding='utf-8').read()
        x = x.replace('<bpmn:definitions xmlns:bpmn=', f'<bpmn:definitions xmlns:camunda="{CAM}" xmlns:bpmn=', 1)
        lane = '<bpmn:lane id="Lane_Salesforce" name="Salesforce">'
        ok_fixture = lane in x
        x = x.replace(lane, '<bpmn:lane id="Lane_Salesforce" name="Salesforce" camunda:candidateGroups="sales">', 1)
        l0, l1 = os.path.join(tmp, 'lane0.bpmn'), os.path.join(tmp, 'lane1.bpmn')
        open(l0, 'w', encoding='utf-8').write(x)
        rt(l0, CURRENT, '--out', l1)
        rc_c, _, _ = rt(l1, CURRENT)
        rc_o, out_o, err_o = rt(l1, OLD, '--json')
        jo = json.loads(out_o) if out_o.strip().startswith('{') else {}
        named = [d for d in jo.get('diff', []) if d.get('op') == '-' and 'camunda:candidateGroups="sales"' in d.get('text', '')]
        leg(ok_fixture and os.path.exists(l1) and rc_c == 0 and rc_o == 1 and jo.get('designer_version') == '0.53.0' and bool(named),
            'R3 T-1507 teeth: the lane attribute survives the current designer (exit 0) and 0.53.0 drops it (exit 1, named in the diff)',
            f'fixture={ok_fixture} current={rc_c} old={rc_o} named={str(named)[:160]} err={err_o.strip()[:160]}')

        # R4
        rc, out, err = rt(GF, CURRENT, '--json')
        j = json.loads(out) if out.strip().startswith('{') else {}
        leg(rc == 1 and any('uuid' in n for n in j.get('notes', [])) and 'note: the map has no aef:workflowMeta uuid' in err,
            'R4 a map with no workflowMeta uuid differs, and the report says why (stderr note, --json notes)',
            f'rc={rc} notes={j.get("notes")}')

        # R5
        art_sha = hashlib.sha256(read(CURRENT)).hexdigest()
        link = os.path.join(tmp, 'link.bpmn')
        os.symlink(s1, link)
        notxml = os.path.join(tmp, 'notxml.bpmn'); open(notxml, 'w').write('<x/>\n')
        broken = os.path.join(tmp, 'broken.bpmn')
        open(broken, 'w').write('<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"><bpmn:process id="p"/>')
        empty = os.path.join(tmp, 'empty.bpmn')
        open(empty, 'w').write('<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"><bpmn:process id="p"/></bpmn:definitions>')
        o = os.path.join(tmp, 'never.bpmn')
        # a browser that dies by a signal at start (Chrome's FATAL checks abort with SIGTRAP): reported at once, in its words
        crash = os.path.join(tmp, 'crashing-chrome')
        open(crash, 'w').write('#!/bin/sh\necho "FATAL: No usable sandbox!" >&2\nkill -TRAP $$\n')
        os.chmod(crash, 0o755)
        cases = [
            ('no browser', (s1, CURRENT, '--out', o), {'CHROME': os.path.join(tmp, 'no-chrome')}, 'no headless browser found'),
            ('the browser crashes at start', (s1, CURRENT, '--out', o), {'CHROME': crash},
             'exited before it was ready (killed by SIGTRAP); it said: FATAL: No usable sandbox!'),
            ('artifact missing', (s1, os.path.join(tmp, 'nope.html'), '--out', o), None, 'designer artifact not found'),
            ('sha256 not the one given', (s1, CURRENT, '--sha256', '0' * 64, '--out', o), None, f'sha256 is {art_sha}, not the --sha256 given'),
            ('--out is the input', (s1, CURRENT, '--out', s1), None, 'never writes its input'),
            ('--out is the input through a symlink', (s1, CURRENT, '--out', link), None, 'never writes its input'),
            ('not BPMN XML', (notxml, CURRENT, '--out', o), None, 'not BPMN XML'),
            ('XML that does not parse', (broken, CURRENT, '--out', o), None, 'map did not load in designer'),
            ('0 nodes', (empty, CURRENT, '--out', o), None, '0 nodes'),
        ]
        bad = []
        for name, args, env, why in cases:
            rc, _, err = rt(*args, env=env)
            if rc != 2 or why not in err or os.path.exists(o):
                bad.append(f'{name}: rc={rc} wrote={os.path.exists(o)} err={err.strip()[:140]}')
        rc_ok, _, _ = rt(s1, CURRENT, '--sha256', art_sha.upper())
        leg(not bad and rc_ok == 0, 'R5 each failure exits 2 with its reason and writes nothing; the right --sha256 is accepted',
            '; '.join(bad)[:700] + (f' right-sha rc={rc_ok}' if rc_ok else ''))

        # R6
        before = read(s1), sorted(os.listdir(tmp)), os.stat(s1).st_mtime_ns
        rt(s1, CURRENT)
        rt(GF, CURRENT)
        after = read(s1), sorted(os.listdir(tmp)), os.stat(s1).st_mtime_ns
        gf_unchanged = subprocess.run(['git', '-C', ROOT, 'diff', '--quiet', '--', os.path.relpath(GF, ROOT)]).returncode == 0
        leg(before == after and gf_unchanged, 'R6 the input is never written, and without --out nothing is written beside it',
            f'same={before == after} fixture-unchanged={gf_unchanged}')

        # R7 offline: a designer copy that reaches for a local server (fetch, an image, a script) gets nothing through
        hits = []

        class H(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                hits.append(self.path)
                self.send_response(200); self.end_headers(); self.wfile.write(b'x')

            def log_message(self, *a):
                pass
        srv = http.server.HTTPServer(('127.0.0.1', 0), H)
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            page = open(CURRENT, encoding='utf-8').read()
            probe = (f'<img src="http://127.0.0.1:{port}/img.png"><script src="http://127.0.0.1:{port}/s.js"></script>'
                     f'<script>fetch("http://127.0.0.1:{port}/fetch").catch(function(){{}});</script>')
            i = page.rfind('</body>')
            spy = os.path.join(tmp, 'spy.html')
            open(spy, 'w', encoding='utf-8').write(page[:i] + probe + page[i:] if i >= 0 else page + probe)
            rc, out, err = rt(s1, spy, '--json')
            j = json.loads(out) if out.strip().startswith('{') else {}
            blocked = j.get('offline_blocked', [])
        finally:
            srv.shutdown()
        leg(rc == 0 and not hits and any(f':{port}/' in u for u in blocked),
            'R7 offline: every request that is not file:, data: or blob: is refused (the local server saw none; the report lists them)',
            f'rc={rc} hits={hits} blocked={blocked[:4]} err={err.strip()[:160]}')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


main()
print(f'{fails} check(s) FAILED' if fails else 'all checks passed')
sys.exit(1 if fails else 0)
