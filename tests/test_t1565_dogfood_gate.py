#!/usr/bin/env python3
"""T-1565 — a designer release is cut only after it was tried on our own maps.

tools/_t1565-dogfood-gate.py runs against throwaway repos (T1565_ROOT) holding a stand-in designer, a verdict ledger
and a dogfood record; the Clean-fixpoint run (which needs the real designer and Chrome) is skipped with --no-fixpoint
here and is never skipped in a release job.

  D1 a version with no record is refused, the record named
  D2 a complete record (this designer's sha256, a green review for its task, enough shots, committed) passes
  D3 the designer changed after the pass: refused, both shas named
  D4 the review is amber: refused
  D5 the review is not in the ledger, or is for another task: refused
  D6 fewer shots than maps: refused
  D7 the record is not committed (or edited after its commit): refused
  D8 tools/release-job.py writes the dogfood check into the preflight of both job kinds, so no release job runs
     without it
  D9 a review split over several criteria (a list of verdict ids): passes all green, refused naming one not green
  D10 `review: operator` is refused: the review is the independent reviewer's, never the operator's (2026-12-08)

Exit 0 all pass, 1 a check failed.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = os.path.join(ROOT, 'tools', '_t1565-dogfood-gate.py')
V = '9.9.9-be.1'
fails = 0


def leg(ok, name, detail=''):
    global fails
    print('%s  %s%s' % ('PASS' if ok else 'FAIL', name, ('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def sh(cwd, *a):
    return subprocess.run(list(a), cwd=cwd, capture_output=True, text=True, check=True)


def make(sha_ok=True, verdict='green', vtask='T-1565', shots=3, maps=3, commit=True, vid='V-20991231-aaaaaaaa'):
    d = tempfile.mkdtemp(prefix='t1565-')
    sh(d, 'git', 'init', '-q')
    sh(d, 'git', 'config', 'user.email', 't@example.invalid')
    sh(d, 'git', 'config', 'user.name', 't')
    os.makedirs(os.path.join(d, 'src'))
    with open(os.path.join(d, 'src', 'aef-workflow-designer.html'), 'w') as fh:
        fh.write('<html>designer</html>\n')
    import hashlib
    sha = hashlib.sha256(open(os.path.join(d, 'src', 'aef-workflow-designer.html'), 'rb').read()).hexdigest()
    os.makedirs(os.path.join(d, '.context', 'reviews'))
    with open(os.path.join(d, '.context', 'reviews', 'verdicts.jsonl'), 'w') as fh:
        fh.write(json.dumps({'id': vid, 'verdict': verdict, 'task': vtask}) + '\n')
    sd = os.path.join(d, 'docs', 'reports', 'dogfood', V)
    os.makedirs(sd)
    for i in range(shots):
        open(os.path.join(sd, 'm%d.png' % i), 'wb').close()
    rec = ('version: %s\ntask: T-1565\ndesigner_sha256: %s\nmaps: %d\nshots: docs/reports/dogfood/%s/\nreview: %s\n'
           % (V, sha if sha_ok else '0' * 64, maps, V, vid))
    with open(os.path.join(d, 'docs', 'reports', 'dogfood', V + '.yaml'), 'w') as fh:
        fh.write(rec)
    if commit:
        sh(d, 'git', 'add', '-A')
        sh(d, 'git', 'commit', '-qm', 'fixture')
    return d


def run(d, version=V):
    env = dict(os.environ, T1565_ROOT=d)
    return subprocess.run([sys.executable, GATE, 'check', '--version', version, '--no-fixpoint'],
                          capture_output=True, text=True, env=env)


cases = []
try:
    d = make(); cases.append(d)
    r = run(d, '9.9.9-be.2')
    leg(r.returncode == 1 and 'no dogfood record' in r.stdout, 'D1 no record: refused, named', r.stdout.strip()[:160])
    r = run(d)
    leg(r.returncode == 0 and r.stdout.startswith('OK'), 'D2 a complete record passes', r.stdout.strip()[:160])

    d = make(sha_ok=False); cases.append(d)
    r = run(d)
    leg(r.returncode == 1 and 'dogfood this designer' in r.stdout, 'D3 the designer changed after the pass: refused', r.stdout.strip()[:200])

    d = make(verdict='amber'); cases.append(d)
    r = run(d)
    leg(r.returncode == 1 and 'not green' in r.stdout, 'D4 an amber review: refused', r.stdout.strip()[:160])

    d = make(vtask='T-9999'); cases.append(d)
    r = run(d)
    d2 = make(); cases.append(d2)
    with open(os.path.join(d2, '.context', 'reviews', 'verdicts.jsonl'), 'w') as fh:
        fh.write('')
    r2 = run(d2)
    leg(r.returncode == 1 and 'not T-1565' in r.stdout and r2.returncode == 1 and 'not in the verdict ledger' in r2.stdout,
        'D5 a review for another task, or missing from the ledger: refused', (r.stdout + r2.stdout).strip()[:200])

    d = make(shots=2, maps=3); cases.append(d)
    r = run(d)
    leg(r.returncode == 1 and 'fewer than the 3 maps' in r.stdout, 'D6 fewer shots than maps: refused', r.stdout.strip()[:160])

    d = make(commit=False); cases.append(d)
    r = run(d)
    d2 = make(); cases.append(d2)
    with open(os.path.join(d2, 'docs', 'reports', 'dogfood', V + '.yaml'), 'a') as fh:
        fh.write('# edited after commit\n')
    r2 = run(d2)
    leg(r.returncode == 1 and 'not committed' in r.stdout and r2.returncode == 1 and 'uncommitted changes' in r2.stdout,
        'D7 an uncommitted or edited record: refused', (r.stdout + r2.stdout).strip()[:200])

    # D9: a review split over several criteria names a list of verdicts: passes when every one is green for the task,
    # refused when any one is not (named)
    ids = ['V-20991231-aaaaaaa1', 'V-20991231-aaaaaaa2', 'V-20991231-aaaaaaa3']
    d = make(vid='[%s]' % ', '.join(ids)); cases.append(d)
    led = os.path.join(d, '.context', 'reviews', 'verdicts.jsonl')
    with open(led, 'w') as fh:
        for i in ids:
            fh.write(json.dumps({'id': i, 'verdict': 'green', 'task': 'T-1565'}) + '\n')
    r1 = run(d)
    with open(led, 'w') as fh:
        for i in ids:
            fh.write(json.dumps({'id': i, 'verdict': 'amber' if i == ids[1] else 'green', 'task': 'T-1565'}) + '\n')
    r2 = run(d)
    leg(r1.returncode == 0 and r2.returncode == 1 and ids[1] + ' is amber' in r2.stdout and ids[0] not in r2.stdout,
        'D9 a list of verdicts: passes all green, refused naming the one not green', (r1.stdout + ' | ' + r2.stdout).strip()[:200])

    # D10: the review is the reviewer's, never the operator's (operator, 2026-12-08): `review: operator` is refused
    d = make(vid='operator'); cases.append(d)
    r = run(d)
    leg(r.returncode == 1 and 'never the operator' in r.stdout,
        'D10 review: operator is refused (no operator route)', r.stdout.strip()[:160])
finally:
    for d in cases:
        shutil.rmtree(d, ignore_errors=True)

gen = os.path.join(ROOT, 'tools', 'release-job.py')
jobs = [subprocess.run([sys.executable, gen, ch, '--version', v, '--prev', '0.54.0', '--task', 'T-1565', '--why', 't', '--print'],
                       capture_output=True, text=True) for ch, v in (('be', '0.55.0-be.1'), ('stable', '0.55.0'))]
pre = [j.stdout.split('steps() {')[0] if j.returncode == 0 else '' for j in jobs]
leg(all('_t1565-dogfood-gate.py check --version "$V"' in p and 'check "' in p for p in pre),
    'D8 both release job kinds carry the dogfood check in their preflight', 'be=%s stable=%s'
    % tuple('_t1565-dogfood-gate' in p for p in pre))

print('all legs passed' if not fails else '%d leg(s) FAILED' % fails)
sys.exit(1 if fails else 0)
