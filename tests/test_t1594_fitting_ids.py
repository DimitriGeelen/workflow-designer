#!/usr/bin/env python3
"""T-1594 (operator's option 1, 2026-12-11): a hand-written node id that already follows the designer's own pattern for
its lane (`<lane abbr>_<n>_<slug>`, or `<lane abbr>_<kind>_<slug>` for an event or gateway) survives a save; any other
id is the designer's to rename, as before. AEF-ontology-agent's map lost every such id on its first save
(agt_end_notagreed -> agt_end_the, T-1589 observation 8).

Saves tests/fixtures/t1594/fitting-ids.bpmn through the REAL designer (tools/designer.mjs roundtrip --out, exactly what
Save writes) and reads the node ids back:
  1. agt_start_begin, agt_1_choose and agt_end_notagreed fit and are kept (their names would give other slugs:
     "a term…" -> term, "Pick the terms" -> pick, "the term is not agreed" -> the);
  2. my_review does not fit and is renamed from its name: agt_2_review;
  3. agt_1_answer sits in the hum lane, so its abbr does not fit: renamed hum_1_reply.
T1594_SRC tests another designer file (the BITE: the designer before T-1594 renames all five).
Exit 0 = all legs pass; 1 = a leg failed; 2 = setup broken (no browser, the tool failed).
"""
import os
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get("T1594_SRC") or os.path.join(ROOT, "src", "aef-workflow-designer.html")
FIX = os.path.join(ROOT, "tests", "fixtures", "t1594", "fitting-ids.bpmn")
TOOL = os.path.join(ROOT, "tools", "designer.mjs")
B = "{http://www.omg.org/spec/BPMN/20100524/MODEL}"


def main():
    with tempfile.TemporaryDirectory(prefix="t1594-") as d:
        out = os.path.join(d, "saved.bpmn")
        p = subprocess.run(["node", TOOL, "roundtrip", FIX, "--designer", SRC, "--out", out],
                           capture_output=True, text=True, timeout=240)
        if p.returncode == 2 or not os.path.isfile(out):
            print("setup broken: designer.mjs roundtrip rc=%d\n%s" % (p.returncode, (p.stderr or p.stdout)[-600:]))
            return 2
        proc = ET.parse(out).getroot().find(B + "process")
        ids = {c.get("id") for c in proc if c.tag.split("}")[1] in ("startEvent", "endEvent", "serviceTask", "userTask")}
    fails = []

    def leg(ok, name, detail=""):
        print("%s  %s%s" % ("PASS" if ok else "FAIL", name, (" — " + detail) if detail else ""))
        if not ok:
            fails.append(name)

    kept = {"agt_start_begin", "agt_1_choose", "agt_end_notagreed"}
    leg(kept <= ids, "1 ids that fit their lane's pattern are kept", "saved ids: %s" % sorted(ids))
    leg("agt_2_review" in ids and "my_review" not in ids, "2 an id that does not fit is renamed from its name (agt_2_review)")
    leg("hum_1_reply" in ids and "agt_1_answer" not in ids, "3 an id with another lane's abbr is renamed (hum_1_reply)")
    print("\n%d failed leg(s)" % len(fails) if fails else "\nall legs passed")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
