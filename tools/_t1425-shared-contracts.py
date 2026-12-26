#!/usr/bin/env python3
"""T-1425: the five Designer-AEF shared contracts, and whether a release moved 832's side of each.

AEF T-5183 paired five AEF contract artifacts with five 832 artifacts. A shared contract nobody owns drifts: each side
changes its artifact and nothing says the pair still agrees. This tool says, for a release, which of 832's paired
artifacts moved since the release before it, and `--check` holds the release notes to it: the notes must carry a
"## Shared contracts" table whose last column says yes or no for each row, as this tool measures it.

Which notes, and which two refs (the T-1315 rule, as tests/test_t1289_host_contract_notes.py):
  the newest docs/releases/RELEASE-NOTES-<v>.md with v >= VERSION.
  - tag designer-v<v> exists (the release is cut): compare the release before it with that tag.
  - not yet (drafted notes for the next release): compare designer-v<VERSION> with HEAD.
  Release notes and "the release before" are STABLE releases (designer-vX.Y.Z): bleeding-edge cuts
  (designer-vX.Y.Z-be.N, T-1539) are left out on purpose, so a stable's notes cover everything since the last stable.
  The tags come from tools/designer_tags.py, the one reader of designer tags (T-1541); before, a local int() parse
  dropped be cuts silently.

What counts as moving 832's side:
  - the designer page (rows 1, 4, 5): src/aef-workflow-designer.html, ignoring the APP_VERSION line, which every
    release changes and no contract reads;
  - the kit (row 2): the kit's sources, i.e. docs/authoring-kit (not its calibration records, which are not shipped),
    the validator and the kit builder;
  - the validator (row 3): tools/validate-workflow.py.

The AEF side is pinned by hash prefix as agreed (msg 3fe4f1cf). Where AEF's file is vendored, the tool reports
whether it still matches; that is information for the agent, not a release gate (AEF owns those bytes).

Usage:  _t1425-shared-contracts.py [--version V] [--json]   prints the rows
        _t1425-shared-contracts.py --check                  exit 0 notes agree, 1 they do not, 2 NOT CHECKED
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES_DIR = os.path.join(ROOT, "docs", "releases")
CONTRACTS = ".agentic-framework/docs/research/executable-workflow/contracts"

PAGE = ("src/aef-workflow-designer.html",)
KIT = ("docs/authoring-kit", ":(exclude)docs/authoring-kit/calibration-records",
       "tools/validate-workflow.py", "tools/build-authoring-kit.py")
VALIDATOR = ("tools/validate-workflow.py",)

# (number, contract, AEF artifact as agreed, AEF pin (sha256 prefix or None), vendored path or None, 832 artifact, paths)
PAIRS = (
    (1, "Procedure interchange", "contracts v2 `procedure.schema.json` v1", "ac9aaefc",
     CONTRACTS + "/v1/procedure.schema.json", "designer page (export)", PAGE),
    (2, "Mapping / compatibility", "\"designer produces contracts v2\" (AEF T-5184, drafting)", None,
     None, "authoring kit", KIT),
    (3, "Validation / refusal diagnostics", "contracts v2 `refusal.schema.json` v2", "c4148a34",
     None, "validate-workflow.py", VALIDATOR),
    (4, "Runtime projection", "projection schema (AEF T-5185, to be frozen)", None,
     None, "designer page (overlay renderer)", PAGE),
    (5, "Ratification", "`task-lifecycle-contract.md` (frozen T-3386)", None,
     CONTRACTS + "/v1/task-lifecycle-contract.md", "designer page (save/export proposal-only)", PAGE),
)

IGNORED_LINE = re.compile(r"^[-+]const APP_VERSION = '[^']*';$")

# Row 3 (AEF T-5189/T-5191, msg 6a12c5ff): which validator codes prevent which runtime refusal reason_codes. A finding
# is design-time and never a refusal record, so the checkable relation is this mapping. Pinned by sha256; it must
# cover every code our validator emits and every reason_code of the vendored refusal schema v2, exactly.
MAPPING = "docs/contracts/aef-v2/validator-refusal-mapping.yaml"
# T-1528: 713cb005 -> edc34c1d, the two scope codes added (W-WORKFLOW-SCOPE, W-XML-WORKFLOW-SCOPE).
# T-1530: edc34c1d -> 2307d836, AEF's own file byte-for-byte (their be.72, c8b9f1857; msg a1787488): our two entries
# plus the validator it names moved to 0.52.0 (AEF T-5398/T-5408/T-5419). AEF's copy is the source; 832 pins it.
# T-1532: 2307d836 -> c839ceb9, AEF's be.75 file byte-for-byte (msg e58de111; their T-5441): only the validator it
# names moved, 0.52.0 -> 0.53.0 (the validator itself is byte-identical).
# T-1536: c839ceb9 -> 3e24a33b, AEF's bleeding-edge file byte-for-byte (msg 545858e0; their T-5451): only the validator
# it names moved, 0.53.0 -> 0.54.0 (path and version lines); the codes are the same.
# T-1586: 3e24a33b -> 5bd2ecb0, one code added by 832 (W-XML-IO-UNWRAPPED, design_only, prevents nothing), as T-1528
# did; AEF asked to adopt it in their copy (T-5189).
# T-1587: 5bd2ecb0 -> dfa9c592, two codes added by 832 (W-TERMINAL-KIND, W-XML-TERMINAL-KIND; design_only, prevent
# nothing), AEF's ruling T-5696 item 4; AEF to adopt with T-5699's entry.
# T-1931: dfa9c592 -> 6f26465a, two codes added by 832 (E-XML-IO-EXPECT-ABSENT-CONFLICT and
# E-XML-IO-EXPECT-NULL-CONFLICT, mapped like E-XML-IO-EXPECT-CONTRADICTS, inferred), AEF's T-5912 (msg b7b68dc6
# agreed the mapping); AEF pins this hash in its copy (08dc76a9 was a draft, never pushed).
# T-1932: 6f26465a -> 1a74e147, one code added by 832 (W-XML-IO-TYPE-UNKNOWN, mapped like W-XML-IO-FIELD-ENTITY,
# inferred), AEF's T-5917; AEF to pin this hash instead of 6f26465a (it adopts with the 0.56 re-pin).
MAPPING_SHA256 = "1a74e147a488aac64a7eb77665da128ac5b87265694f5c325982019c16f5e249"
REFUSAL_V2 = CONTRACTS + "/v2/refusal.schema.json"
VALIDATOR_SRC = "tools/validate-workflow.py"
CODE_RE = re.compile(r"""["']([EWI]-[A-Z0-9]+(?:-[A-Z0-9]+)*)["']""")


# Row 2 (AEF T-5184/T-5192/T-5197, aab4e9289): designer 0.43.0 export -> contracts v2 procedure. AEF's test validates
# the example procedure against procedure.schema.json; 832 holds its own side: the pinned bytes, and our validator
# still passing AEF's example map with no findings. A validator change that refuses the shape AEF maps from breaks
# the pairing, and this says so.
ROW2_FILES = {
    "docs/contracts/aef-v2/designer-0.43-mapping.md":
        "34161afd0d6002cd934c8b961dbdaff60eda7440835e33366d5b78e5c2a530f5",
    "docs/contracts/aef-v2/examples-mapping/human-script-human.bpmn":
        "b955510e5ed60a6b2bf82ea766dd764c6bf013c999f68999cd655106661d0623",
    "docs/contracts/aef-v2/examples-mapping/human-script-human.procedure.json":
        "3df41a8626c4bb3b04dfdfc47f0789fe2f794391532556ab7a446e31e08d77d5",
}
ROW2_EXAMPLE = "docs/contracts/aef-v2/examples-mapping/human-script-human.bpmn"


def check_row2():
    """(exit code, lines) for row 2: 0 agree, 1 disagree, 2 NOT CHECKED."""
    bad = []
    try:
        for path, want in ROW2_FILES.items():
            if sha(path) != want:
                bad.append("%s does not hash to the agreed %s…" % (path, want[:12]))
    except OSError as e:
        return 2, ["NOT CHECKED: %s" % e]
    r = subprocess.run([sys.executable, os.path.join(ROOT, VALIDATOR_SRC), os.path.join(ROOT, ROW2_EXAMPLE)],
                       capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip()
    if r.returncode != 0 or "no findings" not in out:
        bad.append("our validator no longer passes AEF's example map clean (rc %d): %s" % (r.returncode, out[-300:]))
    if bad:
        return 1, bad
    return 0, ["ok  row 2: mapping and example pinned; the validator passes the example with no findings"]


def validator_codes(src_text):
    """Every finding code the validator source names (the same reading AEF's own test uses)."""
    return set(CODE_RE.findall(src_text))


def mapping_problems(mapping, codes, reason_codes):
    """What the pinned mapping leaves unmapped or names that no longer exists, both ways round."""
    bad = []
    mapped = set((mapping.get("validator_codes") or {}).keys())
    reasons = set((mapping.get("reason_codes") or {}).keys())
    for c in sorted(codes - mapped):
        bad.append("validator code %s is not in the mapping (a new code: ask AEF to map it, T-5189)" % c)
    for c in sorted(mapped - codes):
        bad.append("the mapping names %s, which the validator no longer emits" % c)
    for r in sorted(set(reason_codes) - reasons):
        bad.append("refusal reason_code %s is not in the mapping" % r)
    for r in sorted(reasons - set(reason_codes)):
        bad.append("the mapping names reason_code %s, which refusal v2 does not have" % r)
    return bad


def check_mapping():
    """(exit code, lines) for row 3: 0 agree, 1 disagree, 2 NOT CHECKED."""
    import yaml
    try:
        if sha(MAPPING) != MAPPING_SHA256:
            return 1, ["the pinned mapping %s does not hash to the agreed %s…" % (MAPPING, MAPPING_SHA256[:12])]
        mapping = yaml.safe_load(open(os.path.join(ROOT, MAPPING)))
        codes = validator_codes(open(os.path.join(ROOT, VALIDATOR_SRC)).read())
        enum = json.load(open(os.path.join(ROOT, REFUSAL_V2)))["properties"]["reason_code"]["enum"]
    except (OSError, ValueError, KeyError) as e:
        return 2, ["NOT CHECKED: %s" % e]
    bad = mapping_problems(mapping, codes, enum)
    if bad:
        return 1, bad
    return 0, ["ok  row 3: %d validator codes and %d reason_codes, all mapped (%s)" % (len(codes), len(enum), MAPPING)]


def git(*args):
    r = subprocess.run(("git",) + args, cwd=ROOT, capture_output=True, text=True)
    if r.returncode not in (0, 1):
        raise RuntimeError("git %s: %s" % (" ".join(args), r.stderr.strip()))
    return r


def semver(v):
    try:
        return tuple(int(x) for x in v.split("."))
    except ValueError:
        return None


def tags():
    """(version tuple, tag) of every STABLE designer release, oldest first (T-1541: via tools/designer_tags.py; be
    cuts are not releases with notes)."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import designer_tags
    return [(semver(v), "designer-v" + v) for v in designer_tags.versions(ROOT, stable_only=True)]


def notes_file(version):
    """The newest RELEASE-NOTES-<v>.md with v >= VERSION (T-1315), as (v, path), or None. A be cut's VERSION
    (X.Y.Z-be.N) counts as its target stable X.Y.Z (T-1542): its notes are the stable's, drafted."""
    base, best = semver(re.sub(r"-be\.\d+$", "", version)), None
    for f in os.listdir(NOTES_DIR) if base and os.path.isdir(NOTES_DIR) else []:
        if f.startswith("RELEASE-NOTES-") and f.endswith(".md"):
            v = semver(f[len("RELEASE-NOTES-"):-len(".md")])
            if v and v >= base and (best is None or v > best[0]):
                best = (v, os.path.join(NOTES_DIR, f))
    return best


def refs_for(notes_v, version):
    """(base, head) for the notes of version notes_v (a tuple)."""
    known = tags()
    mine = [t for v, t in known if v == notes_v]
    if mine:
        before = [t for v, t in known if v < notes_v]
        if not before:
            raise RuntimeError("no release before %s to compare with" % mine[0])
        return before[-1], mine[0]
    # T-1542: notes not cut yet. Their base is the last STABLE before them, so a stable's notes cover every be cut in
    # between (VERSION may be a be cut, X.Y.Z-be.N, whose own tag is not a release with notes).
    before = [t for v, t in known if v < notes_v]
    if before:
        return before[-1], "HEAD"
    return "designer-v" + version, "HEAD"


def moved(paths, base, head):
    """True when the paths differ between the refs, ignoring the APP_VERSION line."""
    diff = git("diff", "-U0", base, head, "--", *paths).stdout
    for line in diff.splitlines():
        if line.startswith(("+++", "---")) or not line.startswith(("+", "-")):
            continue
        if not IGNORED_LINE.match(line):
            return True
    return False


def sha(path):
    with open(os.path.join(ROOT, path), "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def rows(base, head):
    out = []
    for n, name, aef, pin, vendored, mine, paths in PAIRS:
        aef_state = "awaited from AEF"
        if pin and vendored and os.path.exists(os.path.join(ROOT, vendored)):
            aef_state = "vendored, matches pin" if sha(vendored).startswith(pin) else "vendored, DIFFERS from pin"
        elif pin:
            aef_state = "pinned, not vendored here"
        elif vendored and os.path.exists(os.path.join(ROOT, vendored)):
            aef_state = "vendored, no hash agreed"
        out.append({"n": n, "contract": name, "aef": aef, "pin": pin, "aef_state": aef_state,
                    "artifact": mine, "moved": moved(paths, base, head)})
    return out


def table(rs):
    lines = ["| # | Contract | AEF artifact | 832 artifact | Moved in this release |", "|---|---|---|---|---|"]
    for r in rs:
        aef = r["aef"] + (", " + r["pin"] if r["pin"] else "")
        lines.append("| %d | %s | %s | %s | %s |" % (r["n"], r["contract"], aef, r["artifact"],
                                                  "yes" if r["moved"] else "no"))
    return "\n".join(lines)


def claimed(notes_text):
    """{row number: 'yes'|'no'} from the notes' '## Shared contracts' table, or None when it has none."""
    m = re.search(r"^## Shared contracts\b.*?$(.*?)(?=^## |\Z)", notes_text, re.M | re.S)
    if not m:
        return None
    got = {}
    for line in m.group(1).splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 5 and cells[0].isdigit():
            word = cells[-1].split()[0].lower().strip("*") if cells[-1] else ""
            got[int(cells[0])] = word
    return got


def disagreements(rs, got):
    """What the notes say wrongly or not at all."""
    if got is None:
        return ["the notes have no '## Shared contracts' section"]
    bad = []
    for r in rs:
        want = "yes" if r["moved"] else "no"
        have = got.get(r["n"])
        if have is None:
            bad.append("row %d (%s) is missing" % (r["n"], r["contract"]))
        elif have != want:
            bad.append("row %d (%s) says '%s'; the %s %s between the releases" % (
                r["n"], r["contract"], have, r["artifact"], "moved" if r["moved"] else "did not move"))
    return bad


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--version", help="release whose notes to measure (default: the T-1315 notes pick)")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--mapping", action="store_true", help="row 3: check the pinned validator-refusal mapping")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    if a.mapping:
        rc, lines = check_mapping()
        rc2, lines2 = check_row2()
        print("\n".join(lines + lines2))
        return max(rc, rc2)
    try:
        version = open(os.path.join(ROOT, "VERSION")).read().strip()
        if a.version:
            pick = (semver(a.version), os.path.join(NOTES_DIR, "RELEASE-NOTES-%s.md" % a.version))
        else:
            pick = notes_file(version)
        if not pick or not pick[0]:
            print("NOT CHECKED: no release notes at or above VERSION %s" % version)
            return 2
        base, head = refs_for(pick[0], version)
        rs = rows(base, head)
    except (OSError, RuntimeError) as e:
        print("NOT CHECKED: %s" % e)
        return 2
    rel = os.path.relpath(pick[1], ROOT)
    if a.json:
        print(json.dumps({"notes": rel, "base": base, "head": head, "rows": rs}, indent=1))
    elif not a.check:
        print("%s (%s..%s)\n\n%s" % (rel, base, head, table(rs)))
    if not a.check:
        return 0
    try:
        text = open(pick[1]).read()
    except OSError as e:
        print("NOT CHECKED: %s" % e)
        return 2
    bad = disagreements(rs, claimed(text))
    if bad:
        print("FAIL: %s does not say which shared-contract artifacts moved (%s..%s):" % (rel, base, head))
        for b in bad:
            print("  - " + b)
        print("Expected table (paste under '## Shared contracts'):\n\n" + table(rs))
        return 1
    print("ok  %s: shared-contract table agrees (%s..%s)" % (rel, base, head))
    return 0


if __name__ == "__main__":
    sys.exit(main())
