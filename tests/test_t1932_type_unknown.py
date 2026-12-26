#!/usr/bin/env python3
"""T-1932 (AEF T-5917, msgs 800761d1 and fa60667e): W-XML-IO-TYPE-UNKNOWN, WARN, with --field-catalog only. An io whose
typeRef is not an entity of the catalog, on a system the catalog has rows for. The system is read as W-XML-IO-INCOMPLETE
reads it: sourceSystem / targetSystem, else the step's aef:meta, else the system the typeRef's prefix declares.

Legs (made-up one-step maps built here; catalog: system sys:aef, entity ex:task):
  1  targetSystem sys:aef, typeRef ex:pattern: one warning naming the typeRef and the system;
  2  an input, sourceSystem sys:aef: fires too (the side follows the io kind);
  3  the system from the step's aef:meta targetSystem: fires;
  4  the system from the prefix map (aef:prefix system="sys:aef"): fires;
  5  typeRef ex:task (an entity): silent;
  6  another system (sys:mail, not in the catalog): silent (AEF's ToolCall, Notification);
  7  no system resolvable: silent (W-XML-IO-INCOMPLETE reports that);
  8  no typeRef (a v1 io): silent;
  9  no catalog: silent;
  10 a catalog with no entities: silent;
  11 the committed fixture with its catalog exits 1 with the code once (T1), T2 on the mail system silent.
Exit 0 = all legs pass.
"""
import importlib.util
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.environ.get("T1932_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VALIDATOR = os.path.join(ROOT, "tools", "validate-workflow.py")
FIXTURE = os.path.join(ROOT, "tests", "fixtures", "warn", "W-XML-IO-TYPE-UNKNOWN.bpmn")
FIX_CAT = os.path.join(ROOT, "tests", "fixtures", "catalogs", "W-XML-IO-TYPE-UNKNOWN.json")
CODE = "W-XML-IO-TYPE-UNKNOWN"

spec = importlib.util.spec_from_file_location("vw", VALIDATOR)
vw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vw)

CAT_ROWS = [{"ref": "ex:task-id", "system": "sys:aef", "entity": "ex:task"}]


def catalog(rows):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
        json.dump({"version": 1, "attributes": rows}, fh)
    try:
        return vw.load_field_catalog(fh.name)
    finally:
        os.unlink(fh.name)


CAT = catalog(CAT_ROWS)


def mapxml(io, meta="", prefix_system=""):
    ps = ' system="%s"' % prefix_system if prefix_system else ""
    return ("""<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:aef="http://anchorpoint.framework/aef/extensions">
  <bpmn:process id="P"><bpmn:extensionElements><aef:meta mappingVersion="1.1"><aef:prefixes><aef:prefix name="ex" iri="https://example.org/c#"%s/></aef:prefixes></aef:meta></bpmn:extensionElements>
    <bpmn:startEvent id="s"/>
    <bpmn:task id="T1" name="Step"><bpmn:extensionElements>%s<aef:io>%s</aef:io></bpmn:extensionElements></bpmn:task>
    <bpmn:endEvent id="e"/>
    <bpmn:sequenceFlow id="f1" sourceRef="s" targetRef="T1"/><bpmn:sequenceFlow id="f2" sourceRef="T1" targetRef="e"/>
  </bpmn:process>
</bpmn:definitions>""" % (ps, meta, io))


def hits(xml, cat=CAT):
    return [f for f in vw.run_xml(xml, cat) if f.rule == CODE]


failures = []


def check(leg, ok, detail=""):
    print("%s leg %s%s" % ("PASS" if ok else "FAIL", leg, "" if ok else ": " + detail))
    if not ok:
        failures.append(leg)


OUT = '<aef:output name="o" typeRef="%s"%s operation="create"><aef:field path="x" role="write"/></aef:output>'
h = hits(mapxml(OUT % ("ex:pattern", ' targetSystem="sys:aef"')))
check(1, len(h) == 1 and h[0].severity == vw.WARN and "ex:pattern" in h[0].message and "sys:aef" in h[0].message,
      repr([f.message for f in h]))
h = hits(mapxml('<aef:input name="i" typeRef="ex:pattern" sourceSystem="sys:aef" operation="read"/>'))
check(2, len(h) == 1, repr([f.message for f in h]))
h = hits(mapxml(OUT % ("ex:pattern", ""), meta='<aef:meta targetSystem="sys:aef"/>'))
check(3, len(h) == 1, repr([f.message for f in h]))
h = hits(mapxml(OUT % ("ex:pattern", ""), prefix_system="sys:aef"))
check(4, len(h) == 1, repr([f.message for f in h]))
check(5, hits(mapxml(OUT % ("ex:task", ' targetSystem="sys:aef"'))) == [], "an entity drew it")
check(6, hits(mapxml(OUT % ("ex:notification", ' targetSystem="sys:mail"'))) == [], "another system drew it")
check(7, hits(mapxml(OUT % ("ex:pattern", ""))) == [], "an unresolved system drew it")
check(8, hits(mapxml('<aef:output name="o" type="string"/>')) == [], "a v1 io drew it")
check(9, hits(mapxml(OUT % ("ex:pattern", ' targetSystem="sys:aef"')), None) == [], "no catalog drew it")
check(10, hits(mapxml(OUT % ("ex:pattern", ' targetSystem="sys:aef"')),
               catalog([{"ref": "ex:x", "system": "sys:aef"}])) == [], "a catalog without entities drew it")

p = subprocess.run([sys.executable, VALIDATOR, "--field-catalog", FIX_CAT, FIXTURE], capture_output=True, text=True)
lines = [l for l in p.stdout.splitlines() if "[%s]" % CODE in l]   # finding lines, not the summary (it names the file)
check(11, p.returncode == 1 and len(lines) == 1 and "'T1'" in lines[0], "rc=%s %r" % (p.returncode, lines))

print("T-1932 type unknown: %d leg(s) failed" % len(failures) if failures else "T-1932 type unknown: all legs pass")
sys.exit(1 if failures else 0)
