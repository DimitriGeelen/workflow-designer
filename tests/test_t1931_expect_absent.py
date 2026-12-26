#!/usr/bin/env python3
"""T-1931 (agreed with AEF, their T-5912, msgs 800761d1 and 0f434009): an aef:expect with absent="true" says the field
has no value after the step (its key is missing or null). One that also requires a value contradicts itself:
E-XML-IO-EXPECT-ABSENT-CONFLICT, an ERROR, decided from the map alone (no catalog).

Legs (each a made-up one-step map built here):
  1-7  absent="true" with const, pattern, minimum, maximum, exclusiveMinimum, exclusiveMaximum, present="true": one error
       naming that keyword;
  8    absent="true" with an aef:value child: one error naming aef:value;
  9    absent="true" alone: no finding of this code (the archive step's cleared field);
  10   absent="false" with const: no finding of this code (absent is not claimed);
  11   const="" alone (the empty value) is not treated as absent: no finding of this code;
  12   the committed fixture tests/fixtures/invalid/E-XML-IO-EXPECT-ABSENT-CONFLICT.bpmn exits 2 with the code.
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


def hits(expect):
    return [f for f in vw.run_xml(MAP % expect) if f.rule == CODE]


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

print("T-1931 expect absent: %d leg(s) failed" % len(failures) if failures else "T-1931 expect absent: all legs pass")
sys.exit(1 if failures else 0)
