#!/usr/bin/env python3
"""T-1929 (agreed with AEF, their T-5914, msg cafe37a2): validate-workflow.py --coverage reports how complete a map is.

  io        performer steps in a system's lane (authority="authority") with any io / all such steps
  branches  outgoing flows of diverging exclusive gateways (2+ outgoing) with a conditionExpression or as the default
  state     steps with an aef:expect on a state field (catalog keyRole "state") / steps whose io touches one

Fixtures are made up (tests/fixtures/t1929/). coverage.bpmn: io 2/3 (T3 has none; the clerk's step is out of scope),
branches 2/3 (F_bare unconditioned; the join G2 is excluded), state 1/2 (T1 expects the status, T2 writes it without an
expectation, T4 touches only the amount).

Legs:
  1  text report: a COVERAGE block after the summary, the three figures;
  2  --json: a coverage object with exactly the three figures;
  3  without a catalog, state is not measurable and says why;
  4  a catalog that marks no field keyRole "state": state is not measurable and says why;
  5  a map with no system lane and no deciding gateway: io and branches not measurable, never 0/0;
  6  without --coverage the output has no coverage key or block, and the flag leaves findings and exit code unchanged;
  7  --coverage on a YAML file is a usage error (exit 2);
  8  --help names the flag;
  9  a file that does not parse still gets a coverage block, every figure not measurable.
Exit 0 = all legs pass.
"""
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.environ.get("T1929_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VALIDATOR = os.path.join(ROOT, "tools", "validate-workflow.py")
FIX = os.path.join(ROOT, "tests", "fixtures")
MAP = os.path.join(FIX, "t1929", "coverage.bpmn")
CAT = os.path.join(FIX, "t1929", "catalog.json")
NO_LANES = os.path.join(FIX, "t1365", "value-rules.bpmn")
YAML = os.path.join(FIX, "valid", "investigate.workflow.yaml")

failures = []


def run(*args):
    p = subprocess.run([sys.executable, VALIDATOR] + list(args), capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr


def check(leg, ok, detail=""):
    print("%s leg %s%s" % ("PASS" if ok else "FAIL", leg, "" if ok else ": " + detail))
    if not ok:
        failures.append(leg)


def cov_json(*args):
    code, out, err = run("--json", "--coverage", *args)
    return code, json.loads(out).get("coverage")


# 1
code, out, _ = run("--coverage", "--field-catalog", CAT, MAP)
lines = out.splitlines()
i = lines.index("COVERAGE") if "COVERAGE" in lines else -1
check(1, i > 0 and lines[i - 1].startswith(("VALID", "WARN", "INVALID"))
      and lines[i + 1:i + 4] == ["  io        2/3 steps in a system's lane with io",
                                 "  branches  2/3 decision branches with a condition or as the default",
                                 "  state     1/2 steps touching a state field with an aef:expect on it"], out)

# 2
code, cov = cov_json("--field-catalog", CAT, MAP)
check(2, cov == {"io": {"measurable": True, "covered": 2, "total": 3},
                 "branches": {"measurable": True, "covered": 2, "total": 3},
                 "state": {"measurable": True, "covered": 1, "total": 2}}, repr(cov))

# 3
code, cov = cov_json(MAP)
check(3, cov["state"] == {"measurable": False, "covered": 0, "total": 0,
                          "reason": "no field catalog (--field-catalog)"}
      and cov["io"]["measurable"] and cov["branches"]["measurable"], repr(cov))

# 4
with tempfile.TemporaryDirectory() as td:
    nostate = os.path.join(td, "catalog.json")
    data = json.load(open(CAT))
    for r in data["attributes"]:
        if r.get("keyRole") == "state":
            del r["keyRole"]
    json.dump(data, open(nostate, "w"))
    code, cov = cov_json("--field-catalog", nostate, MAP)
    code_t, out, _ = run("--coverage", "--field-catalog", nostate, MAP)
check(4, cov["state"]["measurable"] is False and "keyRole" in cov["state"]["reason"]
      and "  state     not measurable (the field catalog marks no field keyRole \"state\")" in out.splitlines(),
      repr(cov) + out)

# 5
code, cov = cov_json(NO_LANES)
check(5, cov["io"]["measurable"] is False and cov["io"]["total"] == 0 and cov["io"]["reason"]
      and cov["branches"]["measurable"] is False and cov["branches"]["reason"], repr(cov))

# 6
c0, plain, _ = run("--field-catalog", CAT, MAP)
c1, withcov, _ = run("--coverage", "--field-catalog", CAT, MAP)
j0 = json.loads(run("--json", "--field-catalog", CAT, MAP)[1])
j1 = json.loads(run("--json", "--coverage", "--field-catalog", CAT, MAP)[1])
check(6, "COVERAGE" not in plain and "coverage" not in j0 and c0 == c1
      and withcov.startswith(plain.rstrip("\n")) and j1["findings"] == j0["findings"]
      and j1["exit_code"] == j0["exit_code"], "c0=%s c1=%s" % (c0, c1))

# 7
code, out, err = run("--coverage", YAML)
check(7, os.path.exists(YAML) and code == 2 and "--coverage" in err and not out, "code=%s err=%s" % (code, err))

# 8
code, out, _ = run("--help")
check(8, code == 0 and "--coverage" in out, out[-300:])

# 9
with tempfile.TemporaryDirectory() as td:
    bad = os.path.join(td, "bad.bpmn")
    open(bad, "w").write("<bpmn:definitions")
    code, cov = cov_json(bad)
check(9, code == 2 and all(cov[k]["measurable"] is False for k in ("io", "branches", "state")), repr(cov))

print("T-1929 coverage: %d leg(s) failed" % len(failures) if failures else "T-1929 coverage: all legs pass")
sys.exit(1 if failures else 0)
