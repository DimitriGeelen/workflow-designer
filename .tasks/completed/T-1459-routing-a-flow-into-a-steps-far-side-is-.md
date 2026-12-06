---
id: T-1459
name: "Routing: a flow into a step's far side is drawn as a loop and runs through
  that step's own box (upgrade-process 'dry-run')"
description: >
  Found by T-1456's corpus measure. upgrade-process 'dry-run' (gateway 'Dry-run mode?'
  -> 'Report planned changes', target up-right of source, end on the target's BOTTOM
  side): orthoLoopBack offers only bars above both steps or below both, so the bar
  at y 128 (above the lane, 142-622) passes over the target and runs DOWN THROUGH
  the target's own box to its bottom edge (path 368,378 -> 390,378 -> 390,128 -> 575,128
  -> 575,218). Any bar between the steps (y 236-362) is clear and inside the lane
  (loopPathCrossings 0). Expected: such a flow takes the clear Z between the steps
  (or enters the near side), never crosses its own end step, stays in its lane. Present
  in 0.44.0.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: []
components: [src/aef-workflow-designer.html, tools/_t1556-corpus-positions.py, tools/_t1556-stack-room-cdp.mjs]
related_tasks: []
# write_set:                      # T-3512: optional — globs (relative to PROJECT_ROOT)
#                                 # naming the files this task intends to write. Declared
#                                 # at CAPTURE, unlike components: which the framework
#                                 # resolves from git history at close. Feeds TWO things:
#                                 #   1. `fw write-set check T-A T-B` — without it the
#                                 #      comparison has nothing to compare and every real
#                                 #      pair exits 2 (undecidable). 0 of 3032 tasks
#                                 #      declared it, so that gate has never had an input.
#                                 #   2. BVP blast_radius before close — the 0.6-weighted
#                                 #      cost term, unavailable for 85% of rankable tasks
#                                 #      because components: only exists once the task is
#                                 #      finished (T-3471).
#                                 # Example: write_set: ["lib/bvp.sh", "tests/unit/t*_bvp*"]
#                                 # An EMPTY list is a real declaration ("writes nothing"),
#                                 # which is not the same as omitting the field. Omitted
#                                 # means unknown, and unknown must never score as cheap.
# arc_id:                         # T-1849: optional — slug (e.g. "arc-grooming") OR arc-NNN (e.g. "arc-005")
#                                 # When set, must resolve to .context/arcs/<id>.yaml; PreToolUse hook
#                                 # (check-arc-id) blocks save under agent control if it doesn't resolve.
#                                 # Empty/missing → unassigned (allowed). See CLAUDE.md §Task System.
# demo_target: true               # T-2286: optional — marks task as reserved for an orchestrated demo
#                                 # worker (e.g. arc-010 HM-A dispatches via mcp__fw__work_on). When set,
#                                 # `fw work-on T-XXX` refuses unless --i-am-demo-orchestrator (CLI) or
#                                 # FW_I_AM_DEMO_ORCHESTRATOR=1 (env) is passed. Prevents the parent
#                                 # session from consuming the captured→started-work transition the demo
#                                 # worker expects to drive. Origin OBS-057.
created: 2026-11-20T09:44:24Z
last_update: 2026-12-06T13:23:10Z
date_finished: 2026-12-06T13:23:10Z
# revisit_at: YYYY-MM-DD          # T-1451: set on DEFER decisions to enable G-053 daily revisit scan
# revisit_evidence_needed:        # T-1451: one-line description of what evidence makes the revisit actionable
# ── BVP scoring fields (T-1918, arc-006). See docs/reports/T-1915-bvp-inception.md for semantics. ──
# bvp_scores:                     # confirmed per-driver scores 0-5, set by `fw bvp confirm` (T-1924).
#                                 # Sovereignty boundary — only set after human or agent confirmation.
#                                 # Shape: {D1: <int 0-5>, D2: <int 0-5>, D3: <int 0-5>, D4: <int 0-5>, [<free-driver-id>: <int>]...}
# bvp_scores_proposed:            # estimator-proposed scores (T-1922 worker). Persists when ≥2 delta
#                                 # from bvp_scores: on any driver (M3 v2-delta). Shape: list of timestamped entries.
# cost_estimate:                  # F8 composite: 0.6×blast_radius + 0.3×tier + 0.1×effort.
#                                 # Q2 fallback: T-shirt S/M/L/XL mapped to 2/4/6/8 when blast_radius is not yet computable.
bvp_scores_proposed:
  - ts: '2026-11-20T11:02:37Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 0
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 2
      F3: 0
      F1: 0
    rationale: 'D1=0 (no-signal); D2=0 (no-signal); D3=0 (no-signal); D4=0 (no-signal);
      F-RECALL=0 (no-signal); F2=0 (no-signal); F4=2 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L1:keyword=lane); F3=0 (basis:
      task body — no hypothesis, so this score has no claim to be wrong about,L0:
      no signal); F1=0 (basis: task body — no hypothesis, so this score has no claim
      to be wrong about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1459: Routing: a flow into a step's far side is drawn as a loop and runs through that step's own box (upgrade-process 'dry-run')

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** found by T-1456's corpus measure (2026-11-20): upgrade-process 'dry-run' (gateway 'Dry-run
mode?' -> 'Report planned changes (no mutation)', the target up-right of the gateway, entered on its BOTTOM side) is
drawn 368,378 -> 390,378 -> 390,128 -> 575,128 -> 575,218: over the target, then DOWN THROUGH the target's own box to
its bottom edge, and outside its lane (142-622). Present in 0.44.0. Listed as known in `_t1456` (KNOWN map).

**Problem / hypothesis:** `routeOrthogonalSegment` draws a loop when the straight route is blocked, then counts the
steps the loop cuts (`countNodeCrossings`) and, only if that count is above 0, tries `routeAvoidingWithPorts` (T-114),
which may choose other faces. The count skips the flow's own source and target, so a loop through its own target counts
0 and the fallback never runs; `orthoLoopBack` offers only bars above both ends or below both, never the clear Z
between them (bars at y 236-362 cut nothing).

**Goal:** a flow's route never passes through its own source or target box (beyond the short stubs where it leaves
and enters them).

**Expected outcome:** 'dry-run' takes a clear route between the two steps, inside its lane; no other corpus flow gets
worse (no new crossing of a step, no new lane exit, no straight flow bent).

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] Across the 24 corpus maps and the Greenfield fixture at 1440, no drawn flow has a segment (other than its first
      and last stub) inside its own source's or target's box; 'dry-run' among them, inside its lane. A leg in
      `tools/_t1456-routing-lanes-sides-cdp.mjs` checks it, and the KNOWN entry for 'dry-run' is removed.
      (C2: 0 of 340 flows; 0.55.0-be.1 fails it with 5 flows. C1 no longer excuses 'dry-run': L 0.)
- [x] Every drawn flow compared before/after on the corpus: no new step crossing, lane exit, close end pair, or bent
      straight flow; the number changed is recorded. (18 of 340 corpus flows change; 0 new step cuts; 0 straight
      flows bent; `_t1456` C1 L 0, S 0; flow-over-flow crossings 13 before, 11 after: see "Counts, final".)
- [x] Nothing is written to the document: a flow drawn on other sides keeps its stored port and bends (model and
      saved XML), the routing panel says so, and the stored port applies again once its route is clear (`_t1456` C3).
- [x] `bash tools/person-sees-gate.sh` exits 0 and the browser tier is green. (Gate exit 0 on the source with the
      last drawing change; browser tier green on the pool and here at 14f6c4b67, 187 legs each; core green on the
      pool and here at the pushed head; pushed 2026-12-06, origin f61252944.)
- [x] An independent reviewer judged the before/after screenshots green (`fw reviewer judge T-1459 --criterion 1`),
      before the core gate is run for the push.

### Human
- [x] [REVIEW] The five flows that ran through their own step now enter and leave it visibly, and nothing else on those maps is worse; where two flow ends share a gateway's corner and one keeps a full 8 px from the other, that end may stand up to 8 px clear of the gateway's outline (harvest: the lower of the two flows into the join's left side; ladder: the start of "same class 2+ times" at the upper gateway)
  **Judged by:** the independent reviewer (`fw reviewer judge T-1459 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1459-evidence/` open, for each of `ladder` (error-escalation-ladder), `taskgate` (task-gate) and `upgrade` (upgrade-process) and each width (1024, 1440, 1920): `<map>-before-fit-<w>.png` and `<map>-after-fit-<w>.png`, then `<map>-before-focus-<w>.png` and `<map>-after-focus-<w>.png`
  2. In each "after": the flow named in `## Visual Verification` for that map ends ON the outline of its step with an arrowhead that can be seen, and starts on the outline of its source; no part of it runs under its own source or target. In each "before" it runs into the box (that is the defect)
  3. In each "after": no two arrowheads on one point; every flow label on its own flow and readable; no id under another step's box (ladder: `agt_6_doctrine` stands right of step D's lower corner, not under the end event)
  4. `inception-before-fit-<w>.png` / `inception-after-fit-<w>.png` and `harvest-before-fit-<w>.png` / `harvest-after-fit-<w>.png`: the flows leaving "Decision?" (inception) and arriving at the join (harvest) no longer cross each other; nothing else differs
  5. `ladder-after-panel-note-<w>.png` (the properties panel scrolled to the note; at 1440 and 1920 `ladder-after-panel-<w>.png` shows the same without scrolling): the flow "worth codifying → Level D" is selected; the Routing section shows Target port S and, under it, a note that says where the flow is drawn and why; the note is whole and readable, no control is cut or covered
  6. `ladder-before-start-<w>.png` / `ladder-after-start-<w>.png` (scrolled to the gateway the two flows leave): in "after" both leave the gateway's bottom corner side by side without crossing, and the label "worth codifying → Level D" stands on its run, whole
  **Not judged here:** flows crossing each other where they did in "before" too; in `taskgate-after-*` the flow "agent remediates" crosses two other flows on its way down (named in `## Visual Verification`: every clean route between those two steps crosses them); a flow label that changes place when its flow is selected (in "before" too; 832 T-1560)
  **Expected:** in every "after" each of the five flows is whole from outline to outline with its arrowhead; nothing that was right in "before" is worse in "after"
  **If not:** name the screenshot, the flow or element, and what is hidden, cut, covered or worse
<!-- Criteria requiring human verification (UI/UX, subjective quality). Not blocking.
     Remove this section if all criteria are agent-verifiable.
     Each criterion MUST include Steps/Expected/If-not so the human can act without guessing.

     ── Prefix routing (T-1811, T-1878): default to [REVIEWER] if Expected is grep-able ──
     If your Expected clause is grep-able / file-exists / structural (a deterministic
     shell check), prefer [REVIEWER] — that AC should be an Agent AC with the reviewer
     command in `## Verification` instead of a Human AC here. Only keep [REVIEW] if
     verification genuinely needs human taste (tone, feel, layout rhythm).
     See CLAUDE.md §AC Classification Guidance for the conversion rule.

     [REVIEW] example (genuine human judgment):
       - [ ] [REVIEW] Dashboard renders correctly
         **Steps:**
         1. Open https://example.com/dashboard in browser
         2. Verify all panels load within 2 seconds
         3. Check browser console for errors
         **Expected:** All panels visible, no console errors
         **If not:** Screenshot the broken panel and note the console error

     [REVIEWER] example (static-scan-verifiable — convert to Agent AC + Verification):
       - [ ] [REVIEWER] Block message names both bypass mechanisms
         **Steps:**
         1. Run `bin/fw reviewer T-XXX`
         **Expected:** Verdict: PASS; no findings on `block-message-completeness`
         **If not:** Inspect hook block-message string and add missing mechanism
       Conversion: this AC should be moved to ### Agent and
       `bin/fw reviewer T-XXX 2>&1 | grep -q "Overall:.*PASS"` added to ## Verification.
-->

<!--
  Render-touching build tasks (web/templates, web/static, web/blueprints, web/shared.py,
  web/app.py …) add a section headed "Visual Verification" (level-2 heading) after
  Verification, with one checklist table — the check-visual-verification gate reads it
  at commit time (T-4213; T-4202 GO):

    | state | control | 1024 | 1440 | 1920 | note |
    |-------|---------|------|------|------|------|
    | toolbar | Load | ok | ok | ok | |

  Cells: ok / clipped / hidden / overlap / unreachable (non-ok needs a note). Each
  listed state needs screenshots at every UX_SHOT_WIDTHS width:
  fw ux shots <T-ID> <state>=<URL>. This comment is inert: the gate ignores it.
-->
  **Reviewer verdict:** green V-20261206-128654cb — reviewer-judge-t-1459-r3-a7ddd7a56537:reviewer (rung rung-3-termlink-single-reviewer), digest 43dad8a73832; dispatch judge-t-1459-r3-a7ddd7a56537; evidence: .context/reviews/evidence/T-1459/AC1-judge-t-1459-r3-a7ddd7a56537.md, .context/reviews/evidence/T-1459/harvest-after-fit-1920-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/harvest-join-after-zoom6x-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/inception-after-fit-1920-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/ladder-after-focus-1920-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/ladder-after-panel-note-1024-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/ladder-after-start-1024-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/ladder-upper-gateway-after-zoom16x-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/taskgate-after-focus-1920-judge-t-1459-r3-a7ddd7a56537.png, .context/reviews/evidence/T-1459/upgrade-after-focus-1920-judge-t-1459-r3-a7ddd7a56537.png; ledger .context/reviews/verdicts.jsonl

## Verification

<!-- T-4906: guidance is an HTML comment so GitHub does not render its `#` lines as
     headings; the completion gate strips HTML comments before running anything.
     Write your commands BELOW this comment, one per line.
# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# The completion gate runs each command — if any exits non-zero, completion is blocked.
# Build/refactor/decommission tasks with NO command here are refused. If nothing can be
# run, add the line `# verification: none — <why nothing can be run>`; it is serviced
# (queued for review: add a check / other evidence / accept). See docs/reports/T-4024-servicing-loop.md.
#
# Toolchain hint (L-291): if you edited *.vbproj/*.csproj/*.xaml add `dotnet build`;
# *.go → `go build ./...`; Cargo.toml → `cargo check`; tsconfig.json → `tsc --noEmit`;
# pom.xml → `mvn -q compile`. P-011 runs only what you write — broken builds slip
# past otherwise (origin: 003-NTB-ATC-Plugin T-077, broken WPF DLL on master 5 days).
#
# ── Mutable-corpus anchor (T-3326) ────────────────────────────────────────────
# Do NOT anchor a verification line (or a unit test it runs) to MUTABLE corpus
# state — an exact live count, or a grep of live `fw audit`/`fw doctor` output
# for a specific corpus entity (a named arc, a task count, a census number).
# The corpus moves under the check, and the line rots: it goes red (or vanishes
# its pattern) for reasons unrelated to the code under test, blocking closes.
# Pin the INVARIANT (categories sum, count > 0, property holds) or run the code
# against a COMMITTED FIXTURE — never the live count or a live-audit line.
# Origin: T-2969 line grepping live audit for one arc's status; T-2871's census
# test pinning exact live counts (56→74 files) — both blocked closes (OBS-377).
#
# ── Pipefail/SIGPIPE: grepping a command's output (L-387, T-2090, T-2743, T-2738) ──
#
# THE DEFAULT — redirect to a file, then grep the file:
#     cmd > /tmp/.out 2>&1 && grep -q "PATTERN" /tmp/.out
#     curl -sf "$(bin/fw watchtower url)/page" -o /tmp/.out && grep -q "PAT" /tmp/.out
# Correct at any output size, and `&&` keeps the PRODUCING command's exit code in
# the verdict. Reach for this first; the alternative below is the special case.
#
# Why not `cmd | grep -q PAT` (L-387): P-011 runs each line with PIPEFAIL LIVE
# (errexit is not — see below). When grep matches it exits and closes stdin while cmd is still
# writing, cmd takes SIGPIPE, the pipeline exits 141 — verification "fails" with
# the pattern present. Captured 4× (T-1716, T-1838, T-1862, T-1863).
#
# THE EXCEPTION — capture first, grep the capture with a HERE-STRING:
#     out=$(cmd 2>&1); grep -q "PATTERN" <<<"$out"
# No pipe, so no SIGPIPE at any size. Do NOT write `echo "$out" | grep -q PAT`:
# it is not safe "below 64 KB" as this file used to say (T-4921, 832 T-1340). The
# builtin writes a multi-line value line by line, so grep -q can exit before the
# last write at ANY size (measured 4 in 3,000 for a 40-line value), and above the
# pipe buffer it fails every time (T-2743: 146,366-byte page, 3/3). In a gate that
# allows on "no match" that is a fail-OPEN (T-4920: the Tier 0 pre-filter).
# The capture still discards cmd's exit code, so a 404 yields an empty capture that
# grep merely fails to match rather than a failed line — prefer THE DEFAULT above.
#
# TEST RUNNERS need a guard either way (T-2738). `set -e` is suppressed inside the
# `if` condition the gate runs each line in, so in `cmd1; cmd2` only cmd2 is the
# verdict — and the pass marker you grep for survives a partial failure: a suite
# printing "3 failed, 9 passed" satisfies `grep -q "9 passed"`, and generalising
# to `grep -qE "[0-9]+ passed"` matches the same output. Keep the exit code:
#     python3 -m pytest <file> -q > /tmp/.out 2>&1 && grep -q passed /tmp/.out
# or add the guard the exit code used to supply:
#     out=$(python3 -m pytest <file> -q 2>&1); grep -q passed <<<"$out" && ! grep -q failed <<<"$out"
#     out=$(bats <file> 2>&1); grep -q '^ok 1 ' <<<"$out" && ! grep -q '^not ok' <<<"$out"
# The close gate refuses the unguarded form. Bypass: FW_ALLOW_UNJUDGED_TEST_RUN=1.
#
# ── A SKIPPED BATS TEST REPORTS `ok` (T-3217) ─────────────────────────────────
#
# `! grep -q "^not ok"` does NOT mean the suite ran. Bats emits a skip as
#     ok 6 <name> # skip <reason>
# which is not a `not ok`, so the gate passes and the report says ok while the
# thing the test covers was measured NOWHERE. Origin: T-3213 guarded a test with
# `[ "$(id -u)" -eq 0 ] && skip` — the suite runs as root here and in CI, so it
# skipped on every run that mattered, for as long as it existed.
#
# Add a skip clause to any bats verification line. `# skip` is the marker bats
# writes; counting it is the whole check:
#     timeout 300 bats <file> > /tmp/.out 2>&1 && ! grep -q "^not ok" /tmp/.out
#     test "$(grep -c '# skip' /tmp/.out)" -eq 0
# Two lines, because they answer different questions — "did anything fail" and
# "did everything run". If some skips are legitimate on your host (an optional
# dependency is genuinely absent), assert the COUNT you expect rather than zero,
# and say in the task why that number is right.
#
# Corpus-wide, the same check runs from `bin/fw test lint`
# (tools/bats-silent-skip-lint.py): static mode flags guards that are fixed for
# a deployment rather than probing an optional dependency, and `--tap FILE`
# reports the skips a real run actually fired.
#
# REHEARSING A LINE BY HAND DOES NOT REHEARSE THE GATE (T-2743). Your interactive
# shell has no pipefail. A line has returned 0 by hand and 141 under P-011, from
# the same directory, the same second. To rehearse for real:
#     bash -c 'set -o pipefail; <your verification line>'
#
# NOTE THE MISSING `-e` — it is not a typo (T-3203). This file used to prescribe
# `set -eo pipefail` here, which is NOT the gate: it adds errexit the gate does
# not have, so it FAILS lines the gate PASSES. Measured, 10 lines, 3 diverged:
#     line                            gate    set -eo (old)   set -o (this)
#     false; true                     PASS    FAIL  wrong     PASS  ok
#     cd /nonexistent; echo ok        PASS    FAIL  wrong     PASS  ok
#     grep -q MISS file; true         PASS    FAIL  wrong     PASS  ok
# The divergence is one-directional and that is the trap: the old rehearsal only
# ever fails lines the gate accepts, so it produces false REDS, and an author
# who "fixes" a line to satisfy it is fixing something that was never broken —
# while the line that actually is broken (`cmd1; cmd2` where cmd1 fails) passes
# both. Re-derive rather than trust this table — it is pinned, not asserted:
#     bats tests/unit/t3203_p011_gate_semantics.bats
#
# ── `cmd1; cmd2` IS JUDGED ONLY ON cmd2 (T-3203) ──────────────────────────────
#
# The gate runs each line as the CONDITION of an `if` (update-task.sh:1215), and
# POSIX suppresses errexit for a compound command in an `if` condition — through
# the subshell. So pipefail applies and `set -e` does not, and in a sequence only
# the LAST command's status reaches the verdict. `cd /nonexistent; echo ok` passes.
# 2,644 of 10,997 verification lines in this corpus contain `;` (re-derive with
# the query in docs/reports/T-3203-p011-gate-semantics.md).
#
# SAFE SHAPES — both verified biting, each against a passing control:
#   A. one command whose own status is the verdict (prefer this):
#        out=$(cmd 2>&1); echo "$out" | grep -q PAT && ! echo "$out" | grep -q BAD
#      the leading assignments are setup; the trailing `&&` chain is the verdict.
#   B. an explicit sub-shell, whose errexit the outer `if` cannot reach into:
#        bash -c 'set -eo pipefail; cmd1; cmd2'
#      use when you genuinely need every command in the sequence to count.
#
# The rule of thumb: put the assertion LAST, and make sure it is an assertion.
#
# Enforcement-baseline hint (L-398, T-1886): if you edited `.claude/settings.json`
# (added/removed/reorganised hooks), add `bin/fw enforcement baseline` to your
# Verification block. Otherwise the canonical hash diverges and `fw doctor`
# reports a FAIL ("Enforcement baseline CHANGED") that accumulates silently.
# Origin: T-1849/T-1730/T-1731 each added a legitimate hook without refreshing
# the baseline — FAIL sat for multiple sessions until T-1886 cleaned up.
#
# Vendored-path hint (T-3236, T-4419): if you edited bin/fw, lib/, agents/, policy/,
# web/, tools/ or .tasks/templates/, run `bin/fw vendor self` and add
#     bin/fw vendor self --check --task T-XXXX
# (your own task id). It checks only the files your commits changed, so another
# worker's uncommitted edit does not block your close; that drift is listed as
# "in flight, not this task". The whole-tree `--check` stays for audit/pre-push.
-->
grep -q "function ownBoxCrossings" src/aef-workflow-designer.html
grep -q "function ownBoxFreeSides" src/aef-workflow-designer.html
grep -q "function turnTie" src/aef-workflow-designer.html
grep -q "C2 \[" tools/_t1456-routing-lanes-sides-cdp.mjs
grep -q "^const KNOWN = {};" tools/_t1456-routing-lanes-sides-cdp.mjs
grep -q "T-1459" docs/releases/RELEASE-NOTES-0.55.0.md
test -f docs/reports/T-1459-evidence/ladder-after-focus-1440.png
node tools/_t1456-routing-lanes-sides-cdp.mjs > /tmp/.t1459-t1456.out 2>&1 && grep -q "all legs passed" /tmp/.t1459-t1456.out

## Visual Verification

Screenshots in `docs/reports/T-1459-evidence/`, each at 1024, 1440 and 1920 (`<map>-<state>-<width>.png`). "before"
is the designer at the last commit before this change, "after" the designer now; the map files are the same in both
(no position changed). Each shot in a fresh page with empty storage.

- `<map>-before-fit-<w>` / `<map>-after-fit-<w>`: Fit whole diagram. Maps `ladder` (error-escalation-ladder),
  `taskgate` (task-gate), `upgrade` (upgrade-process), `inception` (inception-lifecycle), `harvest` (harvest-pipeline)
- `<map>-before-focus-<w>` / `<map>-after-focus-<w>`: at the opening zoom, scrolled to the step the flow enters
  (`ladder`: step D; `taskgate`: Create task; `upgrade`: Report planned changes)
- `ladder-after-panel-<w>`: the flow "worth codifying → Level D" selected, its Routing section open
- `ladder-after-panel-note-<w>`: the same, the properties panel scrolled to the note (added after review round 1: at
  1024 the panel is shorter than the Routing section, and the unscrolled shot ended inside the note)
- `ladder-before-start-<w>` / `ladder-after-start-<w>`: scrolled to the gateway the two flows leave (added after
  round 1: in the focus shots at 1024 and 1440 the label of "worth codifying" lay under the sticky lane header)

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| ladder before-focus | flow "worth codifying → Level D" | hidden | hidden | hidden | runs 9 px above step D's top edge and into the box at its top centre; no arrowhead to be seen |
| ladder before-focus | flow "defer" | hidden | hidden | hidden | starts at the gateway's top corner and runs down through the gateway |
| ladder after-focus | "worth codifying → Level D" | ok | ok | ok | leaves the gateway's bottom corner, enters D's left side 8 px under "systemic", each with its own arrowhead; label under its run, whole |
| ladder after-focus | "defer" | ok | ok | ok | leaves the gateway's bottom corner left of "worth codifying" (they do not cross), ends on the end event's left with its arrowhead |
| ladder after-focus | ids under A, B, C, D | ok | ok | ok | all whole; D's (`agt_6_doctrine`) stands directly right of D, at its lower edge and inside its height, clear of the end event 10 px under D (T-1556's rule for an id whose place is under another step; in "before" it stood diagonally off D's lower corner, pushed there by the flow) |
| ladder after-panel | Routing section: source/target lines, Source port, Target port (S), the note, the tip, Reset routing / Clear ports / Reverse | clipped | ok | ok | the note reads "Drawn from the bottom of its source to the left of its target: with the port or bends stored for it, this connection would run through its own step. They are kept, and apply again when the steps are moved so that the route is clear."; at 1440 and 1920 five lines, whole, the tip and the buttons under it. At 1024 the window ends inside the note (the panel scrolls): see the next row but two, `ladder-after-panel-note-*`. Round 1 of the review found this; this row said "ok" at 1024 without the 1024 shot having been read |
| taskgate before-fit | "agent remediates"; the unnamed flow Log Tier-2 bypass → Allow | hidden | hidden | hidden | "agent remediates" runs ON the "re-issue" line along the pool's bottom and up through Create task; the other dives into the Allow circle from above, its arrowhead inside the circle |
| taskgate after-fit | "agent remediates" | ok | ok | ok | leaves Block's top, runs under the lane line, down and into Create task's right side 12 px above that step's outgoing flow; its run lies 10 px under the lane's top line and its label, which stands above the run, lies ON that lane line (the label's pad interrupts the line; the text is whole). It crosses "no active task" and "captured / completed" on its way down (new crossings: every clean route between these two steps crosses them) |
| taskgate after-fit | Log Tier-2 bypass → Allow | ok | ok | ok | leaves Log's top left of the incoming "human authorises" (no crossing), ends on Allow's top beside "exempt path / safe cmd", two arrowheads 8 px apart |
| upgrade before-focus | "dry-run" | hidden | hidden | hidden | loops over the step outside its lane and comes down through the box to its bottom edge |
| upgrade after-focus | "dry-run", "apply" | ok | ok | ok | "dry-run" leaves the gateway's top, one bend, enters the step's left side with its arrowhead, inside its lane; "apply" leaves the gateway's right corner on its centre (4 px higher than before: it has that side to itself now) |
| inception after-fit | the three flows out of "Decision?" | ok | ok | ok | go / no-go / defer fan out without crossing (before: "go" crossed the two others) |
| harvest after-fit | the two flows into the top of the join (from "Harvest patterns" and "Harvest learnings") | ok | ok | ok | they arrive side by side, one inside the other, without crossing (before: crossed once) |
| harvest after-fit | the two flows into the LEFT side of the join | ok | ok | ok | they end 8 px apart with two arrowheads (before: 4 px, the heads nearly one): the rule that an automatic end keeps a full pitch from a hand-routed end. Named by the reviewer in round 1; it was missing here. The lower of the two no longer touches the join: its arrowhead ends about 5 px short of the diamond's sloping outline (round 5's finding; in "before" both heads were on the corner). Accepted by the operator for this task, the real fix is T-1561 |
| ladder after-panel-note | the note, the tip, Reset routing / Clear ports / Reverse | ok | ok | ok | panel scrolled to the note: five lines whole, the tip and the three buttons under it. At 1024 the UNSCROLLED shot (`ladder-after-panel-1024`) ends inside the note's fourth line: the panel is shorter than the section there and scrolls (its scrollbar is in the shot) |
| ladder after-start | the two flows leaving the lower gateway; the label "worth codifying → Level D" | ok | ok | ok | "defer" left, "worth codifying" right, both from the bottom corner, not crossing; their start marks stand about 4 px beside the corner's point (two ends spread on a diamond's corner). At the UPPER gateway "same class 2+ times" now leaves 9 px beside "systemic" (4 px in "before") and its start mark stands about 5 px clear of the diamond: not the same as before, as this row first said (round 5's finding; accepted for this task, T-1561); the label whole on its run |
| all after | toolbar, palette, properties panel, Mode badge | ok | ok | ok | untouched by this change |

Read control by control: `ladder-after-focus-1440`, `ladder-after-panel-1440`, `ladder-after-fit-1024`,
`taskgate-before-fit-1920`, `taskgate-after-fit-1920`, `taskgate-after-focus-1440`, `upgrade-after-focus-1024`,
`inception-before-fit-1920`, `inception-after-fit-1920`; and at 2x, exported by `tools/designer.mjs export --png 2`:
the three maps before and after (ladder around step D; task-gate whole; upgrade-process around the gateway). The
other widths of each state are held by the measurement: `_t1456` C1-C3 (in the map's own geometry, which does not
depend on the window width) and the person-sees gate at 1024/1440/1920 (exit 0 on this source).

**Review, round 1 (2026-12-05, `fw reviewer judge T-1459 --criterion 1`, rung 3, revision 41d6cc18a): amber.**
The five flows, the ids, the labels, inception and harvest: met at every width. One finding, and three notes:
1. **`ladder-after-panel-1024.png` cuts the note after its third line** (the tip and the buttons are not in the
   image). True: at 1024 the properties panel is shorter than the Routing section and scrolls; the shot was not
   scrolled, and the table claimed "ok" for a shot nobody had read. Added `ladder-after-panel-note-<w>` (panel
   scrolled to the note; read at 1024: five lines, the tip and the three buttons whole); the table row corrected.
2. Note: in harvest the two flows into the join's left side also changed (8 px apart, were 4). Now named above.
3. Note: in the focus shots at 1024 and 1440 the label "worth codifying → Level D" lay under the sticky lane
   header (scroll position). Focus shots retaken further left; `ladder-*-start-<w>` added (read at 1024).
4. Note: the start marks of the two flows at the gateway's bottom corner stand about 4 px beside the corner's
   point. Named above. (This note first said "the same at the upper gateway before and after": wrong, see round 5.)

**Review, round 2 (2026-12-05, rung 3, revision 8066bdd89): amber.** Everything met except one shot:
`ladder-after-start-1024.png` showed the label as "worth codifying →", its end under the properties panel, so at
1024 no shot showed the label whole; and this section said "read at 1024" of a shot whose cut label I had not
noticed. Retaken 92 px further right: gateway, both flows and the whole label are in the window (read again:
"worth codifying → Level D", x 500-676 of 697). `ladder-*-focus-1024` retaken too, so that step D and its id are
in the window. Since round 2 the id of D stands directly beside D (T-1556, its review of criterion 2), so every
ladder "after" shot was taken again on that source (person-sees gate exit 0 on it).
Read after the retake, each at the width named: `ladder-after-start-1024`, `ladder-after-focus-1024`,
`ladder-after-focus-1440`, `ladder-after-panel-note-1024`.

**Review, round 3 (2026-12-05, rung 3, revision 044f5b32b): the reviewer's report says green; the ledger REFUSED
the verdict.** While the review ran I committed 80ea9d65f under this task (the list of rerouted flows in
`tools/_t1129-optional-select-empty-cdp.mjs`, after the pool's browser run was red on that leg alone): "T-1459 work
changed after reviewed revision … review again". A verdict holds for the revision it read, so nothing may be
committed under a task between `fw reviewer judge` and `fw reviewer verdict apply`. Learning recorded. The report's
two notes (framing, not counted) are acted on before round 4: `upgrade-*-focus-1024` and `taskgate-*-focus-1024`
retaken 70 px further left, so the labels "dry-run" and "stale / focus-drift (T-560/T-1730)" are whole in the
window (read at 1024: both whole).

**Round 4 (revision cc60a46a6): green (V-20261205-b4d2e4a7), applied; then withdrawn by the ledger.** The gate
round at a5aae5d47 was red in core on the pool and here, on the swallowed-failure census (`_t821`): the `catch`
around the route that is tested against the flow's own step had no record and no stated reason. It now calls
`aefRecordFault('edge-groups-natural', err)` (commit d5939192c; one line; nothing drawn differently: 0 faults
recorded on the 24 corpus maps and 13 foreign fixtures after open, Clean layout and its undo). That is a change of
this task's code after the reviewed revision, so the verdict is void and round 5 judges the same shots again. The
census should have been run before the first review: it is a core leg and takes a second.

**Review, round 5 (2026-12-05 late, rung 3, revision 14f6c4b67): amber.** Everything met but one trade the
reviewer named: with the 8 px rule, a flow end that shares a gateway's corner with a hand-routed end is shifted
further along the corner and stands about 5 px clear of the diamond's sloping outline (harvest: the lower flow into
the join's left corner; ladder: the start of "same class 2+ times" at the upper gateway). The two ends are clearly
two now (better); one no longer touches its shape (worse). The reviewer offered a fix or the operator's acceptance,
with a restatement. **Operator, 2026-12-06:** asked to choose between accepting the trade (my recommendation), switching
the rule off on gateways, and the real fix now, answered "proceed as you see fit". Taken as acceptance of the
recommendation: the criterion carries the reviewer's restatement word for word, the two rows above say what the
shots show, and the real fix (draw a shifted end up to the gateway's outline, which also cures the old 4 px gaps)
is T-1561. No code and no shots changed for round 6.

Seen and not this task's: selecting a flow moves flow labels (the selected "worth codifying" label stands above its
run in `ladder-after-panel-*`, under it in `ladder-after-focus-*`); present before this change, on every flow: T-1560.

## RCA

<!-- REQUIRED for bug-class tasks (workflow_type=build with bug-tag, OR title matches
     fix/bug/rca/broken/crash/error/regression/fail/hotfix).
     Non-bug-class tasks may leave this section empty or remove it.

     For bug-class, fill in:
       **Symptom:** what was observed (the user-facing manifestation).
       **Root cause:** the specific structural/logical gap — not "the code was wrong".
       **Why structurally allowed:** what in the framework/code/tooling let this go undetected.
       **Prevention:** what catches the next instance (test/lint/gate/doc/learning) — distinct from the fix itself.

     The completion gate (T-1550, G-019) blocks --status work-completed when
     bug-class AND this section is empty/template-only. Use --skip-rca to bypass (logged).
-->

**Symptom:** five flows in three corpus maps ran through their own source or target. The box hid that part of the
line and the arrowhead, so the flow seemed to stop at the step's edge, or to enter it from the wrong side; one of
them ('worth codifying') came to run over its step's authority marker when T-1556 moved the step.

**Root cause:** every "does this route cut a step" test in the router (`polylineCrossesNodes`,
`countNodeCrossings`) skips the flow's own two ends, because a route must touch them. Nothing else asked whether the
route goes THROUGH them. So three paths led to the same picture: the loop fallback (bars only above or below both
steps) coming down through the target to a far-side end; a stored port facing away from the other step; and stored
bends, which switch off the loop and every check ("hints always win").

**Why structurally allowed:** the crossing checks of the "what a person sees" gate measure a flow against OTHER
steps, labels and flows; a flow against its own step was no check's subject. `_t1456` listed 'dry-run' as KNOWN
(2026-11-20) and counted nothing else of the class; four more flows were in the corpus unseen, one since the map
was first drawn. Found only when another change made one of them touch something that IS measured (the authority
marker, `_t1069`).

**Prevention:** `_t1456` C2 counts every drawn flow's length inside its own source and target shape on all corpus
maps (0; fails on 0.55.0-be.1 with the five); C3 holds that nothing is written and that a stored port applies again.
The KNOWN list is empty. Learning recorded: a check that excludes "its own ends" needs a second check for exactly
those ends.

## Evolution

<!-- REQUIRED for arc-tagged build tasks (tags include arc:*). Captures how
     understanding evolved during build — what was learned that wasn't known at
     filing, what in the original plan no longer fits, what triggered pivots
     or new sub-tasks. Mandatory at slice boundaries (when applicable) and
     before --status work-completed.

     Origin: T-1717 grill Q4 — "the understanding of what we need and want
     evolves with the process of materialisation." Structural counter to §ACD:
     spec-vs-build divergence is logged as soon as it happens, not lost as
     folklore.

     Format (one entry per slice boundary or significant insight):
       ### YYYY-MM-DD — [topic]
       - **What changed:** [what we learned that we didn't know at filing]
       - **Plan impact:** [what in the plan no longer fits]
       - **Triggered:** [new sub-task / pivot / scope cut, with task ID if filed]

     The completion gate (T-1718) blocks --status work-completed when this
     section exists but is empty/template-only. Use --skip-evolution to bypass
     (logged Tier-2). Non-arc tasks may leave this empty.
-->

## Recommendation

<!-- T-2945: same shape as inception.md's block — the gate that reads it
     (audit_inception_recommendation, lib/task-audit.sh:117) is shared, so the
     shape is copied rather than reinvented.

     REQUIRED once this task reaches partial-complete: Agent ACs done, at least
     one `### Human` AC still unticked. `lib/review.sh:205-211` (T-2421) BLOCKS
     `fw task review` emission for build/refactor/test/decommission tasks in that
     state with no substantive block here — the operator would otherwise open
     /review/<id> to a blank Recommendation card and be asked to approve a form.

     Not required while every Human AC is ticked or the task has none: the gate
     only fires on the partial-complete transition. It is here from the start so
     you write it while you still have the evidence, not when the gate refuses.

     Format (the parser wants the `**Recommendation:**` line at the start of a
     line; a leading `-` or `*` bullet is also accepted):
     **Recommendation:** GO / NO-GO / DEFER
     **Rationale:** Why (cite evidence — what shipped, what was proven, what remains)
     **Evidence:**
     - Finding 1
     - Finding 2

     DEFER is for evidence gaps, not confidence gaps (CLAUDE.md §Presenting Work
     for Human Review). If the artefact is complete and you still don't want to
     commit, that is a calibration failure — recommend GO or NO-GO.
-->

## Prototype findings (2026-11-20, not in src)

Diff against src at 5b6dad258: `docs/reports/T-1459-prototype/prototype.diff`. Three parts: (1) `ownBoxCrossings`
counted in the loop fallback's trigger and in `routeAvoidingWithPorts`'s score; (2) in that router, ending on a side
where a flow of the other direction sits costs two bends (its anchors are the side's centre, unspread); (3) a re-entry
guard. Measured on all 340 drawn corpus flows:
- (1) alone fixes 'dry-run' (one clean L, inside its lane) and task-gate 'agent remediates' (it too ran up through its
  own target), but the fallback anchored 'agent remediates' on the exact point where Create task's outgoing flow
  starts (two arrows on one point) -> (2).
- (2) as first written asked `buildEdgeGroups()` from inside the router; building the groups routes every flow, which
  can land in the router: the work multiplied without end (a renderer at 100% CPU for 10 min; two measurements
  "timed out" before this was seen). (3) a re-entry flag fixes the hang: 7 of 340 flows change, 'agent remediates'
  enters from above, no own-box pass.
- Still wrong: session-capture, 'nothing uncaptured' is MISSING from Triage observation inbox's N group in the
  prototype (present in src), so e6 is alone in the group and lands on the centre point, on the arrowhead (0.0 px).
  Cause not found; first suspect is the re-entry flag's try/finally around the grouping loop. Next attempt starts there.

**2026-12-05: built, by another design than the prototype.** Why now: T-1556 (stack spacing) moved step D of
error-escalation-ladder 18 px down, and its incoming flow 'worth codifying', which had always been drawn through D's
box, came to run 9 px above D's top edge and over its authority marker (`_t1069` M1/M2 red on the pool and here).
- **Measured first (all 24 corpus maps, drawn paths):** five flows run through their own step, by three causes:
  1. a loop that passes over the target and comes down through it to a far-side end: upgrade-process 'dry-run',
     task-gate 'agent remediates' (the two the prototype knew);
  2. a stored port that faces away from the other step: error-escalation-ladder 'defer' (source pinned N, the end
     event below), task-gate's unnamed flow Log Tier-2 bypass -> Allow (target pinned S, the loop above);
  3. a stored port plus stored bends from an older arrangement: 'worth codifying' (target pinned S; stored bends
     switch every safety off in the router, "hints always win").
  The prototype's design (count own-box crossings in the loop fallback) reaches cause 1 only.
- **Design:** one rule before routing, like the T-1090 L sides: when a flow's route on its own sides passes through
  its own source or target (`ownBoxCrossings`, measured against the shape, not its bounding box), it is DRAWN on the
  pair of sides whose plain route passes through no step at all (`ownBoxFreeSides`: inside the lanes it connects,
  then fewest bends, then fewest sides changed, then a pinned side kept, then shortest). The choice is made once, in
  `buildEdgeGroups`, and cached with the side groups (`_edgeOwnSides`), so the spread, the id caption's "flow at
  bottom centre" rule and the authority marker all see the sides that are drawn. Stored ports and bends stay in the
  document and take effect again when the steps stand so that their route is clean. No pair clean: drawn as before.
- **Rejected:** keeping a pinned side at any price ('defer' would loop round its gateway with four bends and cross
  two flows); "fewest sides changed" first ('dry-run' would stay outside its lane, landing on the target's top).
- **Found on the way, same side of step D:** an end with stored bends stays on the side's centre but took a place in
  the even spread, so an automatic end beside it landed 4 px away (two arrowheads read as one). Automatic ends now
  keep a full pitch (8 px) from a hand-routed end. Seven corpus flows move by 4 px for that.
- **Counts:** before/after of every drawn corpus flow (365 incl. the three T-1556 fixtures): 12 change for the own-box
  rule (the 5 flows and 7 neighbours whose side they left or joined), 7 more for the spread rule; none bent that was
  straight, no new lane exit (`_t1456` C1: L 0, S 0), `_t1069` M1/M2 0.
- **Guard:** `_t1456` leg C2 (0 of 340 flows through their own step; 0.55.0-be.1 fails it with the 5 flows); the
  KNOWN entry for 'dry-run' is removed.
- **Corrected while measuring (same day):**
  1. The own-step test first read the RAW route, which carries a 22 px stub at each end: between two steps 9 px apart
     (Greenfield: 'Open Order' above 'Open VO') the stubs reach into each other's box although the drawn line is one
     straight 9 px segment, and two straight flows were bent into U-turns. The test now reads the route as drawn
     (`simplifyRoutedPolyline`) and counts length inside the shape (over 2 px).
  2. Two ends leaving one side on the same line were ordered by their ids. On the ladder gateway's bottom side that
     put 'worth codifying' left of 'defer' and they crossed. `turnTie` orders such ends by where they turn. It also
     removes four crossings that were in the corpus before (inception-lifecycle 3, harvest-pipeline 1).
- **Counts, final (designer at the last commit vs now, all drawn flows):** 18 of 340 corpus flows change (ladder 3,
  task-gate 6, upgrade-process 2, harvest-pipeline 3, inception-lifecycle 2, assumption-validation 1,
  tier0-escalation 1), 0 in the Greenfield fixture. Steps cut by a flow: none new. Straight flows bent: none.
  Flow-over-flow crossings on the corpus: 13 before, 11 after (4 gone; 2 new, both 'agent remediates' in task-gate
  crossing 'no active task' and 'captured / completed' on its way down: before, it ran ON the 're-issue' line and
  through its target instead).
- **Positions:** no corpus map moves (`tools/_t1556-corpus-positions.py --check`: all at Clean's positions).
- **Not built:** routing a pinned side round the step when no room is left for it (the ladder's step D has 10 px to
  the end event under it; a bottom entry needs a 22 px stub). The flow is drawn on a clean side and the panel says so.

## Decisions

<!-- Record decisions ONLY when choosing between alternatives.
     Skip for tasks with no meaningful choices.
     Format:
     ### [date] — [topic]
     - **Chose:** [what was decided]
     - **Why:** [rationale]
     - **Rejected:** [alternatives and why not]
-->

## Decision

<!-- Filled at completion of inception tasks via:
     fw inception decide T-XXX go|no-go|defer --rationale "..."

     For non-inception tasks this section is ignored. Kept in template
     so `fw inception decide` (lib/inception.sh) finds the anchor heading
     without auto-creating; T-1832 added auto-create as fallback for
     legacy tasks lacking this section. -->

## Updates

### 2026-11-20T09:44:24Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1459-routing-a-flow-into-a-steps-far-side-is-.md
- **Context:** Initial task creation

### 2026-11-20T11:02:36Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-06T13:23:10Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-00b1c576
- **Timestamp:** 2026-12-06T13:23:51Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 1

**Per-AC findings:**

- **AC#4 (Agent)** — `bash tools/person-sees-gate.sh` exits 0 and the browser tier is green. (Gate exit 0 on the source with the
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: `bash tools/person-sees-gate.sh` exits 0 and the browser tier is green. (Gate exit 0 on the source with the`
