#!/usr/bin/env python3
"""T-1931 (agreed with AEF, their T-5912, msgs 800761d1, 1366744a, b7b68dc6): three states of a field after a step,
kept apart as mapping v1.1 does (a null member counts as present):
  const=""       the empty value;
  null="true"    the key is present and its value is null (AEF's update-task.sh writes `horizon: null` on archive);
  absent="true"  the key is missing.
An aef:expect that claims two of them, or "no value" and a value, contradicts itself, an ERROR decided from the map
alone (no catalog): E-XML-IO-EXPECT-ABSENT-CONFLICT for absent, E-XML-IO-EXPECT-NULL-CONFLICT for null.

Legs (each a made-up one-step map built here):
  1-7  absent="true" with const, pattern, minimum, maximum, exclusiveMinimum, exclusiveMaximum, present="true": one error
       naming that keyword;
  8    absent="true" with an aef:value child: one error naming aef:value;
  9    absent="true" alone: no finding of this code (the archive step's cleared field);
  10   absent="false" with const: no finding of this code (absent is not claimed);
  11   const="" alone (the empty value) is not treated as absent: no finding of this code;
  12   the committed fixture tests/fixtures/invalid/E-XML-IO-EXPECT-ABSENT-CONFLICT.bpmn exits 2 with the code;
  13-17 null="true" with const, pattern, minimum, aef:value, absent="true": one NULL-CONFLICT naming it (absent="true"
       with null="true" draws the NULL code only, never also the ABSENT one);
  18   null="true", absent="true" and const together: both codes, once each;
  19   null="true" alone: nothing of either code (the archive step's cleared field);
  20   null="true" with present="true": nothing (a null member counts as present);
  21   the committed fixture tests/fixtures/invalid/E-XML-IO-EXPECT-NULL-CONFLICT.bpmn exits 2 with the code;
  22   split over two aef:expect on one field (v1.1 joins them with AND): null="true" + const="x" draws NULL-CONFLICT;
  23   split: absent="true" + present="true" draws ABSENT-CONFLICT;
  24   two fields, one null and one with a const: nothing (the merge is per field).
Exit 0 = all legs pass.
"""
import importlib.util
import os
import subprocess
import sys

ROOT = os.environ.get("T1931_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VALIDATOR = os.path.join(ROOT, "tools", "validate-workflow.py")
FIXTURE = os.path.join(ROOT, "tests", "fixtures", "invalid", "E-XML-IO-EXPECT-ABSENT-CONFLICT.bpmn")
CODE = "E-XML-IO-EXPECT-ABSENT-CONFLICT"
NULL = "E-XML-IO-EXPECT-NULL-CONFLICT"
NULL_FIXTURE = os.path.join(ROOT, "tests", "fixtures", "invalid", "E-XML-IO-EXPECT-NULL-CONFLICT.bpmn")

spec = importlib.util.spec_from_file_location("vw", VALIDATOR)
vw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vw)

MAP = """<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="http://anchorpoint.framework/aef/extensions">
  <bpmn:process id="P"><bpmn:extensionElements><aef:meta mappingVersion="1.1"><aef:prefixes><aef:prefix name="ex" iri="https://example.org/c#"/></aef:prefixes></aef:meta></bpmn:extensionElements>
    <bpmn:startEvent id="s"/>
    <bpmn:task id="T1" name="Archive"><bpmn:extensionElements><aef:io><aef:output name="task" typeRef="ex:task" operation="update"><aef:field fieldRef="ex:id" role="match"/><aef:field fieldRef="ex:horizon" role="write"/>%s</aef:output></aef:io></bpmn:extensionElements></bpmn:task>
    <bpmn:endEvent id="e"/>
    <bpmn:sequenceFlow id="f1" sourceRef="s" targetRef="T1"/><bpmn:sequenceFlow id="f2" sourceRef="T1" targetRef="e"/>
  </bpmn:process>
</bpmn:definitions>"""

failures = []


def hits(expect, code=CODE):
    return [f for f in vw.run_xml(MAP % expect) if f.rule == code]


def both(expect):
    return [f for f in vw.run_xml(MAP % expect) if f.rule in (CODE, NULL)]


def check(leg, ok, detail=""):
    print("%s leg %s%s" % ("PASS" if ok else "FAIL", leg, "" if ok else ": " + detail))
    if not ok:
        failures.append(leg)


cases = [("const", 'const="later"'), ("pattern", 'pattern="^l"'), ("minimum", 'minimum="1"'),
         ("maximum", 'maximum="9"'), ("exclusiveMinimum", 'exclusiveMinimum="0"'),
         ("exclusiveMaximum", 'exclusiveMaximum="9"'), ('present="true"', 'present="true"')]
for i, (name, attr) in enumerate(cases, 1):
    h = hits('<aef:expect fieldRef="ex:horizon" absent="true" %s/>' % attr)
    check(i, len(h) == 1 and h[0].severity == vw.ERROR and name in h[0].message, repr([f.message for f in h]))

h = hits('<aef:expect fieldRef="ex:horizon" absent="true"><aef:value>later</aef:value></aef:expect>')
check(8, len(h) == 1 and "aef:value" in h[0].message, repr([f.message for f in h]))
check(9, hits('<aef:expect fieldRef="ex:horizon" absent="true"/>') == [], "clean absent drew the code")
check(10, hits('<aef:expect fieldRef="ex:horizon" absent="false" const="later"/>') == [], "absent=false drew it")
check(11, hits('<aef:expect fieldRef="ex:horizon" const=""/>') == [], 'const="" drew it')

p = subprocess.run([sys.executable, VALIDATOR, FIXTURE], capture_output=True, text=True)
check(12, p.returncode == 2 and CODE in p.stdout, "rc=%s" % p.returncode)

null_cases = [("const", 'const="later"'), ("pattern", 'pattern="^l"'), ("minimum", 'minimum="1"')]
for i, (name, attr) in enumerate(null_cases, 13):
    h = hits('<aef:expect fieldRef="ex:horizon" null="true" %s/>' % attr, NULL)
    check(i, len(h) == 1 and h[0].severity == vw.ERROR and name in h[0].message, repr([f.message for f in h]))
h = hits('<aef:expect fieldRef="ex:horizon" null="true"><aef:value>later</aef:value></aef:expect>', NULL)
check(16, len(h) == 1 and "aef:value" in h[0].message, repr([f.message for f in h]))
h = both('<aef:expect fieldRef="ex:horizon" null="true" absent="true"/>')
check(17, [f.rule for f in h] == [NULL] and 'absent="true"' in h[0].message, repr([(f.rule, f.message) for f in h]))
h = both('<aef:expect fieldRef="ex:horizon" null="true" absent="true" const="x"/>')
check(18, sorted(f.rule for f in h) == sorted([CODE, NULL]), repr([f.rule for f in h]))
check(19, both('<aef:expect fieldRef="ex:horizon" null="true"/>') == [], "clean null drew a code")
check(20, both('<aef:expect fieldRef="ex:horizon" null="true" present="true"/>') == [], "null+present drew a code")
p = subprocess.run([sys.executable, VALIDATOR, NULL_FIXTURE], capture_output=True, text=True)
check(21, p.returncode == 2 and NULL in p.stdout, "rc=%s" % p.returncode)

h = both('<aef:expect fieldRef="ex:horizon" null="true"/><aef:expect fieldRef="ex:horizon" const="x"/>')
check(22, [f.rule for f in h] == [NULL], repr([f.rule for f in h]))
h = both('<aef:expect fieldRef="ex:horizon" absent="true"/><aef:expect fieldRef="ex:horizon" present="true"/>')
check(23, [f.rule for f in h] == [CODE], repr([f.rule for f in h]))
check(24, both('<aef:expect fieldRef="ex:horizon" null="true"/><aef:expect fieldRef="ex:id" const="x"/>') == [],
      "per-field merge leaked across fields")

print("T-1931 expect absent: %d leg(s) failed" % len(failures) if failures else "T-1931 expect absent: all legs pass")
sys.exit(1 if failures else 0)
