#!/usr/bin/env python3
"""T-1552 — tools/_t1552-mirror-lag.sh: does GitHub hold what origin holds (designer tags, bleeding-edge, master)?

Stand-in remotes (bare repositories; T1552_ORIGIN / T1552_MIRROR), no network:

  M1 a mirror with every ref on origin's commit is CURRENT (exit 0), its tags LIGHTWEIGHT where origin's are annotated,
     as OneDev's mirror really writes them (comparing tag objects called every release different)
  M2 a tag origin has and the mirror lacks: BEHIND (exit 1), the tag named (the be.1 case, Greenfield msg 359611a7)
  M3 a branch on another commit: BEHIND (exit 1), the branch named with both commits (master after job 196)
  M4 a side that cannot be read is NOT CHECKED (exit 2), never CURRENT: the mirror, and origin
  M5 an origin that lists none of the refs is NOT CHECKED (exit 2)
  M6 tags that are not designer tags, and other branches, are not compared
  M7 the session-start alerts print the line (tools/session-start-alerts.py calls the script by name)

Exit 0 all pass, 1 a check failed.
"""
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.path.join(ROOT, 'tools', '_t1552-mirror-lag.sh')
ID = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid']
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def git(cwd, *a):
    p = subprocess.run(['git'] + ID + list(a), cwd=cwd, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError('git %s: %s' % (' '.join(a), p.stderr.strip()))
    return p.stdout.strip()


def lag(origin, mirror):
    p = subprocess.run(['bash', TOOL], capture_output=True, text=True, timeout=120,
                       env=dict(os.environ, T1552_ORIGIN=origin, T1552_MIRROR=mirror))
    return p.returncode, (p.stdout + p.stderr).strip()


def main():
    tmp = tempfile.mkdtemp(prefix='t1552-lag-')
    try:
        work = os.path.join(tmp, 'work')
        os.makedirs(work)
        git(work, 'init', '-q', '-b', 'bleeding-edge', '.')
        git(work, 'commit', '-q', '--allow-empty', '-m', 'one')
        git(work, 'tag', '-a', 'designer-v0.1.0', '-m', 'rel 0.1.0')
        git(work, 'commit', '-q', '--allow-empty', '-m', 'two')
        git(work, 'tag', '-a', 'designer-v0.2.0-be.1', '-m', 'rel 0.2.0-be.1')
        git(work, 'tag', 'other-tool-v9')                    # not a designer tag
        git(work, 'branch', 'master', 'designer-v0.1.0^{commit}')
        git(work, 'branch', 'scratch')                       # not a channel branch
        origin = os.path.join(tmp, 'origin.git')
        git(tmp, 'init', '-q', '--bare', origin)
        git(work, 'push', '-q', origin, 'bleeding-edge', 'master', 'scratch', 'designer-v0.1.0', 'designer-v0.2.0-be.1', 'other-tool-v9')

        def mirror(name, *refspecs):
            m = os.path.join(tmp, name + '.git')
            git(tmp, 'init', '-q', '--bare', m)
            git(work, 'push', '-q', m, *refspecs)
            return m
        light = lambda t: '%s^{commit}:refs/tags/%s' % (t, t)   # as the mirror writes a tag: lightweight, on the commit
        full = mirror('full', 'bleeding-edge', 'master', light('designer-v0.1.0'), light('designer-v0.2.0-be.1'))
        notag = mirror('notag', 'bleeding-edge', 'master', light('designer-v0.1.0'))
        oldmaster = mirror('oldmaster', 'bleeding-edge', 'bleeding-edge:refs/heads/master', light('designer-v0.1.0'), light('designer-v0.2.0-be.1'))

        rc, out = lag(origin, full)
        is_light = subprocess.run(['git', 'cat-file', '-t', 'refs/tags/designer-v0.1.0'], cwd=full, capture_output=True, text=True).stdout.strip() == 'commit'
        leg(rc == 0 and out.startswith('MIRROR: CURRENT') and 'all 4 refs' in out and is_light,
            'M1 every ref on origin\'s commit is CURRENT, the mirror\'s tags lightweight where origin\'s are annotated', f'rc={rc} lightweight={is_light} {out[:160]}')

        rc, out = lag(origin, notag)
        leg(rc == 1 and out.startswith('MIRROR: BEHIND') and 'GitHub lacks designer-v0.2.0-be.1' in out and 'designer-v0.1.0' not in out and 'differs' not in out,
            'M2 a tag the mirror lacks: BEHIND, that tag named and no other', f'rc={rc} {out[:200]}')

        rc, out = lag(origin, oldmaster)
        o_m, g_m = git(work, 'rev-parse', 'master')[:9], git(work, 'rev-parse', 'bleeding-edge')[:9]
        leg(rc == 1 and 'differs: master (origin %s / GitHub %s)' % (o_m, g_m) in out and 'lacks' not in out,
            'M3 a branch on another commit: BEHIND, the branch named with both commits', f'rc={rc} {out[:200]}')

        rc_m, out_m = lag(origin, os.path.join(tmp, 'no-such-mirror.git'))
        rc_o, out_o = lag(os.path.join(tmp, 'no-such-origin.git'), full)
        leg(rc_m == 2 and out_m.startswith('NOT CHECKED: could not read GitHub') and rc_o == 2 and out_o.startswith('NOT CHECKED: could not read origin'),
            'M4 a side that cannot be read is NOT CHECKED (exit 2), never CURRENT', f'mirror: rc={rc_m} {out_m[:80]} | origin: rc={rc_o} {out_o[:80]}')

        empty = os.path.join(tmp, 'empty.git')
        git(tmp, 'init', '-q', '--bare', empty)
        rc, out = lag(empty, full)
        leg(rc == 2 and out.startswith('NOT CHECKED: origin') and 'listed no' in out,
            'M5 an origin that lists none of the refs is NOT CHECKED', f'rc={rc} {out[:120]}')

        rc, out = lag(origin, full)   # the mirror has neither other-tool-v9 nor scratch
        leg(rc == 0 and 'other-tool' not in out and 'scratch' not in out,
            'M6 tags that are not designer tags and other branches are not compared', f'rc={rc} {out[:120]}')

        alerts = open(os.path.join(ROOT, 'tools', 'session-start-alerts.py'), encoding='utf-8').read()
        leg('"_t1552-mirror-lag.sh"' in alerts and 'mirror_lag()' in alerts and 'GitHub mirror: ' in alerts,
            'M7 the session-start alerts call the script and print its line')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


main()
print(f'{fails} check(s) FAILED' if fails else 'all checks passed')
sys.exit(1 if fails else 0)
