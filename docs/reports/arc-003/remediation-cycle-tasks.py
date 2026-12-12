#!/usr/bin/env python3
"""T-arc-003 cycle generator: one finding -> one task spec (JSONL for fw task create-batch).

Reads the audit YAML report and the doctor text of one cycle, assigns each FAIL/WARN a stable
finding id (RA-NNN, continuing arc-003's numbering), and writes:
  findings.tsv   id, source, severity, rule, artifact, verbatim output, root-cause key, existing task
  batch-N.jsonl  create-batch specs (max 100 per file) for findings no open task owns yet
Usage: gen_tasks.py <cycle-dir> <first RA number> <cycle label>
"""
import json, re, sys, yaml, pathlib

cdir = pathlib.Path(sys.argv[1]); ra = int(sys.argv[2]); cycle = sys.argv[3]
audit_yaml = next(p for p in sorted(cdir.glob("20*.yaml")))
doctor = (cdir / "doctor.txt").read_text()

# Findings an open arc-003 task already owns (one finding, one task: the owner is that task).
OWNED = [
    (r"^Arc 'arc-002': .* but arc still in-progress", "T-757"),
    (r"observation\(s\) pending for >7 days", "T-703"),
    (r"^Fabric: \d+/\d+ cards have no edges", "T-745"),
    (r"^Reviewer-verdict ledger: \d+ row\(s\) do not verify", "T-1609"),
]

# (pattern, root key, rule, defect = the invariant not held, recurrence condition, owner)
RULES = [
    (r"^Vendored file (\S+) is locally modified with no operator decision", "rc-vendor-decision", "vendored-local-modification",
     "Every local modification of a vendored framework file carries a recorded operator decision; this one is declared in "
     ".agentic-framework/.vendor-divergence.yaml (832's re-vendor protocol, T-1000) but no decision the audit reads exists for it.",
     "the decision is recorded where the audit reads it, so the next re-vendor after an upgrade keeps it without a new WARN", "human"),
    (r"^Preserve entry files: (\S+) has no operator decision", "rc-preserve-decision", "preserve-entry-decision",
     "Every entry in .fwvendor-preserve.yaml has an operator decision in .framework-extensions.yaml; this file is preserved "
     "across upgrades with no recorded decision why.",
     "a new preserve entry cannot be added without its decision (the audit stays PASS after the next upgrade)", "human"),
    (r"^Orphan inbox (\S+) holds", "rc-orphan-inbox", "orphan-inbox",
     "Every inbox topic on this hub has a reader; this one holds an unread post addressed to a name no known agent reads "
     "(test addresses from AEF runs T-3684/T-3693/T-3782/T-3843/T-3844 left on 832's hub).",
     "the address is retired or mapped to a reader, so the same test address cannot collect unread posts again", "agent"),
    (r"NOT EVALUATED: candidate set empty", "rc-not-evaluated", "check-not-evaluated",
     "A check either measures a non-empty candidate set or is declared not applicable to this project; this one ran over "
     "nothing in 832 (a framework-repo path absent in a consumer), so it asserts nothing.",
     "the check is marked not-applicable for consumers (or its candidate set is found), so it never reports a vacuous result", "agent"),
    (r"^Arc '([^']+)': .* but arc still in-progress", "rc-arc-close", "arc-complete-not-closed",
     "An arc whose constituent tasks are (nearly) all complete is closed or has its remaining scope named; this arc sits in-progress past its completion ratio.",
     "the arc is closed with its demo evidence, or its open tasks are named as the remaining scope so the ratio check stops firing", "human"),
    (r"^Arc '([^']+)' has no task commits", "rc-arc-stale", "arc-stale",
     "An in-progress arc shows task activity within FW_STALE_ARC_DAYS; this arc has none in 30 days.",
     "the arc is closed, parked, or has active work, so it is not silently stale", "human"),
    (r"^Arc focus '([^']+)'", "rc-arc-focus", "arc-focus-stale",
     "The focused arc is where recent work happens; focus has stayed on an arc that recent commits do not touch.",
     "focus is moved (fw arc focus) to where work happens or cleared, so the drift check is PASS", "agent"),
    (r"^CTL-025: (T-\d+) is work-completed in active/", "rc-ctl025", "CTL-025",
     "A work-completed task in active/ waiting on a person is owned by human; this one is owned by agent.",
     "the task's owner matches who it waits on, or it is archived", "agent"),
    (r"^CTL-029: (T-\d+) has all Agent ACs ticked", "rc-ctl029", "CTL-029",
     "A task with every Agent AC ticked and nothing outstanding is closed; this one stays started-work.",
     "the task is closed through the gate, or what keeps it open is written as an open criterion", "agent"),
    (r"^CTL-012: Completed task (T-\d+) has unchecked AC", "rc-ctl012", "CTL-012",
     "A completed task has no unchecked acceptance criterion; this one does.",
     "the criterion is resolved (ticked with evidence by its owner, or the task is reopened)", "human"),
    (r"^C-001: Inception (T-\d+) \(recommendation\) has no research artifact", "rc-c001", "C-001",
     "An inception carries a research artifact in docs/reports/ (C-001); this one has none.",
     "the artifact exists and the inception links it", "agent"),
    # one-off findings: each its own invariant
    (r"GO'd inception\(s\) have NO declared build link", "rc-go-build-link", "go-scope-unpropagated",
     "Every GO'd inception names the task that builds it (unlocks_inception_decision) or records that it was never built.",
     "each GO decision gets its build link when the build task is filed", "agent"),
    (r"^Fabric: \d+ registered, \d+ unregistered", "rc-fabric", "fabric-coverage",
     "Every file matching .fabric/watch-patterns.yaml has a component card; 241 watched files have none.",
     "new watched files are carded when added (fw fabric register), so the unregistered count does not grow", "agent"),
    (r"^Fabric: \d+ card\(s\) point at files no watch pattern covers", "rc-fabric", "fabric-unwatched-cards",
     "Every component card points at a file the watch patterns cover; 23 do not, so drift checks cannot see them.",
     "watch patterns and cards agree (patterns widened or cards removed)", "agent"),
    (r"^Fabric: \d+ under-populated card", "rc-fabric", "fabric-under-populated",
     "Every component card carries purpose and subsystem; 236 cards are under-populated.",
     "cards are filled from their files' headers (fw fabric enrich --describe-only) and new cards are created filled", "agent"),
    (r"^Review evidence: no gate baseline recorded", "rc-review-ledger", "evidence-gate-baseline",
     "The review-evidence gate has a committed baseline, so pre-store PNG evidence is grandfathered explicitly, not reported forever.",
     "python3 lib/evidence_gate.py arm is run and committed, so only evidence after the baseline is judged", "agent"),
    (r"^Reviewer green-degraded closes", "rc-review-ledger", "green-degraded-closes",
     "A criterion closes on a full panel; 3 closed with a seat unavailable (claude-code + codex only).",
     "each degraded close is re-judged on a full panel or explicitly accepted, and no new one is added", "human"),
    (r"^Reviewer-closed act-in-the-world criterion under an operator widening", "rc-review-ledger", "act-in-world-widening",
     "An act-in-the-world criterion is closed by the operator; T-676 AC#1 was closed by a reviewer under ruling RL-87476ffe's widening.",
     "the widening is confirmed or withdrawn by the operator, so the close's authority is recorded", "human"),
    (r"^Hook threshold: \d+ hook\(s\) failing over threshold", "rc-hooks", "hook-threshold",
     "Every wired hook fails below its threshold; 3 hooks fail above it (block-cross-session-messages, block-plan-mode, block-task-tools).",
     "the cause of the hook failures is fixed or the hooks are re-wired by the operator, and the rate stays under threshold", "human"),
    (r"^Stray root files", "rc-single", "stray-root-files",
     "The repo root holds no zero-byte untracked files.", "the file is removed and its creator found, so it is not re-created", "agent"),
    (r"^Silent-zero store greps", "rc-single", "silent-zero-greps",
     "No grep over a store can read a reshaped store as empty; 16 can.", "each grep fails loud on a missing or reshaped store", "agent"),
    (r"^Sidecar: \d+ consult\(s\) recorded UNKNOWN", "rc-sidecar", "sidecar-unknown",
     "Every sent consult ends confirmed delivered or failed; 3 are UNKNOWN.", "each is confirmed or marked failed, and delivery is confirmed at send", "agent"),
    (r"^\d+ orphan inbox\(es\) on this hub", "rc-orphan-inbox", "orphan-inbox-count",
     "This hub has no inbox with unread posts that no known agent reads; it has 132 (the aggregate of the per-inbox findings).",
     "the per-inbox findings are resolved and a test run's addresses are cleaned up by the test", "agent"),
    (r"^BVP ranking: \d+ of \d+ ranked tasks have no cost", "rc-bvp-cost", "bvp-no-cost",
     "Every ranked task has a cost estimate, so it has a quadrant; 52 of 91 have none.",
     "cost is estimated when a task is scored (fw bvp estimate-cost), so new ranked tasks carry it", "agent"),
    (r"missing field: owner", "rc-single", "task-missing-owner",
     "Every task file has an owner field; T-932 lacks one.", "the field is set through fw task update", "agent"),
    (r"active task\(s\) have every Agent AC ticked and no Human AC outstanding", "rc-ctl029", "completable-not-closed",
     "A task with every criterion met is closed; 2 stay started-work/issues.", "they are closed through the gate or their open work written down", "agent"),
    (r"^Uncommitted changes present", "rc-worktree", "uncommitted-changes",
     "The working tree holds no uncommitted change outside runtime state; it holds some (audit/cron outputs, tracked runtime files).",
     "runtime outputs are untracked or ignored, so routine runs do not dirty the tree", "agent"),
    (r"^Gate-bypass log: \d+ safety bypasses", "rc-single", "gate-bypasses",
     "Safety gates are bypassed rarely and each bypass is justified; 8 were logged in 7 days.",
     "each bypass in the log has a reason a reviewer accepts, and the count falls under the threshold", "human"),
    (r"^Learnings ready for promotion", "rc-single", "learnings-promotion",
     "Learnings that meet the graduation bar are promoted or declined; candidates are waiting.", "each candidate is promoted or declined (fw promote)", "agent"),
    (r"^CTL-003: Budget status file stale", "rc-single", "CTL-003",
     "The budget status cache is fresh while a session runs; it was 7 min old at audit time.",
     "the audit tolerates a session between tool calls, or the cache is refreshed; the check is PASS on re-run", "agent"),
    (r"^CTL-013: (T-\d+) verification re-run", "rc-ctl013", "CTL-013",
     "A completed task's verification commands still pass; T-1567's fail one command on re-run.",
     "the command is fixed (or the task's evidence re-established), and re-runs stay green", "agent"),
    (r"^CTL-013 coverage", "rc-ctl013", "CTL-013-coverage",
     "Completed tasks' verifications are re-checked within the rotation; only 6 of 1413 were checked this run and several last verdicts are WARN.",
     "the WARN tasks are re-checked and fixed or accepted, and coverage moves", "agent"),
    (r"^CTL-031: \d+ stuck partial-complete", "rc-ctl029", "CTL-031",
     "A task with all ACs ticked does not sit in active/; 4 do.", "fw task archive-eligible (or the close gate) moves them", "agent"),
    (r"^D2: Human review queue", "rc-d2", "D2-review-queue",
     "No task waits for human judgement longer than 30 days; 34 do (oldest 135 days).",
     "each waiting criterion is routed by the current ruleset (reviewer or operator) and answered or withdrawn", "human"),
    (r"^D8: Handover quality", "rc-single", "D8-handover-todo",
     "LATEST.md carries no [TODO] section; the auto handover left 3.", "handovers are written with every section filled", "agent"),
    (r"^D5: Task lifecycle", "rc-task-debt", "D5-lifecycle",
     "No task stays active far past its expected life without a reason; 34 do.", "each is closed, parked (horizon later) or moved on", "agent"),
    (r"^D14b: \d+ pending inception", "rc-single", "D14b-inception-ready",
     "Pending inceptions are decision-ready (questions disposed, recommendation set); T-1107 and T-1115 are not.",
     "each gets its recommendation or is parked", "agent"),
    (r"^Watchtower was down", "rc-single", "watchtower-outages",
     "Watchtower stays up; it was down twice in 7 days and restarted by the keep-alive.",
     "the outage cause is found from the log, and no outage recurs in the next window", "agent"),
    (r"^\[host\] \d+ framework-labelled UFW rule", "rc-single", "ufw-dangling-rules",
     "Every framework-labelled firewall rule opens a port something listens on; 3 do not.",
     "the dangling rules are removed by the operator (host change) or their listeners restored", "human"),
    (r"^claude-fw pid \d+ started", "rc-single", "stale-claude-fw",
     "Running claude-fw sessions run the current wrapper; session pid 3918 predates the 2026-12-11 change.",
     "that session is relaunched (the operator's step), so the wrapper's fixes are active", "human"),
    (r"^Task debt: \d+ active tasks", "rc-task-debt", "task-debt",
     "Active tasks are touched within 7 days or parked; 171 are older.", "stale tasks are closed, parked (horizon later) or updated, and the count falls", "agent"),
    (r"key 'inception_commit_limit' is ignored", "rc-single", "framework-yaml-key-case",
     ".framework.yaml holds only keys the framework reads; inception_commit_limit (lowercase) is ignored beside INCEPTION_COMMIT_LIMIT.",
     "the lowercase duplicate is removed with fw config, so the setting has one spelling", "agent"),
    (r"^Untracked task files", "rc-worktree", "untracked-task-files",
     "Every task file under .tasks/active and completed is tracked; 5 are not.", "each is committed or removed, so no task exists only on this disk", "agent"),
    (r"^Gauge-READY gaps not closed", "rc-single", "gauge-ready-gap",
     "A gap whose gauge reads READY is closed within 7 days; 1 is not.", "the gap is closed (fw gaps) or its gauge corrected", "agent"),
]

def classify(text):
    for pat, task in OWNED:
        if re.search(pat, text):
            return dict(owned=task)
    for pat, key, rule, defect, recur, owner in RULES:
        m = re.search(pat, text)
        if m:
            return dict(key=key, rule=rule, defect=defect, recur=recur, owner=owner,
                        artifact=(m.group(1) if m.groups() else ""))
    return dict(key="rc-single", rule="single", owner="agent", artifact="",
                defect="The check named in the verbatim output holds on this project; it does not (see the output and its mitigation).",
                recur="the fix removes the cause the mitigation names, so the same check stays PASS on the next cycle")

rows = []
d = yaml.safe_load(audit_yaml.read_text())
for x in d["findings"]:
    if x["level"] in ("FAIL", "WARN"):
        rows.append(("audit", x["level"], x["check"].strip(), str(x.get("mitigation", "")).strip()))
seen = {r[2] for r in rows}
for line in doctor.splitlines():
    m = re.match(r"^  (WARN|FAIL)\s+(.*)$", line)
    if m:
        text = m.group(2).strip()
        if text in seen:      # the same finding, word for word, in both sources: one finding
            continue
        rows.append(("doctor", m.group(1), text, ""))

out, specs = [], []
for src, sev, text, mit in rows:
    c = classify(text)
    fid = f"RA-{ra:03d}"; ra += 1
    owner_task = c.get("owned", "")
    out.append([fid, src, sev, c.get("rule", "owned"), c.get("artifact", ""), text, mit, c.get("key", ""), owner_task])
    if owner_task:
        continue
    verb = "fw audit" if src == "audit" else "fw doctor (this build has no housekeeping verb; doctor is the health sweep)"
    short = re.sub(r"\s+", " ", text)[:96]
    desc = (f"Finding {fid} ({cycle}), source {src} via {verb}, severity {sev} as reported.\n"
            f"Verbatim output: {text}\n"
            + (f"Tool mitigation (verbatim): {mit}\n" if mit else "")
            + f"Defect (invariant not held): {c['defect']}\n"
            f"Acceptance (falsifiable): (1) on the next cycle's re-run of {src}, the line above (for this artifact) is gone "
            f"or reports PASS; (2) {c['recur']}.\n"
            f"Root cause: siblings share tag {c['key']} (arc-003 cycle findings); fixing the shared cause may close them together, "
            f"each still verified by its own re-run.")
    specs.append({"name": f"{fid}: {short}", "description": desc, "type": "build", "owner": c["owner"],
                  "horizon": "now", "tags": ["arc:arc-003", "remediation", cycle, c["key"]], "arc_id": "arc-003"})

with open(cdir / "findings.tsv", "w") as f:
    f.write("id\tsource\tseverity\trule\tartifact\toutput\tmitigation\troot\towned_by\n")
    for r in out:
        f.write("\t".join(str(v).replace("\t", " ").replace("\n", " ") for v in r) + "\n")
for i in range(0, len(specs), 100):
    with open(cdir / f"batch-{i // 100 + 1}.jsonl", "w") as f:
        for s in specs[i:i + 100]:
            f.write(json.dumps(s) + "\n")
print(f"findings {len(out)}; owned by existing tasks {sum(1 for r in out if r[8])}; new task specs {len(specs)}; next RA {ra}")
