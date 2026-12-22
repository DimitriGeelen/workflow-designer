# AEF's own unit suite, run against 832's vendored framework (T-1893, 2026-12-13)

**Question (operator, 2026-12-13):** we use the framework, so why don't we run its tests? `.agentic-framework/` is AEF
be.120 plus 832's 43 local changes (`.vendor-divergence.yaml`: 36 changed files, 7 added). AEF's suite tests their
pristine tree; nobody ran it against ours.

## Method

- AEF's `tests/` fetched at the be.120 tag (55dae58c7) into `build/aef-be120/` (partial, sparse clone; gitignored).
- Two scratch trees in `build/`, identical except for the framework code:
  - `build/fw-under-test/`: our `.agentic-framework/` (with the 43 changes) plus AEF's `tests/`;
  - `build/fw-pristine/`: the be.120 pristine vendor commit 114e23e9c plus the same `tests/`.
  The two differ in 55 paths (the declared changes and the divergence register).
- The same command in each, the fast tier (the one AEF's pre-push grades):
  `FRAMEWORK_ROOT=PROJECT_ROOT=<tree> FW_UNIT_SUITE_DIR=<tree>/tests/unit FW_UNIT_SUITE_TIER=fast bash agents/audit/unit-suite.sh`,
  reports in `build/fw-under-test-report/` and `build/fw-pristine-report/`. About 5 minutes each.

## Result

| | ours | pristine |
|---|---|---|
| bats tests / failed | 4908 / 193 | same suite / 158 |
| pytest tests / failed | 3990 / 77 | same suite / 70 |
| files timed out (120 s cap) | 13 bats, 10 pytest | the same 23 |

- **Failing in both: 228.** Not caused by our changes: the scratch tree is a bare framework tree, not AEF's repository
  (its own git history, cron, hub, network), so these are the environment or tests that assume AEF's repo. Not judged
  further here.
- **Failing only on ours: 42**, in 14 test files. These are caused by our local changes.
- **Failing only on pristine: 0.**

## The 42, by local change

| Failing tests | Test files | Our change (task) |
|---|---|---|
| 15 | t3210_handover_suggested_action.bats, t3211_handover_sfa_full_name.bats | agents/handover/handover.sh (T-862: Suggested First Action) |
| 14 | inception_decide_propagate_exit, _atomicity, _emit_review_post_move, _recommendation_gate; review_link_blocking_gate, review_batch, review_pipefail (.bats) | lib/task-audit.sh, lib/inception.sh, lib/inception-readiness.sh (T-866 hypothesis gate, T-1026, T-1123) — **deliberate** (T-1895, T-1897; the review tests were first mapped to bin/fw, wrongly) |
| 7 | test_estimator_inception.py | agents/termlink/bvp-estimator/estimator.py (T-541 via T-1005) |
| 3 | audit_ctl012_missing_decide_grandfather.bats | agents/audit/completed-task-scan.py (T-674) |
| 2 | t2936_bootstrap_quoted_redirect.bats, t3746_write_pattern_fd_redirects.bats | agents/context/lib/safe-commands.sh, check-active-task.sh (T-404, T-405, T-390, T-650, T-1047, T-386, T-1023, T-662) |
| 1 | create_task_owner_gate.bats | agents/task-create/create-task.sh (T-660, T-774, T-775, T-776) |

The mapping is by the framework files each test drives; each follow-up task confirms it on the failing test's output.
Full lists: `build/only-ours.txt` (local, regenerable by the method above).

## What it means

Most of our local changes predate AEF's own later work on the same function (T-3210/T-3211 for the handover's
suggested action, the inception-decide atomicity tests, the review gates). A failing AEF test on our copy means one of:
our change is now **superseded** (AEF covers it; drop ours), our change **conflicts** with a later AEF rule (adapt
ours or upstream it), or the test pins AEF behaviour **we deliberately differ from** (keep ours, record why). One
follow-up task per row settles which.

## Proposal to AEF

Make this a standard upgrade check: `fw upgrade --verify` (or a step of it) fetches the tag's own `tests/`, runs the
fast tier against the installed copy and against the pristine copy, and reports the tests that fail only on the
installed one. A consumer then sees what its local changes break at upgrade time, not later.
