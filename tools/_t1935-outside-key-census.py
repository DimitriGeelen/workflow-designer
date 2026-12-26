#!/usr/bin/env python3
"""_t1935-outside-key-census.py — T-1935 (G-096): which core legs read files outside the push gate's cache key?

The pre-push gate (tools/_t1288-prepush-gate.sh) remembers a green core run by the tree of `src tools tests
docs/authoring-kit .agentic-framework` at HEAD, so a push that changes only other files passes without a run. A core
leg that reads one of those other files (task files, release notes, the refusal mapping, ...) is then skipped exactly
when its input changed. This census finds such legs, so the gate can run them on a cache hit.

How a leg is resolved (tests/run-bridge-tests.sh):
  - `leg core "<name>" <fn> ...`: the body of <fn> and every tools/ or tests/ script it names;
  - `leg <tier> "t1013:<file>" ...`: tools/<file> (the T-1013 guard loop);
  - the list form `"core|<script>|<what it guards>"`: that script.
Only the first level is read (a script's own helpers are not followed); that is a stated limit, not a guarantee.

The list it checks against: tools/_t1935-outside-key-legs.txt, one leg per line, tab-separated:
  <leg name>\t<command>            run on a cache hit (fast, seconds)
  <leg name>\texempt: <reason>     not run on a cache hit, with the reason
Lines starting with # are comments.

Usage:
  _t1935-outside-key-census.py            list the outside-key core legs; exit 1 if the unlisted ones exceed the baseline
  _t1935-outside-key-census.py --json     the same as JSON
  _t1935-outside-key-census.py --commands print the commands of the listed legs, one per line (what the gate runs)
Env: T1935_SUITE / T1935_LIST override the suite file and the list file (the test's teeth use them).
Exit: 0 unlisted at or under the baseline (tools/_t1935-outside-key-baseline.txt); 1 above it, or a listed leg the suite
no longer has; 2 the suite or the baseline could not be read.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUITE = os.environ.get("T1935_SUITE") or os.path.join(ROOT, "tests", "run-bridge-tests.sh")
LIST = os.environ.get("T1935_LIST") or os.path.join(ROOT, "tools", "_t1935-outside-key-legs.txt")
# The ratchet (as T-560 and T-1331): the number of outside-key legs NOT in the list. Most of today's are teeth that build
# their own task tree in a temp dir (a static scan cannot tell a fixture path from a live read), so they are counted,
# not failed. The count may fall (lower the baseline in the same commit); it may not rise: a new leg reading outside the
# key must be listed (run on a cache hit) or exempted with its reason.
BASELINE = os.environ.get("T1935_BASELINE") or os.path.join(ROOT, "tools", "_t1935-outside-key-baseline.txt")
# Paths outside the cache key that a leg may read. The key is src, tools, tests, docs/authoring-kit, .agentic-framework.
OUTSIDE = re.compile(r"\.tasks/|docs/releases|docs/contracts|docs/reports|docs/designer|\.context/|\.fabric/|examples/")
SCRIPT = re.compile(r"\b((?:tools|tests)/[\w./-]+\.(?:py|sh|mjs))\b")


def read(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return None


def legs(suite):
    """[(name, [source texts])] for every core leg."""
    bodies = {}
    for m in re.finditer(r"^(\w+)\(\) \{\n(.*?)^\}", suite, re.S | re.M):
        bodies[m.group(1)] = m.group(2)
    out = []
    for m in re.finditer(r'^\s*leg\s+(\S+)\s+"([^"]+)"\s+(\w+)', suite, re.M):
        tier, name, fn = m.group(1), m.group(2), m.group(3)
        if name.startswith("t1013:"):
            out.append((name, [os.path.join("tools", name.split(":", 1)[1])]))
            continue
        if tier != "core":
            continue
        body = bodies.get(fn, "")
        out.append((name, ["<body>" + body] + sorted(set(SCRIPT.findall(body)))))
    for m in re.finditer(r'^\s*"core\|([^|]+)\|', suite, re.M):
        out.append((os.path.splitext(os.path.basename(m.group(1)))[0], [m.group(1)]))
    return out


def hits(sources):
    found = set()
    for s in sources:
        text = s[len("<body>"):] if s.startswith("<body>") else read(os.path.join(ROOT, s))
        if text:
            found.update(m.group(0) for m in OUTSIDE.finditer(text))
    return sorted(found)


def listed():
    text = read(LIST) or ""
    out = {}
    for line in text.splitlines():
        if not line.strip() or line.startswith("#") or "\t" not in line:
            continue
        name, rest = line.split("\t", 1)
        out[name.strip()] = rest.strip()
    return out


def main(argv):
    suite = read(SUITE)
    if suite is None:
        print("NOT CHECKED: cannot read %s" % SUITE)
        return 2
    lst = listed()
    if "--commands" in argv:
        for name, rest in lst.items():
            if not rest.startswith("exempt:"):
                print("%s\t%s" % (name, rest))
        return 0
    found = [(n, hits(src)) for n, src in legs(suite)]
    found = [(n, h) for n, h in found if h]
    missing = [(n, h) for n, h in found if n not in lst]
    names = {n for n, _ in legs(suite)}
    stale = sorted(n for n in lst if n not in names)
    try:
        base = int([l for l in (read(BASELINE) or "").splitlines() if l.strip() and not l.startswith("#")][-1])
    except (IndexError, ValueError):
        print("NOT CHECKED: no baseline in %s" % BASELINE)
        return 2
    if "--json" in argv:
        print(json.dumps({"outside_key_legs": [{"leg": n, "reads": h, "listed": n in lst} for n, h in found],
                          "unlisted": [n for n, _ in missing], "baseline": base, "stale_list_entries": stale},
                         indent=2))
    else:
        for n, h in found:
            print("%-10s %-45s %s" % ("listed" if n in lst else "unlisted", n, " ".join(h)))
        print("RATCHET  baseline %d, unlisted now %d (of %d core legs reading outside the cache key; %d listed)"
              % (base, len(missing), len(found), len(lst)))
    if stale:
        print("FAIL: the list names leg(s) the suite no longer has: %s" % ", ".join(stale))
        return 1
    if len(missing) > base:
        print("FAIL: unlisted outside-key legs ROSE from %d to %d. A core leg that reads outside the cache key is skipped "
              "on a cache hit: add it to tools/_t1935-outside-key-legs.txt with a fast command, or exempt it with its "
              "reason." % (base, len(missing)))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
