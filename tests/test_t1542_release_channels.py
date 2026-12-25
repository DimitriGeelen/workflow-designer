#!/usr/bin/env python3
"""T-1542 — the release machinery cuts both channels (T-1539 GO): a bleeding-edge cut X.Y.Z-be.N and a stable X.Y.Z.

scripts/release-designer.sh runs in throwaway repos (as tests/test_release_immutability.py: the real script, the real
version-parity guard and tools/designer_tags.py; stand-ins for the kit builder and the calibration gate, the gate's
stand-in leaving a marker when it is consulted, and refusing when told to):

  C1 a be VERSION (0.55.0-be.1) cuts WITHOUT consulting the calibration gate; MANIFEST says channel "be",
     kit_calibrated false, and has every key a stable MANIFEST has (AEF: same layout on both channels)
  C2 a stable VERSION whose calibration gate refuses is refused, and nothing is written to dist/
  C3 a stable VERSION whose gate passes: channel "stable", kit_calibrated true
  C4 supersedes in semver order: 0.55.0 after 0.55.0-be.1/be.2 supersedes 0.55.0-be.2; 0.56.0-be.1 after 0.55.0
     supersedes 0.55.0 (sort -V said 0.55.0-be.2)
  C5 a VERSION that is neither (0.55.0-rc.1) is refused
  C6 tools/_t1425-shared-contracts.py: a be VERSION finds its target stable's notes (RELEASE-NOTES-0.55.0.md)
  C7 tools/release-job.py writes both job kinds (bash -n clean): be has no calibration, GitHub Release or master step;
     stable has the field-evidence check, two calibrations, the gate, a master push WITHOUT force and the GitHub
     Release; a channel/version mismatch and a version not newer than ./VERSION are refused

  C8 (T-1552) the generated do_mirror against stand-in mirrors: the tag naming origin's commit passes, as an annotated
     tag and as the lightweight tag the mirror really writes; a missing tag and a tag on another commit fail, each
     named; both job kinds wait for the tag on GitHub right after the push (C7)
  C9 (T-1927) the same do_mirror with OneDev as the copy (origin on GitHub, T-1924): the tag there passes as "on OneDev";
     a missing one fails naming OneDev and ring20's pull mirror, never "push GitHub"

Exit 0 all pass, 1 a check failed.
"""
import importlib.util
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REAL_SCRIPT = os.path.join(ROOT, 'scripts', 'release-designer.sh')
fails = 0


def leg(ok, name, detail=''):
    global fails
    print(('PASS  ' if ok else 'FAIL  ') + name + (('  ' + detail) if detail else ''))
    if not ok:
        fails += 1


def make_repo(tmp, version, gate_ok=True):
    for d in ('scripts', 'src', 'dist', 'tools'):
        os.makedirs(os.path.join(tmp, d), exist_ok=True)
    shutil.copy2(REAL_SCRIPT, os.path.join(tmp, 'scripts', 'release-designer.sh'))
    for t in ('_t808-version-parity.sh', 'designer_tags.py'):
        shutil.copy2(os.path.join(ROOT, 'tools', t), os.path.join(tmp, 'tools', t))
    with open(os.path.join(tmp, 'tools', 'kit-calibration-gate.py'), 'w') as fh:
        fh.write("# fixture stand-in (test_t1542): leaves a marker when consulted; passes or refuses as set up\n"
                 "import os, sys\n"
                 "open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'GATE-CONSULTED'), 'a').write('x')\n"
                 "sys.exit(%d)\n" % (0 if gate_ok else 1))
    with open(os.path.join(tmp, 'tools', 'build-authoring-kit.py'), 'w') as fh:
        fh.write("# fixture stand-in (test_t1542): --check passes; a build writes a fixed SHA256SUMS\n"
                 "import os, sys\n"
                 "a = sys.argv; out = a[a.index('--out') + 1]\n"
                 "if '--check' in a: sys.exit(0)\n"
                 "os.makedirs(out, exist_ok=True)\n"
                 "open(os.path.join(out, 'SHA256SUMS'), 'w').write('0' * 64 + '  fixture\\n')\n")
    set_version(tmp, version)
    subprocess.run(['git', '-C', tmp, 'init', '-q'], check=True)
    subprocess.run(['git', '-C', tmp, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'base'], check=True)


def set_version(tmp, version, body='<html>designer</html>\n'):
    open(os.path.join(tmp, 'VERSION'), 'w').write(version + '\n')
    open(os.path.join(tmp, 'src', 'aef-workflow-designer.html'), 'w').write("const APP_VERSION = '%s';\n%s" % (version, body + version))


def cut(tmp):
    e = dict(os.environ, RELEASE_SKIP_ANNOUNCE='1', RELEASE_SKIP_RENDER_CHECK='1')
    e.pop('RELEASE_ALLOW_OVERWRITE', None)
    e.pop('RELEASE_DIST', None)
    return subprocess.run(['bash', os.path.join(tmp, 'scripts', 'release-designer.sh')], capture_output=True, text=True, env=e)


def manifest(tmp):
    p = os.path.join(tmp, 'dist', 'MANIFEST.yaml')
    return open(p).read() if os.path.exists(p) else ''


def keys(m):
    return sorted(set(re.findall(r'^([a-z_]+):', m, re.M)))


def field(m, k):
    x = re.search(r'^%s: *"?([^"\n]*)"?' % k, m, re.M)
    return x.group(1) if x else None


work = tempfile.mkdtemp(prefix='t1542-')
try:
    # C1 + C3 + C4: one repo, cuts in order 0.54.0 (stable), 0.55.0-be.1, 0.55.0-be.2, 0.55.0, 0.56.0-be.1
    r1 = os.path.join(work, 'r1')
    make_repo(r1, '0.54.0')
    a = cut(r1)
    stable_keys = keys(manifest(r1))
    m054 = manifest(r1)
    gate_054 = os.path.exists(os.path.join(r1, 'GATE-CONSULTED'))
    os.path.exists(os.path.join(r1, 'GATE-CONSULTED')) and os.remove(os.path.join(r1, 'GATE-CONSULTED'))
    set_version(r1, '0.55.0-be.1')
    b = cut(r1)
    m_be1 = manifest(r1)
    gate_be = os.path.exists(os.path.join(r1, 'GATE-CONSULTED'))
    set_version(r1, '0.55.0-be.2')
    c = cut(r1)
    m_be2 = manifest(r1)
    set_version(r1, '0.55.0')
    d = cut(r1)
    m055 = manifest(r1)
    set_version(r1, '0.56.0-be.1')
    e = cut(r1)
    m056 = manifest(r1)
    ok1 = (a.returncode == 0 and b.returncode == 0 and not gate_be and field(m_be1, 'channel') == 'be'
           and field(m_be1, 'kit_calibrated') == 'false' and keys(m_be1) == stable_keys
           and os.path.exists(os.path.join(r1, 'dist', 'aef-workflow-designer-0.55.0-be.1.html'))
           and os.path.exists(os.path.join(r1, 'dist', 'aef-authoring-kit-0.55.0-be.1', 'SHA256SUMS')))
    leg(ok1, 'C1 a be cut does not consult the calibration gate; MANIFEST channel be, kit_calibrated false, the stable key set',
        'rc=%s gate_consulted=%s channel=%s calibrated=%s keys_equal=%s %s' % (b.returncode, gate_be, field(m_be1, 'channel'),
        field(m_be1, 'kit_calibrated'), keys(m_be1) == stable_keys, (b.stderr or '')[-200:]))
    leg(d.returncode == 0 and gate_054 and field(m054, 'channel') == 'stable' and field(m054, 'kit_calibrated') == 'true'
        and field(m055, 'channel') == 'stable' and field(m055, 'kit_calibrated') == 'true',
        'C3 a stable cut consults the gate; MANIFEST channel stable, kit_calibrated true',
        'gate_054=%s ch054=%s cal054=%s ch055=%s' % (gate_054, field(m054, 'channel'), field(m054, 'kit_calibrated'), field(m055, 'channel')))
    sup = (field(m_be1, 'supersedes'), field(m_be2, 'supersedes'), field(m055, 'supersedes'), field(m056, 'supersedes'))
    leg(c.returncode == 0 and e.returncode == 0 and sup == ('0.54.0', '0.55.0-be.1', '0.55.0-be.2', '0.55.0'),
        'C4 supersedes follows semver order across both channels', 'supersedes=%s' % (sup,))

    # C2: a stable VERSION whose gate refuses
    r2 = os.path.join(work, 'r2')
    make_repo(r2, '0.55.0', gate_ok=False)
    f = cut(r2)
    written = os.listdir(os.path.join(r2, 'dist'))
    leg(f.returncode != 0 and not written, 'C2 a stable cut whose calibration gate refuses is refused, dist/ untouched',
        'rc=%s dist=%s' % (f.returncode, written))

    # C5: a VERSION that is neither
    r3 = os.path.join(work, 'r3')
    make_repo(r3, '0.55.0-rc.1')
    g = cut(r3)
    leg(g.returncode != 0 and 'neither' in g.stderr and not os.listdir(os.path.join(r3, 'dist')),
        'C5 a VERSION that is neither X.Y.Z nor X.Y.Z-be.N is refused', (g.stderr or '').strip()[-160:])
finally:
    shutil.rmtree(work, ignore_errors=True)

# C6: _t1425 finds the target stable's notes for a be VERSION
spec = importlib.util.spec_from_file_location('t1425', os.path.join(ROOT, 'tools', '_t1425-shared-contracts.py'))
t1425 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(t1425)
nd = tempfile.mkdtemp(prefix='t1542-notes-')
try:
    for v in ('0.54.0', '0.55.0'):
        open(os.path.join(nd, 'RELEASE-NOTES-%s.md' % v), 'w').write('# notes %s\n' % v)
    t1425.NOTES_DIR = nd
    got_be = t1425.notes_file('0.55.0-be.2')
    got_st = t1425.notes_file('0.54.0')
finally:
    shutil.rmtree(nd, ignore_errors=True)
leg(bool(got_be) and got_be[0] == (0, 55, 0) and bool(got_st) and got_st[0] == (0, 55, 0),
    "C6 _t1425: a be VERSION's notes are its target stable's (RELEASE-NOTES-0.55.0.md)", 'be=%s stable=%s' % (got_be and got_be[0], got_st and got_st[0]))

# C7: the job generator
gen = os.path.join(ROOT, 'tools', 'release-job.py')


def g(*a):
    return subprocess.run([sys.executable, gen] + list(a), capture_output=True, text=True)


# Fixed versions with an explicit --prev: the generator's checks are measured, not the repo's own VERSION (which a
# be cut moves: with VERSION 0.55.0-be.1, "the next stable" 0.55.0 IS newer, so the first version of this leg went red
# inside release job 194).
PREV = '0.54.0'
nxt_be, nxt_st = '0.55.0-be.1', '0.55.0'
jb = g('be', '--version', nxt_be, '--prev', PREV, '--task', 'T-1542', '--why', 'test', '--print')
js = g('stable', '--version', nxt_st, '--prev', PREV, '--task', 'T-1542', '--why', 'test', '--print')


def syntax(text):
    p = subprocess.run(['bash', '-n'], input=text, capture_output=True, text=True)
    return p.returncode == 0


be_ok = (jb.returncode == 0 and syntax(jb.stdout) and 'do_calibrate' not in jb.stdout and 'gh release' not in jb.stdout
         and 'refs/heads/master' not in jb.stdout and 'do_bump' in jb.stdout and 'do_push' in jb.stdout)
st_ok = (js.returncode == 0 and syntax(js.stdout) and 'FIELD-EVIDENCE-$V.md' in js.stdout
         and js.stdout.count("do_calibrate ") >= 2 and 'kit-calibration-gate.py check' in js.stdout
         and 'refs/heads/master' in js.stdout and '--force' not in js.stdout and '+$TAG' not in js.stdout
         and 'gh release create' in js.stdout)
bad1 = g('be', '--version', nxt_st, '--prev', PREV, '--task', 'T-1542', '--why', 'x', '--print')
bad2 = g('stable', '--version', PREV, '--prev', PREV, '--task', 'T-1542', '--why', 'x', '--print')   # not newer than PREV
bad3 = g('stable', '--version', '0.55.0', '--prev', '0.55.0-be.2', '--task', 'T-1542', '--why', 'x', '--print')   # newer: allowed


# T-1552: both kinds wait for the tag on GitHub right after the push; a stable one before it moves master or publishes
def step_order(text):
    return [m.group(1) for m in re.finditer(r"^\s+step(?:_outward|_operator)? \".*\" '(do_\w+)", text, re.M)]


ob, os_ = step_order(jb.stdout), step_order(js.stdout)
mirror_ok = (ob[-2:] == ['do_push', 'do_mirror']
             and os_[-4:] == ['do_push', 'do_mirror', 'do_master', 'do_gh_release'])
leg(be_ok and st_ok and mirror_ok and bad1.returncode != 0 and bad2.returncode != 0 and bad3.returncode == 0,
    'C7 release-job.py: a be job and a stable job, each as its channel needs, each waiting for its tag on GitHub right after the push; mismatch and not-newer refused; a stable after its be cuts allowed',
    'be=%s stable=%s mirror_step=%s (be %s, stable %s) mismatch_refused=%s notnewer_refused=%s stable_after_be=%s'
    % (be_ok, st_ok, mirror_ok, ob[-2:], os_[-4:], bad1.returncode != 0, bad2.returncode != 0, bad3.returncode == 0))

# C8 (T-1552): the generated do_mirror, run against stand-in mirrors: the tag there on origin's commit passes (annotated,
# and lightweight as OneDev's mirror writes it: comparing tag objects failed every real release); a missing tag and a
# tag on another commit fail, each saying which, and that nothing is pushed to GitHub directly
tmp8 = tempfile.mkdtemp(prefix='t1552-mirror-')
try:
    def sh(cmd, cwd):
        return subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    work = os.path.join(tmp8, 'work')
    os.makedirs(work)
    ident = '-c user.name=t -c user.email=t@example.invalid'
    sh('git init -q . && git %s commit -q --allow-empty -m one && git %s tag -a designer-v%s -m rel' % (ident, ident, nxt_be), work)
    job = os.path.join(tmp8, 'job.sh')
    open(job, 'w').write(jb.stdout)
    mirrors = {}
    for name in ('has', 'light', 'lacks', 'other'):
        mirrors[name] = os.path.join(tmp8, name + '.git')
        sh('git init -q --bare %s' % mirrors[name], tmp8)
    sh('git push -q %s designer-v%s' % (mirrors['has'], nxt_be), work)
    sh('git push -q %s "designer-v%s^{commit}:refs/tags/designer-v%s"' % (mirrors['light'], nxt_be, nxt_be), work)
    other = os.path.join(tmp8, 'otherwork')
    os.makedirs(other)
    sh('git init -q . && git %s commit -q --allow-empty -m two && git %s tag -a designer-v%s -m other && git push -q %s designer-v%s'
       % (ident, ident, nxt_be, mirrors['other'], nxt_be), other)

    def mirror(name):
        p = subprocess.run(['bash', '-c', '. "$1"; do_mirror', 'x', job], cwd=work, capture_output=True, text=True,
                           env=dict(os.environ, T1552_MIRROR=mirrors[name], T1552_MIRROR_TRIES='2', T1552_MIRROR_WAIT='0'))
        return p.returncode, p.stdout + p.stderr
    r_has, r_light, r_lacks, r_other = mirror('has'), mirror('light'), mirror('lacks'), mirror('other')
    light_is_light = sh('git cat-file -t refs/tags/designer-v%s' % nxt_be, mirrors['light']).stdout.strip() == 'commit'
    leg(r_has[0] == 0 and 'is on GitHub at commit' in r_has[1]
        and light_is_light and r_light[0] == 0 and 'is on GitHub at commit' in r_light[1]
        and r_lacks[0] != 0 and 'is not on GitHub after' in r_lacks[1] and 'never push GitHub directly' in r_lacks[1]
        and r_other[0] != 0 and 'another commit under this tag' in r_other[1],
        'C8 do_mirror: the tag on origin\'s commit passes (annotated, and lightweight as the mirror writes it); a missing tag and a tag on another commit fail, each named',
        'has=%s light=%s (lightweight=%s) lacks=%s other=%s' % (r_has[0], r_light[0], light_is_light, (r_lacks[0], r_lacks[1][:90]), (r_other[0], r_other[1][:90])))

    # C9 (T-1927): OneDev as the copy (named by T1552_COPY_NAME, as tools/_t1552-mirror-lag.sh --copy names it)
    def mirror_od(name):
        p = subprocess.run(['bash', '-c', '. "$1"; do_mirror', 'x', job], cwd=work, capture_output=True, text=True,
                           env=dict(os.environ, T1552_MIRROR=mirrors[name], T1552_COPY_NAME='OneDev', T1552_MIRROR_TRIES='2', T1552_MIRROR_WAIT='0'))
        return p.returncode, p.stdout + p.stderr
    o_has, o_lacks = mirror_od('has'), mirror_od('lacks')
    leg(o_has[0] == 0 and 'is on OneDev at commit' in o_has[1]
        and o_lacks[0] != 0 and 'is not on OneDev after' in o_lacks[1] and "ring20's pull mirror" in o_lacks[1] and 'push GitHub' not in o_lacks[1],
        'C9 do_mirror with OneDev as the copy: the tag there passes; a missing one names OneDev and the pull mirror, never "push GitHub"',
        'has=%s lacks=%s' % ((o_has[0], o_has[1][:80]), (o_lacks[0], o_lacks[1][:160])))
finally:
    shutil.rmtree(tmp8, ignore_errors=True)

print('all legs passed' if not fails else '%d leg(s) FAILED' % fails)
sys.exit(1 if fails else 0)
