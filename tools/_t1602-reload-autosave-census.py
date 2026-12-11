#!/usr/bin/env python3
"""_t1602-reload-autosave-census.py — T-1602: browser probes that load a ?load link more than once.

WHY. The designer autosaves 700 ms after an edit and, by design (T-234), restores that autosave on a reload of the SAME
?load link. A probe that edits the map and then reloads the link "to start from the file" gets the edited map back
whenever the machine is slow enough for the autosave to land first. Two probes went red under round load that way
(T-1599 _edge-straighten-verify, T-1578 _t573-emits-panel-shape), far from their cause, and both looked like product
regressions. The fix is to cancel and drop the autosave before such a reload
(`clearTimeout(_autosaveTimer); localStorage.removeItem(AUTOSAVE_KEY)`).

WHAT. Every tools/*.mjs that mentions a `load=` link and navigates two or more times (literal `Page.navigate` calls, plus
the calls of a one-line helper that wraps `Page.navigate`) must either clear the autosave (it names AUTOSAVE_KEY or
aefAutosaveDoc) or be listed in REVIEWED with the reason it is safe. An unlisted one FAILS: review it, then fix or list it.
A listed one that no longer matches is reported as STALE (FAIL too), so the list cannot rot.

  python3 tools/_t1602-reload-autosave-census.py            the tree
  python3 tools/_t1602-reload-autosave-census.py --selftest teeth: a planted probe fails, a clearing one passes
Exit 0 ok · 1 a probe needs review or a listing is stale.
"""
import os
import re
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Reviewed 2026-12-11 (T-1602): each loads a link more than once, none edits the map and then reloads the SAME link.
REVIEWED = {
    "_t884-instance-overlay-cdp.mjs": "five loads, each through its own server (A..E BASE): separate origins, separate storage",
    "_t821-fault-surface-cdp.mjs": "loads NAV twice; between them it only reads the fault badge and clicks Copy XML (no map edit)",
    "_t1549-save-reference-cdp.mjs": "a plain designer.html first, then the ?load link once",
    "_t1521-deeplink-version-cdp.mjs": "four different version links (v=1 plain, v=1 encoded, latest, v=2 with page v), no edits",
    "_t1517-export-name-version-cdp.mjs": "reloads the v=3 link but only exports and saves between loads (no map edit)",
    "_t1441-text-bridges-cdp.mjs": "reloads after importing ANOTHER map; T-234 stamps that autosave with no src, so the link gives the file",
    "_t1282-browse-entry-cdp.mjs": "a plain designer.html, then one link per case",
    "_t1177-panels-cdp.mjs": "reloads to clear view preferences (aefViewPrefs); no map edit between loads",
    "_t1168-step-numbers-verify-cdp.mjs": "a different map per load (rendered/<name>), and T-234 restores only the same link",
    "_t1154-pool-label-fit-cdp.mjs": "a different map per load, then a plain designer.html",
    "_t1091-sticky-lanes-cdp.mjs": "reloads to clear label preferences (aefLabelPrefs); no map edit between loads",
    "_t1109-deeplink-project-load-cdp.mjs": "open() with three different links (two project versions, one rendered map)",
}
CLEARS = re.compile(r"AUTOSAVE_KEY|aefAutosaveDoc")
NAV = re.compile(r"Page\.navigate")
HELPER = re.compile(r"(?:const|let)\s+([A-Za-z_]\w*)\s*=\s*async\s*\(?[^)=]*\)?\s*=>\s*\{[^\n]*Page\.navigate")


def navigations(text):
    n = len(NAV.findall(text))
    for h in set(HELPER.findall(text)):
        calls = len(re.findall(r"\b%s\(" % re.escape(h), text))   # call sites (the `name = async (` definition is not one)
        n += max(0, calls - 1)                                    # the helper's own Page.navigate is already counted once
    return n


def scan(tools_dir):
    hits = []
    for f in sorted(os.listdir(tools_dir)):
        if not f.endswith(".mjs"):
            continue
        t = open(os.path.join(tools_dir, f), encoding="utf-8", errors="replace").read()
        if "load=" not in t or CLEARS.search(t):
            continue
        if navigations(t) >= 2:
            hits.append(f)
    return hits


def verdict(hits, reviewed):
    bad = ["NEEDS REVIEW  %s: loads a ?load link %s, without clearing the autosave first; fix it (clear "
           "_autosaveTimer and AUTOSAVE_KEY before a reload of the same link) or list it in REVIEWED with why it is safe"
           % (f, "more than once") for f in hits if f not in reviewed]
    bad += ["STALE         %s: listed in REVIEWED but no longer matches (it clears the autosave now, or was removed); "
            "drop the entry" % f for f in sorted(reviewed) if f not in hits]
    return bad


def selftest():
    fails = 0
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "_plant-cdp.mjs"), "w").write(
            "const reload = async () => { await cmd('Page.navigate', { url: BASE + '?load=x.bpmn' }); };\n"
            "await reload(); edit(); await reload();\n")
        open(os.path.join(d, "_clear-cdp.mjs"), "w").write(
            "const reload = async () => { await ev(cmd, 'localStorage.removeItem(AUTOSAVE_KEY)'); "
            "await cmd('Page.navigate', { url: BASE + '?load=x.bpmn' }); };\nawait reload(); edit(); await reload();\n")
        open(os.path.join(d, "_once-cdp.mjs"), "w").write("await cmd('Page.navigate', { url: BASE + '?load=x.bpmn' });\n")
        hits = scan(d)
        for ok, name in ((hits == ["_plant-cdp.mjs"], "a planted probe that reloads through a helper is found; a clearing "
                          "one and a single load are not"),
                         (any("NEEDS REVIEW  _plant" in b for b in verdict(hits, {})), "an unlisted hit fails"),
                         (verdict(hits, {"_plant-cdp.mjs": "x"}) == [], "a listed hit passes"),
                         (any("STALE" in b for b in verdict([], {"_gone-cdp.mjs": "x"})), "a stale listing fails")):
            print("%s  selftest: %s" % ("PASS" if ok else "FAIL", name))
            fails += 0 if ok else 1
    return 1 if fails else 0


def main():
    if "--selftest" in sys.argv:
        return selftest()
    hits = scan(os.path.join(ROOT, "tools"))
    bad = verdict(hits, REVIEWED)
    for b in bad:
        print(b)
    print("T-1602 reload/autosave census: %d probe(s) load a ?load link twice or more without clearing the autosave, "
          "%d reviewed and listed; %s" % (len(hits), len(REVIEWED), "FAIL" if bad else "OK"))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
