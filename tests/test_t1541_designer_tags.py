#!/usr/bin/env python3
"""T-1541 — designer tags in semver order, be cuts included (T-1539's two channels), read through one helper.

In a scratch repository with designer-v0.53.0, designer-v0.54.0, designer-v0.55.0-be.1, designer-v0.55.0-be.2 (and,
for one leg, designer-v0.55.0):

  D1 tools/designer_tags.py orders by semver (0.54.0 < 0.55.0-be.1 < 0.55.0-be.2 < 0.55.0-be.10 < 0.55.0), rejects
     non-versions, and answers latest-cut / latest-stable / list --stable for the scratch repo
  D2 tools/_t1187-aef-pin-lag.sh (AEF's pin from a local file) against those tags:
       pin 0.55.0-be.2 -> CURRENT; pin 0.54.0 -> BEHIND 2 (the two be cuts); pin 0.55.0-be.1 -> BEHIND 1;
       pin 0.55.0 -> REFUSED (newer than ours); with designer-v0.55.0 added, pin 0.55.0-be.2 -> BEHIND 1 (0.55.0)
  D3 teeth: the _t1187 before T-1541 (git show 16075b90d) misjudges the first case (a be pin read as 0.55.0, the
     latest by GNU sort -V): it does not say CURRENT
  D4 tools/_t1425-shared-contracts.py takes its tags from the helper, stable only

Exit 0 all pass, 1 a check failed, 2 the scratch setup failed.
"""
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import designer_tags as dt  # noqa: E402

PIN_LAG = os.path.join(ROOT, 'tools', '_t1187-aef-pin-lag.sh')
OLD_PIN_LAG_REV = '16075b90d'   # the last commit before T-1541 changed _t1187
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def git(repo, *a):
    return subprocess.run(['git', '-C', repo] + list(a), capture_output=True, text=True)


# D1 order and parse
order = ['0.54.0', '0.55.0-be.1', '0.55.0-be.2', '0.55.0-be.10', '0.55.0', '0.56.0-be.1', '1.0.0']
shuffled = [order[i] for i in (4, 1, 6, 0, 3, 5, 2)]
sorted_ok = sorted(shuffled, key=dt.key) == order
rejects = all(dt.parse(x) is None for x in ['0.55', '0.55.0-rc.1', '0.55.0-be', 'x0.55.0', '0.55.0-be.1-x', ''])
accepts = dt.parse('designer-v0.55.0-be.2') == (0, 55, 0, 2) and dt.parse('v0.54.0') == (0, 54, 0, None)

work = tempfile.mkdtemp(prefix='t1541-')
try:
    repo = os.path.join(work, 'repo')
    os.makedirs(repo)
    if git(repo, 'init', '-q').returncode != 0:
        print('setup: git init failed')
        sys.exit(2)
    git(repo, 'config', 'user.email', 't1541@example.invalid')
    git(repo, 'config', 'user.name', 't1541')
    open(os.path.join(repo, 'f'), 'w').write('x\n')
    git(repo, 'add', 'f')
    if git(repo, 'commit', '-q', '-m', 'c').returncode != 0:
        print('setup: commit failed')
        sys.exit(2)
    for t in ['designer-v0.53.0', 'designer-v0.54.0', 'designer-v0.55.0-be.1', 'designer-v0.55.0-be.2', 'not-a-designer-tag']:
        git(repo, 'tag', '-a', t, '-m', t)
    cut, stable = dt.latest_cut(repo), dt.latest_stable(repo)
    lst = dt.versions(repo, stable_only=True)
    leg(sorted_ok and rejects and accepts and cut == '0.55.0-be.2' and stable == '0.54.0' and lst == ['0.53.0', '0.54.0'],
        'D1 semver order (a be cut below its release, be.10 after be.2), non-versions rejected; latest-cut, latest-stable, list --stable',
        'sorted=%s rejects=%s accepts=%s cut=%s stable=%s list=%s' % (sorted_ok, rejects, accepts, cut, stable, lst))

    pin = os.path.join(work, 'pin.yaml')

    def run_pin(script, version, env_repo=True):
        open(pin, 'w').write('# AEF designer pin\nversion: "%s"\n' % version)
        env = dict(os.environ, AEF_PIN_URL='file://' + pin)
        if env_repo:
            env['T1187_REPO'] = repo
        r = subprocess.run(['bash', script], capture_output=True, text=True, env=env, timeout=120)
        return r.returncode, (r.stdout + r.stderr).strip()

    # D2 the new _t1187
    c1 = run_pin(PIN_LAG, '0.55.0-be.2')
    c2 = run_pin(PIN_LAG, '0.54.0')
    c3 = run_pin(PIN_LAG, '0.55.0-be.1')
    c4 = run_pin(PIN_LAG, '0.55.0')
    git(repo, 'tag', '-a', 'designer-v0.55.0', '-m', 'stable')
    c5 = run_pin(PIN_LAG, '0.55.0-be.2')
    ok2 = (c1[0] == 0 and c1[1].startswith('CURRENT')
           and c2[0] == 1 and 'released 2 since: 0.55.0-be.1 0.55.0-be.2' in c2[1]
           and c3[0] == 1 and 'released 1 since: 0.55.0-be.2' in c3[1]
           and c4[0] == 2 and 'newer' in c4[1]
           and c5[0] == 1 and 'released 1 since: 0.55.0' in c5[1])
    leg(ok2, 'D2 _t1187 compares AEF\'s pin with our latest cut in semver order (be pins read whole)',
        ' | '.join('%d %s' % c for c in (c1, c2, c3, c4, c5)))

    # D3 teeth: the script before T-1541, run from a copy inside the scratch repo (it takes ROOT from its own place)
    git(repo, 'tag', '-d', 'designer-v0.55.0')
    old = subprocess.run(['git', '-C', ROOT, 'show', '%s:tools/_t1187-aef-pin-lag.sh' % OLD_PIN_LAG_REV], capture_output=True, text=True)
    if old.returncode != 0:
        leg(False, 'D3 teeth', 'cannot read the old script at %s' % OLD_PIN_LAG_REV)
    else:
        os.makedirs(os.path.join(repo, 'tools'), exist_ok=True)
        old_path = os.path.join(repo, 'tools', '_t1187-aef-pin-lag.sh')
        open(old_path, 'w').write(old.stdout)
        o1 = run_pin(old_path, '0.55.0-be.2', env_repo=False)
        leg(not o1[1].startswith('CURRENT'), 'D3 teeth: the _t1187 before T-1541 misjudges AEF pinning our latest be cut',
            '%d %s' % o1)
finally:
    shutil.rmtree(work, ignore_errors=True)

# D4 _t1425 reads through the helper, stable only
src = open(os.path.join(ROOT, 'tools', '_t1425-shared-contracts.py'), encoding='utf-8').read()
leg('import designer_tags' in src and 'stable_only=True' in src and 'tag", "-l", "designer-v*"' not in src,
    'D4 _t1425 takes its tags from tools/designer_tags.py, stable only')

print('all legs passed' if not fails else '%d leg(s) FAILED' % fails)
sys.exit(1 if fails else 0)
