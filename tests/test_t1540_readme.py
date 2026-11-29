#!/usr/bin/env python3
"""T-1540 — the README's links and pictures stay whole, and the tool that makes the pictures stays runnable.

The README is the repository's front page (GitHub shows it). It links local files and shows pictures made by
tools/readme-shots.mjs from AEF's maps. This checks, without a browser:

  R1 every local link and image in README.md resolves (at least 8 local links: a parse that finds none fails)
  R2 every picture the README shows is a PNG of a real size (not empty, not a stub)
  R3 tools/readme-shots.mjs parses (node --check) and the maps it exports by default exist in the corpus

Exit 0 all pass, 1 a check failed.
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
README = os.path.join(ROOT, 'README.md')
SHOTS = os.path.join(ROOT, 'tools', 'readme-shots.mjs')
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


text = open(README, encoding='utf-8').read()
links = [l.split('#')[0] for l in re.findall(r'\]\(([^)\s]+)\)', text) if not re.match(r'[a-z]+://', l)]
missing = [l for l in links if l and not os.path.exists(os.path.join(ROOT, l))]
leg(len(links) >= 8 and not missing, 'R1 every local link and image in README.md resolves',
    '%d local links; missing: %s' % (len(links), missing))

images = [l for l in re.findall(r'!\[[^\]]*\]\(([^)\s]+)\)', text) if not re.match(r'[a-z]+://', l)]
bad = []
for p in images:
    f = os.path.join(ROOT, p)
    try:
        with open(f, 'rb') as h:
            head = h.read(8)
        if head != b'\x89PNG\r\n\x1a\n' or os.path.getsize(f) < 50000:
            bad.append(p)
    except OSError:
        bad.append(p)
leg(len(images) >= 3 and not bad, 'R2 every picture the README shows is a real PNG', '%d pictures; bad: %s' % (len(images), bad))

try:
    r = subprocess.run(['node', '--check', SHOTS], capture_output=True, text=True, timeout=60)
    parses = r.returncode == 0
    why = (r.stderr or '').strip()[:200]
except (OSError, subprocess.TimeoutExpired) as e:
    parses, why = False, str(e)
src = open(SHOTS, encoding='utf-8').read()
m = re.search(r"arg\('--maps'\)\s*\|\|\s*'([^']+)'", src)
e = re.search(r"EDITOR_MAP\s*=\s*'([^']+)'", src)
maps = (m.group(1).split(',') if m else []) + ([e.group(1)] if e else [])
absent = [x for x in maps if not os.path.exists(os.path.join(ROOT, 'examples', 'aef-processes', 'rendered', x + '.bpmn'))]
leg(parses and len(maps) >= 2 and not absent, 'R3 tools/readme-shots.mjs parses and its default maps exist',
    'parses=%s %s maps=%s absent=%s' % (parses, why, maps, absent))

print('all legs passed' if not fails else '%d leg(s) FAILED' % fails)
sys.exit(1 if fails else 0)
