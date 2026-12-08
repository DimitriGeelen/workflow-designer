#!/usr/bin/env python3
"""_t1565-dogfood-gate — a designer release is cut only after it was tried on our own maps (T-1565).

Operator, 2026-12-07: "your own workflows are in a very old version ... eat your own dog food. The first thing we do
is test out new versions on our own workflow drawings." Harnesses open the 24 maps in examples/aef-processes/rendered/
and measure them, but nobody opened one as a person does, cleaned it, saved it and looked; 21 of the 24 had last been
written a month and many releases earlier. The dogfood pass is work for the agent and an independent reviewer before
the cut (re-clean the maps through the candidate, read shots at 1024 / 1440 / 1920, a [REVIEW] verdict); this gate is
the release job's half: it refuses to cut a version whose pass did not happen on exactly this designer.

  check --version V   exit 0 when all hold, 1 when one does not (each failure named), 2 when it cannot measure:
    1. docs/reports/dogfood/V.yaml is committed and unchanged in the work tree, and says `version: V`
    2. its designer_sha256 is the sha256 of src/aef-workflow-designer.html now (the pass ran on THIS designer)
    3. its review names a verdict in .context/reviews/verdicts.jsonl that is green, for its task; or says `operator`
       and the operator's tick of a [REVIEW] criterion of its task is in the Human-tick ledger
    4. its shots directory exists and holds at least `maps` images
    5. every corpus map is a Clean fixpoint under this designer: tools/_t1556-corpus-positions.py --check reports
       "already at Clean's positions" for each (skipped with --no-fixpoint, for tests; never in a release job)

Record (docs/reports/dogfood/V.yaml):
    version: 0.55.0-be.2
    task: T-1565
    designer_sha256: <sha256 of src/aef-workflow-designer.html the pass ran on>
    maps: 24
    shots: docs/reports/dogfood/0.55.0-be.2/
    review: V-YYYYMMDD-xxxxxxxx
"""
import argparse
import glob
import hashlib
import json
import os
import subprocess
import sys

ROOT = os.environ.get('T1565_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = 'src/aef-workflow-designer.html'
CORPUS = 'examples/aef-processes/rendered'


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def git(*args):
    return subprocess.run(['git', '-C', ROOT] + list(args), capture_output=True, text=True)


def load_record(path):
    import yaml
    with open(path) as fh:
        doc = yaml.safe_load(fh)
    return doc if isinstance(doc, dict) else None


def check(version, fixpoint=True):
    fails = []
    rel = 'docs/reports/dogfood/%s.yaml' % version
    path = os.path.join(ROOT, rel)
    if not os.path.isfile(path):
        return ['no dogfood record %s: try %s on our own maps first (T-1565)' % (rel, version)]
    if git('ls-files', '--error-unmatch', rel).returncode != 0:
        fails.append('%s is not committed' % rel)
    elif git('diff', '--quiet', 'HEAD', '--', rel).returncode != 0:
        fails.append('%s has uncommitted changes' % rel)
    try:
        rec = load_record(path)
    except Exception as exc:  # noqa: BLE001 — an unreadable record is a failure, named
        return fails + ['%s does not parse: %s' % (rel, str(exc).splitlines()[0][:120])]
    if rec is None:
        return fails + ['%s is not a mapping' % rel]

    if str(rec.get('version', '')) != version:
        fails.append('record says version %r, not %r' % (rec.get('version'), version))

    src = os.path.join(ROOT, SRC)
    if not os.path.isfile(src):
        raise FileNotFoundError(SRC)
    now = sha256(src)
    if str(rec.get('designer_sha256', '')) != now:
        fails.append('the pass ran on designer %s, but %s is now %s: dogfood this designer'
                     % (str(rec.get('designer_sha256', ''))[:12] or '(none)', SRC, now[:12]))

    vid, task = str(rec.get('review', '')), str(rec.get('task', ''))
    if vid == 'operator':
        # The review went to the operator (0.55.0-be.2: no reviewer seat could open every shot, 2026-12-08), who ticks
        # the [REVIEW] criterion on Watchtower; that tick, not a verdict, is the evidence. The Human-tick ledger holds it.
        ticks = os.path.join(ROOT, '.context', 'reviews', 'human-ac-ticks.jsonl')
        found = False
        if task and os.path.isfile(ticks):
            with open(ticks) as fh:
                for line in fh:
                    try:
                        r = json.loads(line)
                    except ValueError:
                        continue
                    if r.get('task') == task and str(r.get('criterion', '')).startswith('[REVIEW]'):
                        found = True
        if not found:
            fails.append('review: operator, but no operator tick of a [REVIEW] criterion of %s in the Human-tick ledger'
                         % (task or '(no task)'))
    row = None
    ledger = os.path.join(ROOT, '.context', 'reviews', 'verdicts.jsonl')
    if vid and vid != 'operator' and os.path.isfile(ledger):
        with open(ledger) as fh:
            for line in fh:
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                if r.get('id') == vid:
                    row = r
    if vid == 'operator':
        pass                                   # judged above, from the Human-tick ledger
    elif not vid:
        fails.append('record names no review verdict')
    elif row is None:
        fails.append('review %s is not in the verdict ledger' % vid)
    else:
        if row.get('verdict') != 'green':
            fails.append('review %s is %s, not green' % (vid, row.get('verdict')))
        if task and row.get('task') != task:
            fails.append('review %s is for %s, not %s' % (vid, row.get('task'), task))

    try:
        maps = int(rec.get('maps', 0))
    except (TypeError, ValueError):
        maps = 0
    shots = os.path.join(ROOT, str(rec.get('shots', '')))
    if maps < 1:
        fails.append('record names no map count')
    elif not rec.get('shots') or not os.path.isdir(shots):
        fails.append('shots directory %r is missing' % rec.get('shots'))
    else:
        n = len(glob.glob(os.path.join(shots, '*.png')))
        if n < maps:
            fails.append('%d shot(s) in %s, fewer than the %d maps (take them: node tools/_t1565-dogfood-shots.mjs %s)'
                         % (n, rec.get('shots'), maps, rec.get('shots')))

    if fixpoint:
        names = sorted(os.path.splitext(os.path.basename(p))[0] for p in glob.glob(os.path.join(ROOT, CORPUS, '*.bpmn')))
        if not names:
            raise FileNotFoundError(CORPUS)
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', '_t1556-corpus-positions.py'), '--check'] + names,
                           capture_output=True, text=True, cwd=ROOT, timeout=3600)
        at = [ln for ln in r.stdout.splitlines() if ln.endswith("already at Clean's positions")]
        moved = [ln.split(':')[0] for ln in r.stdout.splitlines() if ': would change' in ln]
        if r.returncode != 0 or len(at) != len(names):
            fails.append('corpus maps not at Clean layout under this designer: %d of %d at a fixpoint%s%s'
                         % (len(at), len(names), (' (would move: %s)' % ', '.join(moved[:6])) if moved else '',
                            '' if r.returncode == 0 else ' (rc %d)' % r.returncode))
    return fails


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    sub = ap.add_subparsers(dest='cmd', required=True)
    c = sub.add_parser('check')
    c.add_argument('--version', required=True)
    c.add_argument('--no-fixpoint', action='store_true', help='skip the Clean-fixpoint run (tests only)')
    a = ap.parse_args()
    try:
        fails = check(a.version, fixpoint=not a.no_fixpoint)
    except (FileNotFoundError, ImportError, subprocess.TimeoutExpired) as exc:
        print('CANNOT MEASURE: %s' % exc)
        return 2
    if fails:
        print('REFUSED: %s was not dogfooded on our own maps (T-1565):' % a.version)
        for f in fails:
            print('  - ' + f)
        return 1
    print('OK: %s dogfooded on our own maps with this designer, reviewed green' % a.version)
    return 0


if __name__ == '__main__':
    sys.exit(main())
