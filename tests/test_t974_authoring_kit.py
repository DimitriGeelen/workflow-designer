#!/usr/bin/env python3
"""T-974: the vendor authoring kit is complete, self-contained, deterministic and immutable.

WHAT THIS GUARDS. A vendor project deployed designer v0.13.0, which shipped no exemplar, no
validator and no checklist, and its generator produced 26 maps with zero governance carriers.
The kit is what a generating agent reads instead of being told by us. Each leg pins one way
it could quietly stop doing that:

  1. contents + SHA256SUMS verify;
  2. two builds of one tree are byte-identical;
  3. CONFORMANCE.md lists every rule the BPMN form can emit. The expected set is derived HERE
     by regex over the validator's source, independently of the builder's AST walk, so the
     two cannot share a blind spot;
  4. every rule id AUTHORING.md names exists in the validator (a guide naming a rule that does
     not exist teaches a vendor to look for something that never fires);
     4b (T-1376). SKILL.md, the entry point, carries frontmatter `name` and `description`, names only
     rules that exist, and every "section N" it points to is a heading of AUTHORING.md, so the order of
     work cannot point at a rule that moved;
  5. SELF-CONTAINED: copied to a directory outside this repo and run with `python3 -I`, the
     kit's validator passes its exemplar clean and names both missing carriers on a map shaped
     like the vendor's (synthetic; their content is not ours to commit);
  6. a dirty exemplar is REFUSED at build time;
  7. an existing kit that differs is never rewritten, and --check writes nothing;
  8. scripts/release-designer.sh builds the kit beside the artifact and records it in the
     manifest, run against a scratch RELEASE_DIST so dist/ is never touched.

Exit 0 iff every check passes. Run: python3 tests/test_t974_authoring_kit.py
"""
import hashlib
import importlib.util
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
BUILDER = os.path.join(ROOT, 'tools', 'build-authoring-kit.py')
VALIDATOR = os.path.join(ROOT, 'tools', 'validate-workflow.py')
GUIDE = os.path.join(ROOT, 'docs', 'authoring-kit', 'AUTHORING.md')
RELEASE = os.path.join(ROOT, 'scripts', 'release-designer.sh')

# Shaped like the vendor corpus, none of its content: default namespace, plain tasks, lanes
# with no laneMeta, no workflowMeta.
VENDOR_SHAPED = '''<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" id="D" targetNamespace="x">
  <process id="P" isExecutable="false">
    <laneSet id="LS">
      <lane id="l1" name="Sales"><flowNodeRef>s</flowNodeRef><flowNodeRef>t1</flowNodeRef></lane>
      <lane id="l2" name="Warehouse"><flowNodeRef>t2</flowNodeRef><flowNodeRef>e</flowNodeRef></lane>
    </laneSet>
    <startEvent id="s"/><task id="t1" name="Take order"/><task id="t2" name="Ship"/><endEvent id="e"/>
    <sequenceFlow id="f1" sourceRef="s" targetRef="t1"/>
    <sequenceFlow id="f2" sourceRef="t1" targetRef="t2"/>
    <sequenceFlow id="f3" sourceRef="t2" targetRef="e"/>
  </process>
</definitions>
'''

results = []


def check(name, cond, detail=''):
    results.append((name, bool(cond)))
    print('%s %s%s' % ('PASS' if cond else 'FAIL', name, (' — ' + detail) if detail else ''))


def run(args, **kw):
    return subprocess.run(args, capture_output=True, text=True, **kw)


def build(out, version='0.0.0-t974', *extra):
    return run([sys.executable, BUILDER, '--version', version, '--out', out, *extra])


def tree_bytes(d):
    # recursive since T-983 (calibration/ subdirectory)
    return {os.path.relpath(os.path.join(r, n), d): open(os.path.join(r, n), 'rb').read()
            for r, _dirs, names in os.walk(d) for n in names}


def validator_xml_rule_ids():
    src = open(VALIDATOR, encoding='utf-8').read()
    start = src.index('class XmlValidator')
    end = src.index('\ndef ', start)
    return set(re.findall(r'self\.(?:err|warn|info)\(\s*"([EWI]-[A-Z0-9-]+)"', src[start:end]))


def all_rule_ids():
    return set(re.findall(r'"([EWI]-[A-Z0-9-]+)"', open(VALIDATOR, encoding='utf-8').read()))


def exemplar_problems(text):
    """T-1418: where an exemplar breaks the guide it illustrates (citations, semantic ids, v1.1 io)."""
    import xml.etree.ElementTree as ET
    B, A = '{http://www.omg.org/spec/BPMN/20100524/MODEL}', '{http://anchorpoint.framework/aef/extensions}'
    root = ET.fromstring(text.encode('utf-8'))
    proc = root.find(B + 'process')
    problems = []
    if proc is None:
        return ['no bpmn:process']
    nodes = [e for e in proc if e.tag[len(B):] in (
        'startEvent', 'endEvent', 'intermediateThrowEvent', 'intermediateCatchEvent', 'task', 'userTask',
        'serviceTask', 'scriptTask', 'sendTask', 'exclusiveGateway', 'parallelGateway', 'inclusiveGateway')]
    lanes = proc.findall('.//' + B + 'lane')
    for el in lanes + nodes:
        doc = el.find(B + 'documentation')
        first = (doc.text or '').strip().split('\n', 1)[0] if doc is not None else ''
        if not first.startswith('source:'):
            problems.append('%s has no source: line' % el.get('id'))
    for el in nodes + proc.findall(B + 'sequenceFlow'):
        uid = el.find('%sextensionElements/%suid' % (B, A))
        for v in (el.get('id') or '', uid.get('value') if uid is not None else ''):
            if re.fullmatch(r'[A-Za-z]{0,6}_?\d+', v):
                problems.append('counter id/uid %r' % v)
    system = {r.text for ln in lanes for r in ln.findall(B + 'flowNodeRef')
              if (ln.find('%sextensionElements/%slaneMeta' % (B, A)) is not None
                  and ln.find('%sextensionElements/%slaneMeta' % (B, A)).get('authority') == 'authority')}
    for el in nodes:
        if el.tag == B + 'serviceTask' and el.get('id') in system:
            ios = el.findall('.//%sio/*' % A)
            if not ios or not all(x.get('typeRef') and x.get('operation') for x in ios):
                problems.append('%s lacks v1.1 io' % el.get('id'))
    for x in proc.iter():
        if x.tag in (A + 'input', A + 'output') and x.get('type') and not x.get('typeRef'):
            problems.append('v1.0 io %r' % x.get('name'))
    return problems


def guide_class_drift(guide, conf):
    """T-1419: problems where AUTHORING §9's class text disagrees with the generated CONFORMANCE."""
    problems = []
    m = re.search(r'^Class: (.*?)\n\n', conf, re.M | re.S)
    conf_classes = set(re.findall(r'\b([A-Z][A-Z-]+[A-Z]) =', m.group(1))) if m else set()
    sec9 = guide.split('## 9.', 1)[1] if '## 9.' in guide else ''
    guide_classes = set(re.findall(r'^- \*\*([A-Z][A-Z-]+)\*\*:', sec9, re.M))
    if not conf_classes:
        problems.append('no class definitions found in CONFORMANCE')
    elif guide_classes != conf_classes:
        problems.append('§9 names %s, CONFORMANCE %s' % (sorted(guide_classes), sorted(conf_classes)))
    rows = dict(re.findall(r'^\| `([EWI]-[A-Z0-9-]+)` \| [A-Z]+ \| ([A-Z-]+) \|', conf, re.M))
    for rid, cls in re.findall(r'`([EWI]-[A-Z0-9-]+)` is \*\*([A-Z-]+)\*\*', guide):
        if rows.get(rid) != cls:
            problems.append('guide says %s is %s, CONFORMANCE says %s' % (rid, cls, rows.get(rid)))
    return problems


def main():
    tmp = tempfile.mkdtemp(prefix='t974-')
    try:
        k1, k2 = os.path.join(tmp, 'k1'), os.path.join(tmp, 'k2')
        r = build(k1)
        check('builder builds', r.returncode == 0, r.stderr.strip()[-200:])
        if r.returncode != 0:
            return 1
        # Recursive since T-983 added calibration/. The list is exact on purpose: a file that
        # appears in the kit unannounced is as much a defect as one that goes missing.
        names = sorted(os.path.relpath(os.path.join(r_, f), k1).replace(os.sep, '/')
                       for r_, _d, fs in os.walk(k1) for f in fs)
        check('1a. kit holds exactly the expected files',
              names == ['AUTHORING.md', 'CONFORMANCE.md', 'CORRECT.md', 'GENERATE.md',
                        'REVIEW.md', 'RUBRIC.md', 'SHA256SUMS', 'SKILL.md',
                        'calibration/SOURCE.md', 'calibration/clean.bpmn',
                        'calibration/expected.json', 'calibration/planted.bpmn',
                        'designer/SKILL.md',   # T-1520: the workflow-designer skill
                        'designer/_cdp-profile.mjs', 'designer/designer.mjs',   # T-1551: the designer command
                        'exemplar.bpmn', 'loop.sh', 'validate-workflow.py',
                        'verify-findings.py'], str(names))   # T-1290: map-evidence checker ships in the kit
        sums = dict(reversed(l.split('  ', 1)) for l in
                    open(os.path.join(k1, 'SHA256SUMS')).read().split('\n') if l)
        ok = sums and all(hashlib.sha256(open(os.path.join(k1, n), 'rb').read()).hexdigest() == h
                          for n, h in sums.items())
        check('1b. SHA256SUMS covers every other file and verifies',
              ok and set(sums) == set(names) - {'SHA256SUMS'})
        check('1c. the kit validator is the repo validator, byte for byte',
              open(os.path.join(k1, 'validate-workflow.py'), 'rb').read()
              == open(VALIDATOR, 'rb').read())

        build(k2)
        check('2. two builds are byte-identical', tree_bytes(k1) == tree_bytes(k2))

        conf = open(os.path.join(k1, 'CONFORMANCE.md'), encoding='utf-8').read()
        listed = set(re.findall(r'^\| `([EWI]-[A-Z0-9-]+)`', conf, re.M))
        expected = validator_xml_rule_ids()
        check('3a. independent rule derivation found rules (the regex is not vacuous)',
              len(expected) >= 20, 'found %d' % len(expected))
        check('3b. CONFORMANCE.md lists every BPMN-form rule',
              expected <= listed, 'missing %s' % sorted(expected - listed))
        check('3c. no rule is UNCLASSIFIED', '| UNCLASSIFIED |' not in conf)

        named = set(re.findall(r'`([EWI]-[A-Z0-9-]+)`', open(GUIDE, encoding='utf-8').read()))
        check('4. every rule AUTHORING.md names exists in the validator',
              named and named <= all_rule_ids(), 'unknown %s' % sorted(named - all_rule_ids()))

        # T-1419: the guide's hand-written class text must agree with the generated checklist
        # (Antigravity found §9 naming 3 classes and DISCONNECTED as UNIVERSAL against CONFORMANCE's 5 and CONVENTIONAL).
        guide = open(GUIDE, encoding='utf-8').read()
        drift = guide_class_drift(guide, conf)
        check('4b. AUTHORING §9 names the checklist\'s classes, and every "`RULE` is **CLASS**" matches it',
              not drift, '; '.join(drift))
        bad = guide.replace('`W-XML-DISCONNECTED` is **CONVENTIONAL**', '`W-XML-DISCONNECTED` is **UNIVERSAL**')
        check('4c. control: the drift check bites on a guide that gives DISCONNECTED the wrong class',
              bad != guide and guide_class_drift(bad, conf), 'the control produced no drift')
        check('4d. CONFORMANCE lists every distinct message of a rule (both of W-XML-DATA-UNLINKED\'s)',
              re.search(r'^\| `W-XML-DATA-UNLINKED` \|.*a document without a name — or: .*linked to no step', conf, re.M)
              is not None)

        # T-1418: the shipped exemplar follows the guide it illustrates; the old corpus exemplar is the control
        ex = exemplar_problems(open(os.path.join(k1, 'exemplar.bpmn'), encoding='utf-8').read())
        check('4e. the shipped exemplar cites a source on every lane and node, uses no counter ids, gives v1.1 io '
              'to every system step', not ex, '; '.join(ex[:5]))
        old = exemplar_problems(open(os.path.join(ROOT, 'examples', 'aef-processes', 'rendered',
                                                  'task-lifecycle.bpmn'), encoding='utf-8').read())
        check('4f. control: the old corpus exemplar (task-lifecycle) is flagged on all three counts',
              any('source:' in p for p in old) and any('counter' in p for p in old) and any('v1.0' in p for p in old),
              '; '.join(old[:4]))

        skill = open(os.path.join(k1, 'SKILL.md'), encoding='utf-8').read()
        front = re.match(r'---\n(.*?)\n---\n', skill, re.S)
        keys = dict(l.split(':', 1) for l in front.group(1).splitlines() if ':' in l) if front else {}
        guide = open(GUIDE, encoding='utf-8').read()
        heads = set(re.findall(r'^## (\d+b?)\. ', guide, re.M))
        cited = set(re.findall(r'\bsections? (\d+b?)\b', skill))
        s_named = set(re.findall(r'`([EWI]-[A-Z0-9-]+)`', skill))
        check('4b. SKILL.md: frontmatter name and description, sections that exist, rules that exist',
              keys.get('name', '').strip() and keys.get('description', '').strip() and cited and cited <= heads
              and s_named <= all_rule_ids(),
              'keys %s; sections cited %s not in %s; unknown rules %s'
              % (sorted(keys), sorted(cited - heads), sorted(heads), sorted(s_named - all_rule_ids())))

        # T-1520: the designer skill ships verbatim, with the frontmatter a runtime loads it by
        dsk = open(os.path.join(k1, 'designer', 'SKILL.md'), 'rb').read()
        dfront = re.match(r'---\n(.*?)\n---\n', dsk.decode('utf-8'), re.S)
        dkeys = dict(l.split(':', 1) for l in dfront.group(1).splitlines() if ':' in l) if dfront else {}
        check('4g. designer/SKILL.md is skills/workflow-designer/SKILL.md byte for byte, with name and description',
              dsk == open(os.path.join(ROOT, 'skills', 'workflow-designer', 'SKILL.md'), 'rb').read()
              and dkeys.get('name', '').strip() and dkeys.get('description', '').strip(), str(sorted(dkeys)))

        # T-1551: the designer command ships verbatim, both files, and the skill says how to use it
        dtext = dsk.decode('utf-8')
        check('4h. designer/designer.mjs and designer/_cdp-profile.mjs are tools/ byte for byte, the import resolves beside it, and the skill names both commands with their exit codes and needs',
              all(open(os.path.join(k1, 'designer', n), 'rb').read() == open(os.path.join(ROOT, 'tools', n), 'rb').read()
                  for n in ('designer.mjs', '_cdp-profile.mjs'))
              and b"from './_cdp-profile.mjs'" in open(os.path.join(k1, 'designer', 'designer.mjs'), 'rb').read()
              and all(w in dtext for w in ('node designer.mjs roundtrip', 'node designer.mjs export', '_cdp-profile.mjs',
                                           'Exit 0', 'Exit 1', 'Exit 2', 'Node 22', '--sha256', 'never writes its input')),
              str([w for w in ('node designer.mjs roundtrip', 'node designer.mjs export', '_cdp-profile.mjs', 'Exit 0', 'Exit 1',
                               'Exit 2', 'Node 22', '--sha256', 'never writes its input') if w not in dtext]))

        lone = os.path.join(tmp, 'elsewhere', 'kit')
        shutil.copytree(k1, lone)
        with open(os.path.join(lone, 'vendor.bpmn'), 'w') as f:
            f.write(VENDOR_SHAPED)
        r = run([sys.executable, '-I', 'validate-workflow.py', 'exemplar.bpmn'], cwd=lone)
        check('5a. outside the repo, the kit validator passes its exemplar clean',
              r.returncode == 0, (r.stdout + r.stderr).strip()[-200:])
        r = run([sys.executable, '-I', 'validate-workflow.py', 'vendor.bpmn'], cwd=lone)
        check('5b. ... and names both missing carriers on a vendor-shaped map',
              r.returncode == 1 and 'W-XML-NO-WORKFLOWMETA' in r.stdout
              and 'W-XML-LANE-NO-AUTHORITY' in r.stdout,
              'rc=%d %s' % (r.returncode, r.stdout.strip()[-300:]))

        spec = importlib.util.spec_from_file_location('_t974_builder', BUILDER)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        mod.EXEMPLAR = os.path.join(lone, 'vendor.bpmn')
        try:
            mod.build_into(os.path.join(tmp, 'dirty'), 'x')
            refused = False
        except RuntimeError:
            refused = True
        check('6. a dirty exemplar is refused at build time',
              refused and not os.path.exists(os.path.join(tmp, 'dirty')))

        with open(os.path.join(k1, 'AUTHORING.md'), 'a') as f:
            f.write('tampered\n')
        before = tree_bytes(k1)
        r = build(k1)
        check('7a. an existing kit that differs is refused, not rewritten',
              r.returncode == 1 and tree_bytes(k1) == before, r.stderr.strip()[-160:])
        absent = os.path.join(tmp, 'absent')
        r = build(absent, '0.0.0-t974', '--check')
        check('7b. --check on an absent kit writes nothing',
              r.returncode == 0 and not os.path.exists(absent))

        dist = os.path.join(tmp, 'dist')
        env = dict(os.environ, RELEASE_DIST=dist, RELEASE_SKIP_RENDER_CHECK='1',
                   RELEASE_SKIP_ANNOUNCE='1')
        r = run(['bash', RELEASE], env=env, cwd=ROOT)
        version = open(os.path.join(ROOT, 'VERSION')).read().strip()
        kit = os.path.join(dist, 'aef-authoring-kit-%s' % version)
        manifest = open(os.path.join(dist, 'MANIFEST.yaml')).read() \
            if os.path.isfile(os.path.join(dist, 'MANIFEST.yaml')) else ''
        check('8a. the release script builds the kit beside the artifact (scratch dist)',
              r.returncode == 0 and os.path.isfile(os.path.join(kit, 'SHA256SUMS'))
              and os.path.isfile(os.path.join(dist, 'aef-workflow-designer-%s.html' % version)),
              'rc=%d %s' % (r.returncode, (r.stdout + r.stderr).strip()[-300:]))
        check('8b. the manifest records the kit and its SHA256SUMS checksum',
              'kit_sha256: "' in manifest and 'aef-authoring-kit-%s' % version in manifest)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    failed = [n for n, ok in results if not ok]
    print('\nT-974 authoring kit: %d/%d passed' % (len(results) - len(failed), len(results)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
