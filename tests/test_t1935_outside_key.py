#!/usr/bin/env python3
"""T-1935 (G-096): on a cache hit the pre-push gate still runs the core legs whose inputs lie outside its cache key.

Legs:
  1  the cache-hit runner with a list of one green command: exit 0, says how many ran;
  2  ... with a red command among green ones: exit 1, names the red leg;
  3  ... with an empty list: exit 0 (nothing to run is not a failure of the push);
  4  census teeth: a planted core leg whose body reads the task tree, unlisted, over a baseline of 0: exit 1, named;
  5  ... the same leg listed: exit 0;
  6  ... a list entry naming a leg the suite does not have: exit 1 (a stale list protects nothing);
  7  the gate calls the runner on its cache-hit path, before it exits green;
  8  the live census passes at its baseline, and the live list's commands all exist as files.
Exit 0 = all legs pass.
"""
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.environ.get("T1935_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUNNER = os.path.join(ROOT, "tools", "_t1935-cache-hit-legs.sh")
CENSUS = os.path.join(ROOT, "tools", "_t1935-outside-key-census.py")
GATE = os.path.join(ROOT, "tools", "_t1288-prepush-gate.sh")
failures = []


def check(leg, ok, detail=""):
    print("%s leg %s%s" % ("PASS" if ok else "FAIL", leg, "" if ok else ": " + detail))
    if not ok:
        failures.append(leg)


def run(cmd, env_extra):
    env = dict(os.environ, **env_extra)
    p = subprocess.run(cmd, capture_output=True, text=True, env=env, cwd=ROOT)
    return p.returncode, p.stdout + p.stderr


with tempfile.TemporaryDirectory() as td:
    def write(name, text):
        path = os.path.join(td, name)
        with open(path, "w") as fh:
            fh.write(text)
        return path

    green = write("green.txt", "leg-a\ttrue\n")
    mixed = write("mixed.txt", "leg-a\ttrue\nleg-bad\techo boom; false\nleg-c\ttrue\n")
    empty = write("empty.txt", "# nothing\n")
    rc, out = run(["bash", RUNNER], {"T1935_LIST": green})
    check(1, rc == 0 and "1 outside-key leg(s) green" in out, "rc=%s %s" % (rc, out[-200:]))
    rc, out = run(["bash", RUNNER], {"T1935_LIST": mixed})
    check(2, rc == 1 and "RED  leg-bad" in out and "boom" in out and "leg-a" not in out.split("RED")[0][-50:],
          "rc=%s %s" % (rc, out[-300:]))
    rc, out = run(["bash", RUNNER], {"T1935_LIST": empty})
    check(3, rc == 0, "rc=%s %s" % (rc, out[-200:]))

    suite = write("suite.sh", "_leg_x() {\n  python3 -c 'open(\".tasks/active/x.md\")'\n}\nleg core \"planted-leg\" _leg_x\n"
                              "_leg_y() {\n  true\n}\nleg core \"quiet-leg\" _leg_y\n")
    base0 = write("base0.txt", "0\n")
    unlisted = write("unlisted.txt", "")
    listed = write("listed.txt", "planted-leg\ttrue\n")
    stale = write("stale.txt", "planted-leg\ttrue\ngone-leg\ttrue\n")
    rc, out = run([sys.executable, CENSUS], {"T1935_SUITE": suite, "T1935_LIST": unlisted, "T1935_BASELINE": base0})
    check(4, rc == 1 and "planted-leg" in out and "quiet-leg" not in out, "rc=%s %s" % (rc, out[-300:]))
    rc, out = run([sys.executable, CENSUS], {"T1935_SUITE": suite, "T1935_LIST": listed, "T1935_BASELINE": base0})
    check(5, rc == 0, "rc=%s %s" % (rc, out[-300:]))
    rc, out = run([sys.executable, CENSUS], {"T1935_SUITE": suite, "T1935_LIST": stale, "T1935_BASELINE": base0})
    check(6, rc == 1 and "gone-leg" in out, "rc=%s %s" % (rc, out[-300:]))

gate = open(GATE).read()
m = re.search(r'if \[ -s "\$GREEN" \] && \[ "\$\(cat "\$GREEN"\)" = "\$key" \]; then(.*?)\n\s*exit 0\n\s*fi', gate, re.S)
check(7, bool(m) and "_t1935-cache-hit-legs.sh" in m.group(1), "the cache-hit block does not call the runner")

rc, out = run([sys.executable, CENSUS], {})
cmds_rc, cmds = run([sys.executable, CENSUS, "--commands"], {})
missing = []
for line in cmds.splitlines():
    if "\t" in line:
        for tok in line.split("\t", 1)[1].split():
            if tok.startswith(("tools/", "tests/")) and not os.path.exists(os.path.join(ROOT, tok)):
                missing.append(tok)
check(8, rc == 0 and cmds_rc == 0 and not missing, "census rc=%s missing=%s %s" % (rc, missing, out[-200:]))

print("T-1935 outside-key legs: %d leg(s) failed" % len(failures) if failures else "T-1935 outside-key legs: all legs pass")
sys.exit(1 if failures else 0)
