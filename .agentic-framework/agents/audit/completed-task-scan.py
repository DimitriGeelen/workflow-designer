#!/usr/bin/env python3
"""Single-pass scan of completed task files for audit checks.

Replaces three separate bash loops (3, 4, 7) that each iterate 740+ files.
Reads each file once, extracts all needed data, outputs JSON results.

Usage: python3 completed-task-scan.py <tasks_dir> <episodic_dir> <reports_dir>

Output (JSON):
  {
    "missing_episodic": ["T-123", ...],
    "missing_research": ["T-456", ...],
    "unchecked_ac": [{"id": "T-789", "line": "- [ ] criterion", "class": "drift"}],
    "status_desync": [{"id": "T-1846", "status": "started-work"}],
    "horizon_drift": [{"id": "T-1234", "horizon": "now"}],
    "stats": {"total": N, "inception_count": M}
  }

T-955: Merge loops 3/4/7 into single-pass Python scan.
T-1870: Add status_desync — completed/ tasks whose frontmatter status != work-completed
        (L-390: git-mv bypasses fw task update --status work-completed → desync).
T-2162 (arc-009 Slice 3): Add horizon_drift — completed/ tasks whose stored
        horizon is non-null/non-empty/non-~ (i.e. carries stale "now"/"next"/"later"
        from before T-2160 derived-past + T-2161 migration). Empty/absent horizon
        is legitimate (pre-frontmatter-template-era) and NOT flagged.
T-2202 (PL-212 closure): CTL-012 3-class taxonomy refinement.
        - Skip prose-DEFERRED prefix lines ("- [ ] **DEFERRED**", "- [ ] **Deferred to")
          — these are scope-cut markers, not real outstanding ACs. False-positives
          observed on T-1213 and T-1299.
        - Tag unchecked ACs with class: "missing-decide" when the preceding line is
          `<!-- @auto-tick-on-decide -->` AND the task's `## Decision` section is
          empty. This is the T-1993 pattern: direct frontmatter-flip to work-completed
          bypassed `fw inception decide`, so the auto-tick path never ran. Distinct
          from the genuine AC-drift class so the auditor can render a different hint.
        - Class field on every entry: "drift" (default, real CTL-012) or "missing-decide"
          (new CTL-012-MISSING-DECIDE sub-class).
T-3569: missing_research no longer fires for an inception whose own research-bearing
        sections carry the research (lib/research_preserved.py, shared with
        active-task-scan.py); those land in research_in_task_record instead.
T-2385: missing-decide grandfather cutoff (MISSING_DECIDE_CUTOFF). Tasks whose
        date_finished predates the classifier's own ship date (2026-06-13) are
        skipped entirely rather than emitted as missing-decide — they are
        confirmed historical L-390 git-mv-bypass instances (git archaeology:
        T-1902/T-2000/T-1915/T-1905), not a live/open flip path. New instances
        (date_finished on/after cutoff) are unaffected and still flagged.
"""

import json
import os
import re
import sys
from pathlib import Path

# T-3569: "the task record itself preserves the research" has ONE definition,
# lib/research_preserved.py, shared with active-task-scan.py. parents[2] is the
# framework root in both layouts (framework repo and vendored consumer).
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "lib"))
try:
    from research_preserved import research_preserved as _research_preserved  # noqa: E402
    RESEARCH_PREDICATE_NOTE = ""
except ImportError:
    # Degrade to location-only, never to universal coverage — and say so.
    _research_preserved = None
    RESEARCH_PREDICATE_NOTE = ("lib/research_preserved.py unavailable - C-001 judged "
                               "by docs/reports location only")

# T-2385: grandfather cutoff for the missing-decide sub-class. Tasks whose
# date_finished predates the day the CTL-012-MISSING-DECIDE classifier
# itself shipped (T-2202/PL-212 closure, commit 2c1576193, 2026-06-13) are
# historical L-390 git-mv-bypass drift the detector could never have caught
# live — flagging them forever adds no actionable signal (RCA: T-2385).
# Tasks completed on/after this date are NOT exempt and are still flagged.
MISSING_DECIDE_CUTOFF = "2026-06-13"


def comment_stripper():
    """Return a stateful line filter that removes `<!-- ... -->` regions (T-674/T-678).

    ONE definition of "what is a comment", shared by every scan in this file. Two
    scans that each carried their own is exactly how T-678 happened: the AC loop
    handled multi-line blocks and the Decision pre-scan skipped only lines that
    START with `<!--` or END with `-->`, so the interior of a block read as content
    and an empty Decision section looked filled.

    State is per-instance because each scan walks the file independently — call it
    once per pass, never share one across two loops.

    Whitespace left behind by a removed comment is SEPARATOR, not authored
    indentation, so the residue is lstripped — but only when something was actually
    removed. `- [ ]` is anchored at ^, so without this a line like
    `<!-- note --> - [ ] live AC` strips to ` - [ ] live AC` and stops matching: the
    comment fix would have introduced a false NEGATIVE, worse than the false positive
    it set out to remove. Lines containing no comment are returned untouched, so real
    indentation still means what it meant before.
    """
    state = {"open": False}

    def strip(raw):
        out, touched = raw, False
        if state["open"]:
            if "-->" not in out:
                return ""
            out = out.split("-->", 1)[1]
            state["open"], touched = False, True
        while "<!--" in out:
            before, _, rest = out.partition("<!--")
            touched = True
            if "-->" in rest:
                out = before + rest.split("-->", 1)[1]
            else:
                state["open"] = True
                out = before
                break
        return out.lstrip() if touched else out

    return strip


def scan_completed_tasks(tasks_dir, episodic_dir, reports_dir):
    completed_dir = os.path.join(tasks_dir, "completed")
    if not os.path.isdir(completed_dir):
        return {"missing_episodic": [], "missing_research": [], "research_in_task_record": [], "research_predicate_note": RESEARCH_PREDICATE_NOTE, "unchecked_ac": [], "status_desync": [], "horizon_drift": [], "stats": {"total": 0, "inception_count": 0}}

    missing_episodic = []
    missing_research = []
    research_in_task_record = []  # T-3569: covered by the task file itself
    unchecked_ac = []
    status_desync = []
    horizon_drift = []
    total = 0
    inception_count = 0

    # Pre-build report file list for research artifact check
    report_basenames = set()
    if os.path.isdir(reports_dir):
        for f in os.listdir(reports_dir):
            if f.endswith(".md"):
                report_basenames.add(f.lower())

    for fname in os.listdir(completed_dir):
        if not fname.endswith(".md"):
            continue
        fpath = os.path.join(completed_dir, fname)
        if not os.path.isfile(fpath):
            continue

        total += 1

        try:
            with open(fpath, "r", encoding="utf-8", errors="replace") as f:
                content = f.read()
        except (OSError, IOError):
            continue

        # Extract frontmatter fields (simple grep-equivalent)
        task_id = ""
        workflow_type = ""
        status = ""
        horizon = ""
        horizon_seen = False
        date_finished = ""
        for line in content.split("\n"):
            if line.startswith("id:"):
                task_id = line.split(":", 1)[1].strip().strip('"')
            elif line.startswith("workflow_type:"):
                workflow_type = line.split(":", 1)[1].strip().strip('"')
            elif line.startswith("status:"):
                status = line.split(":", 1)[1].strip().strip('"')
            elif line.startswith("horizon:"):
                horizon_seen = True
                # Strip inline comment if present
                raw = line.split(":", 1)[1]
                if "#" in raw:
                    raw = raw.split("#", 1)[0]
                horizon = raw.strip().strip('"').strip("'")
            elif line.startswith("date_finished:"):
                raw = line.split(":", 1)[1]
                if "#" in raw:
                    raw = raw.split("#", 1)[0]
                date_finished = raw.strip().strip('"').strip("'")
            elif line.startswith("---") and task_id:
                break  # past frontmatter

        if not task_id:
            continue

        # T-1870 (L-390): completed/ task with status != work-completed indicates
        # git-mv bypass of `fw task update --status work-completed` state machine.
        if status and status != "work-completed":
            status_desync.append({"id": task_id, "status": status})

        # T-2162 (arc-009 Slice 3): completed/ task with non-null stored horizon.
        # Empty/absent/null/~ are all legitimate after T-2161 migration. Anything
        # else is drift — render derives `past` from _location regardless, but a
        # stored "now"/"next"/"later" on a completed file is a YAML lie.
        if horizon_seen and horizon and horizon.lower() not in ("null", "~"):
            horizon_drift.append({"id": task_id, "horizon": horizon})

        # Loop 3: Episodic coverage check
        episodic_file = os.path.join(episodic_dir, f"{task_id}.yaml")
        if not os.path.isfile(episodic_file):
            missing_episodic.append(task_id)

        # Loop 4: Research artifact check (inception tasks only)
        # T-1440: skip pickup-auto-created tasks — they're misclassified as
        # inception by the pickup importer but are bug reports / feature
        # proposals (no research artifact expected; the fix landed via commits).
        is_pickup_import = "Auto-created from pickup envelope" in content
        if workflow_type == "inception" and not is_pickup_import:
            inception_count += 1
            has_artifact = False

            # Check if any report file contains the task ID in its name
            for rb in report_basenames:
                if task_id.lower() in rb:
                    has_artifact = True
                    break

            # Check if task body mentions docs/reports/
            if not has_artifact and "docs/reports/" in content:
                has_artifact = True

            # Check episodic for artifact references
            if not has_artifact and os.path.isfile(episodic_file):
                try:
                    with open(episodic_file, "r", encoding="utf-8", errors="replace") as ef:
                        if "docs/reports/" in ef.read():
                            has_artifact = True
                except (OSError, IOError):
                    pass

            # T-3569: research written into the task's own research-bearing
            # sections is preserved research too (832 offer @14).
            if not has_artifact and _research_preserved is not None and _research_preserved(content):
                has_artifact = True
                research_in_task_record.append(task_id)

            if not has_artifact:
                missing_research.append(task_id)

        # Loop 7: AC gate check (unchecked non-Human ACs)
        # T-2202: CTL-012 3-class taxonomy refinement.
        #   - Skip prose-DEFERRED prefix (scope-cut markers, not real ACs).
        #   - Detect missing-decide class (auto-tick marker + empty Decision section).
        in_ac = False
        in_human = False
        prev_was_auto_tick = False
        # Pre-compute Decision-section emptiness for the missing-decide classifier.
        # An empty Decision section is just the heading + optional whitespace/comments
        # before the next `## ` heading or end-of-file. Render-time decision: the
        # auto-tick path writes a structured Decision block; its absence means the
        # decide ceremony never ran.
        decision_empty = True
        in_decision = False
        # T-678: use the SHARED stripper. This loop used to carry its own idea of a
        # comment — skip lines that START with `<!--` or END with `-->` — which misses
        # the INTERIOR lines of a multi-line block. A `## Decision` section holding
        # nothing but a comment therefore read as FILLED, and the task was classified
        # `drift` instead of `missing-decide`: the operator got "AC gate may have been
        # bypassed" when the actionable message was "run fw inception decide".
        # Two scans in one function disagreeing about what a comment is was the bug;
        # a second copy that agrees today would only postpone it.
        strip_decision = comment_stripper()
        for line in content.split("\n"):
            line = strip_decision(line)
            if line.startswith("## Decision") and not line.startswith("## Decisions"):
                in_decision = True
                continue
            if in_decision and line.startswith("## "):
                break
            if in_decision:
                if not line.strip():
                    continue
                # Any non-blank, non-comment content means the section has been filled.
                decision_empty = False
                break
        # T-674: strip HTML comment regions BEFORE any of the checks below.
        #
        # CTL-012 used to match `- [ ]` on the raw line, so an AC that had been
        # COMMENTED OUT still counted as outstanding. That made the warn fire on
        # exactly the honest practice: T-508 kept its superseded ACs inside a
        # `<!-- ... -->` block under the rationale "a rewritten AC set that hides its
        # own supersession is the laundering this project keeps catching", and was
        # reported as having unchecked ACs for it. Deleting the block would have
        # silenced the warn. THE DETECTOR REWARDED THE LAUNDERING IT EXISTS TO CATCH.
        #
        # Stripping happens before the section checks, not just before the `- [ ]`
        # match, so a commented-out `### Human` or `## Heading` cannot steer section
        # state either — the previous code would have honoured one.
        strip_comments = comment_stripper()

        # T-1898: the one comment that MEANS something here is AEF's directive marker
        # `<!-- @auto-tick-on-decide -->` (T-1993/T-2385). Stripping first blanked it, so the
        # missing-decide classifier and its grandfather cut-off never fired on our copy
        # (AEF's audit_ctl012_missing_decide_grandfather.bats 1-3). It is read from the RAW
        # line, and only when the whole line is that marker, so a commented-out AC still
        # counts for nothing (T-674).
        auto_tick_re = re.compile(r"<!--\s*@auto-tick-on-decide\s*-->")

        for line in content.split("\n"):
            raw_is_auto_tick = bool(auto_tick_re.fullmatch(line.strip()))
            line = strip_comments(line)
            if line.startswith("## Acceptance Criteria"):
                in_ac = True
                in_human = False
                prev_was_auto_tick = False
                continue
            if line.startswith("## ") and in_ac:
                break
            if in_ac and line.startswith("### Human"):
                in_human = True
                prev_was_auto_tick = False
                continue
            if in_ac and line.startswith("### "):
                in_human = False
                prev_was_auto_tick = False
                continue
            if in_ac and not in_human:
                # Track @auto-tick-on-decide marker for the missing-decide classifier.
                if raw_is_auto_tick or "@auto-tick-on-decide" in line:
                    prev_was_auto_tick = True
                    continue
                if re.match(r"^- \[ \]", line):
                    # Skip prose-DEFERRED scope-cut markers (T-1213, T-1299 class).
                    # Match "- [ ] **DEFERRED" and "- [ ] **Deferred" prefixes.
                    if re.match(r"^- \[ \]\s+\*\*(DEFERRED|Deferred)", line):
                        prev_was_auto_tick = False
                        continue
                    # Classify: missing-decide if the marker line preceded AND
                    # the Decision section is empty (T-1993 class).
                    ac_class = "drift"
                    if prev_was_auto_tick and decision_empty:
                        ac_class = "missing-decide"
                        # T-2385 (grandfather): tasks that flipped to
                        # work-completed via a bare git-mv into completed/
                        # (L-390 class) BEFORE this classifier existed
                        # (T-2202, shipped 2026-06-13) have no live decide
                        # ceremony to backfill — the flip event predates the
                        # detector that would have caught it. New instances
                        # remain caught: CTL-028 (T-1870/T-1882/T-1883) fires
                        # on the metadata desync at pre-push, independent of
                        # this cutoff. RCA: T-2385, evidence: T-1902/T-2000/
                        # T-1915/T-1905 (git archaeology confirms git-mv
                        # side-effect renames, never `fw task update
                        # --status work-completed` / `fw inception decide`).
                        finished_date = date_finished[:10] if date_finished and date_finished.lower() not in ("null", "~", "") else ""
                        if finished_date and finished_date < MISSING_DECIDE_CUTOFF:
                            prev_was_auto_tick = False
                            continue
                    unchecked_ac.append({"id": task_id, "line": line[:80], "class": ac_class})
                    break  # One unchecked AC is enough to flag
                # Reset marker after a non-marker, non-AC line (prevents stale stick).
                if line.strip() and not line.startswith("<!--"):
                    prev_was_auto_tick = False

    return {
        "missing_episodic": missing_episodic,
        "missing_research": missing_research,
        "research_in_task_record": research_in_task_record,
        "research_predicate_note": RESEARCH_PREDICATE_NOTE,
        "unchecked_ac": unchecked_ac,
        "status_desync": status_desync,
        "horizon_drift": horizon_drift,
        "stats": {"total": total, "inception_count": inception_count},
    }


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print(f"Usage: {sys.argv[0]} <tasks_dir> <episodic_dir> <reports_dir>", file=sys.stderr)
        sys.exit(1)

    result = scan_completed_tasks(sys.argv[1], sys.argv[2], sys.argv[3])
    if RESEARCH_PREDICATE_NOTE:
        print(f"NOTE: {RESEARCH_PREDICATE_NOTE}", file=sys.stderr)
    json.dump(result, sys.stdout)
