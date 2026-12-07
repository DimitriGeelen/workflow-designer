---
id: T-1559
name: "The id under a step at the bottom of a lane stands on or over the lane's line:
  lane fit leaves a step 12 px, its id needs 15 (inception-lifecycle agt_1_file, agt_2_conduct:
  3 px over)"
description: >
  Found on T-1556's review (finding 2) and measured 2026-12-05: Clean layout's lane
  fit (compactLanesFit, T-125) and the import-time grow (T-315) share one occupancy
  rule (laneBotOf): a task occupies its box, an event or gateway its box plus an 18
  px name line, plus a 12 px margin (LANE_FIT_MARGIN). The id under a task reaches
  about 14.5 px below its box, so the id of the lowest task in a lane stands on the
  lane's bottom line or over it. In the committed inception-lifecycle: agt_1_file
  and agt_2_conduct 3 px over their lane's line, frw_end_defer touching it. nodeVisualBottom()
  already says a task's visual bottom is box + 16; the lane fit does not use it. T-1556
  gave STACKED steps their room in the lane fit (the steps it moves); this task is
  every other step. Not done there because it is broad: counting the id line for every
  task changes lane heights on about 20 of 24 corpus maps at the next Clean layout
  (measured with +5: most lanes +2 to +10 px, context-memory's middle lane +30 where
  the row grid takes one more line), and the import-time grow shares the rule, so
  what a plain open-and-save writes can change (byte-identity goldens). To do: the
  rule, measured on the corpus and the third-party goldens; a leg that holds every
  id clear of its lane's line; the corpus re-positioned in its own commit.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, render, bug]
components: [src/aef-workflow-designer.html, tests/run-bridge-tests.sh, tools/_t1559-ids-off-lane-lines-cdp.mjs]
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
created: 2026-12-05T16:18:42Z
last_update: 2026-12-07T16:58:22Z
date_finished: 2026-12-07T16:58:22Z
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
  - ts: '2026-12-07T08:17:04Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 2
      F2: 0
      F4: 2
      F3: 0
      F1: 2
    rationale: 'D1=1 (body:fix-without-learning); D2=0 (no-signal); D3=0 (no-signal);
      D4=0 (no-signal); F-RECALL=2 (body:lightly-promoted); F2=0 (no-signal); F4=2
      (basis: task body — no hypothesis, so this score has no claim to be wrong about,L1:keyword=lane);
      F3=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal); F1=2 (basis: task body — no hypothesis, so this score
      has no claim to be wrong about,L2:keyword=import)'
    rubric_sha: e4a00f38e801
---

# T-1559: The id under a step at the bottom of a lane stands on or over the lane's line: lane fit leaves a step 12 px, its id needs 15 (inception-lifecycle agt_1_file, agt_2_conduct: 3 px over)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** see the description (T-1556 review round 1, finding 2).
**A neighbouring case, found 2026-12-05 (T-1556, T-1459):** Clean layout leaves the LAST step of a stack only 10 px
above a neighbour that is not part of the stack (error-escalation-ladder: step D above the "defer" end event), less
than the id's 14.5 px. Holding the stack back until it clears that neighbour was tried and left the whole stack
cramped (the stack has no way to push a neighbour down), so the id is now drawn beside its step there (the caption
rule of T-1556, `clearLabelsOfFlows`). If this task gives the lane fit an id's room for every step, the same room
toward a neighbour below belongs to it: then that id can stand under its step again.

**Prototype, 2026-12-06 (operator asked for all four pre-cut items; NOT in src, kept in
`docs/reports/T-1559-prototype/t1559.patch`, against src at T-1558's first commit):** a DRAWING rule instead of the
lane-fit change. In `clearLabelsOfFlows` a task's id over its lane's line (or an event's / gateway's name block that
runs past it) counts as crossed, so the caption moves to a clear place beside its step (the places T-1556 added),
and no lane grows. Measured on the corpus and Greenfield's fixtures: ids on or over a lane line 29 -> 1 (the one left,
promotion-pipeline frw_6_generate, only touches the lane's top line). Texts moved: 28 ids, 4 event names (git-commit-
flow and session-capture start events: name block moved above / re-wrapped), and as a consequence the pool no longer
bulges below the last lane for such an id: in 11 maps that lane's vertical label and the "add lane" strip move up
3.5-7 px, and on 2 maps (error-escalation-ladder, release-pipeline) the last lane's long label is shortened by a few
more characters. Positions and saved bytes: unchanged (drawing only). Shots before/after at 1024/1440/1920 in
`docs/reports/T-1559-evidence/` (taken with the patch applied; not yet read). Next: read the shots, especially the two
event names and the shortened lane labels, decide whether the label shortening is acceptable or the lane label
should be fitted to the lane rather than to the pool's bulge, then criteria, harness leg, review, gates.

**Problem / hypothesis:** the caption pass (`clearLabelsOfFlows`) only counts a caption as misplaced when it leaves its
lane by more than 1 px or crosses a flow or a box; an id that a lane's line runs through (the lowest task in a lane, 2-3
px over) passes that test, so it stays where the line cuts it.

**Goal:** no step's id (and no event's or gateway's name block) is cut by its lane's line in the opening state of any map.

**Expected outcome:** such a caption is drawn at a clear place beside its step; no lane grows, no position or saved
byte changes.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] A harness leg (`tools/_t1559-ids-off-lane-lines-cdp.mjs`, wired in `tests/run-bridge-tests.sh`) opens every corpus map and Greenfield fixture and finds no task id, and no event or gateway name block, that its lane's top or bottom line runs through (more than half a pixel into the text), except the ones it names with a reason; it also finds that a caption it moved does not now cross another lane line, a flow or a box
- [x] Positions and saved bytes are unchanged: the byte-identity legs (`_t358`, `_t1129`) and the corpus position check pass with no re-record
- [x] The person-sees gate (`bash tools/person-sees-gate.sh`) exits 0 with the change
- [x] Both gate tiers green (`bash tools/pool/round.sh`) and the change pushed (browser green at d14583f24 with T-1566; core green at 5625b07c8, here alone, the pool gave no result; pushed 9963c821b..5625b07c8)

### Human
- [x] [REVIEW] The moved captions read well at 1024, 1440 and 1920
  **Judged by:** the independent reviewer (`fw reviewer judge T-1559 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. Open the screenshots in `docs/reports/T-1559-evidence/`: `<map>-{before,after}-1024-<node id>.png` (1024 wide at 100 % zoom, centred on that step; legible) and `<map>-{before,after}-{1024,1440,1920}.png` (Fit whole diagram). Maps: gitcommit, session, inception, ladder, healing, release, crosshost, promotion. Before = src without the rule, after = with it.
  2. For each caption that moved (an id beside a task, an event's or gateway's name with its id): is it at its own step, legible, and clear of every line, flow, arrowhead and box, and does every flow label stay beside its flow? Round 1's findings: release "gh CLI available?" (id on its diamond), promotion "≥3 applications?" (midway between diamonds; "already promoted" driven off its flow), cross-host "missing flag" (driven off its flow).
  3. Five captions have no clear place and keep their old drawing on purpose (a lane line through them): session-capture's start event; the first-lane gateway names of cross-host-dispatch ("All required flags present?"), promotion-pipeline ("≥3 applications?", "≥3 apps & not already promoted?") and release-pipeline ("gh CLI available?"). They need room, not another place (T-1564). Is keeping them better than each alternative round 1 rejected?
  4. error-escalation-ladder's last lane label "(HE…" becoming "(H…" was judged acceptable in round 1.
  **Expected:** every moved caption is clearly its own step's, nothing it moved to is cut or crowded, and no lane label lost words that matter
  **If not:** name the map, width and caption; it goes back to the drawing rule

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
  **Reviewer verdict:** green V-20261207-c88d9eba — reviewer-judge-t-1559-r3-99db6cb5abc8:reviewer (rung rung-3-termlink-single-reviewer), digest b63b22aa42a1; dispatch judge-t-1559-r3-99db6cb5abc8; evidence: .context/reviews/evidence/T-1559/AC1-judge-t-1559-r3-99db6cb5abc8.md, .context/reviews/evidence/T-1559/release-gates-after-1920-crop-judge-t-1559-r3-99db6cb5abc8.png, .context/reviews/evidence/T-1559/release-gates-before-1920-crop-judge-t-1559-r3-99db6cb5abc8.png, .context/reviews/evidence/T-1559/promotion-after-1024-n_dup_gate-judge-t-1559-r3-99db6cb5abc8.png, .context/reviews/evidence/T-1559/crosshost-after-1024-n_valid_gate-judge-t-1559-r3-99db6cb5abc8.png, .context/reviews/evidence/T-1559/session-after-1024-n_start-judge-t-1559-r3-99db6cb5abc8.png; ledger .context/reviews/verdicts.jsonl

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
node tools/_t1559-ids-off-lane-lines-cdp.mjs > /tmp/.t1559.out 2>&1 && grep -q 'T-1559: PASS' /tmp/.t1559.out
grep -q '_t1559-ids-off-lane-lines' tests/run-bridge-tests.sh

## Visual Verification

Shots (round 2, the final rule): `docs/reports/T-1559-evidence/<map>-{before,after}-{1024,1440,1920}.png` (Fit whole
diagram, the whole map) and `<map>-{before,after}-1024-<node id>.png` (1024 wide at 100 % zoom, scrolled to that step:
Fit at 1024 draws every caption too small to read, review round 1 finding 4), made by
`node docs/reports/T-1559-evidence/shots.mjs`. Before = src without the rule. Read 2026-12-07: the 1024 caption shots
side by side per map, the 1920 Fit shots as before/after crops of the region that differs, the 1440 Fit view for the
toolbar and panels. Person-sees gate on the final src: exit 0 (label-clearance 0 errors; leg 7 first caught
"Commits since tag > 0?" on the "> 0" arrowhead, fixed by 3 px more room beside a gateway's side corner).

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| git-commit-flow opened | start event name + id | ok | ok | ok | one line above the event, clear of the lane line and agt_1_parse |
| git-commit-flow opened | hum_2_reminder id | ok | ok | ok | beside its box, off the lane line |
| session-capture opened | start event name + id | ok | ok | ok | unchanged on purpose: no clear place (KNOWN, T-1564) |
| session-capture opened | frw_1_capture, frw_2_triage ids | ok | ok | ok | beside their boxes |
| healing-loop opened | agt_1..4 ids | ok | ok | ok | beside their boxes |
| release-pipeline opened | "Commits since tag > 0?" | ok | ok | ok | above-right of its diamond, clear of the "> 0" head and label |
| release-pipeline opened | "--dry-run?", "Any v* tag?" | ok | ok | ok | below-right of the diamond; flow labels stay beside their flows |
| release-pipeline opened | "gh CLI available?" | ok | ok | ok | unchanged on purpose: no clear place (KNOWN, T-1564; round 1: its id ran into the diamond) |
| release-pipeline opened | ext_1, ext_2 ids | ok | ok | ok | beside their boxes |
| cross-host-dispatch opened | "All required flags present?" | ok | ok | ok | unchanged on purpose: no clear place (KNOWN, T-1564; round 1: "missing flag" was driven off its flow) |
| cross-host-dispatch opened | ext_1_remote id | ok | ok | ok | beside its box |
| promotion-pipeline opened | "Already promoted?" | ok | ok | ok | below-right of its diamond; "already promoted" stays beside its flow |
| promotion-pipeline opened | "≥3 applications?", "≥3 apps & not already promoted?" | ok | ok | ok | unchanged on purpose: no clear place (KNOWN, T-1564; round 1: midway between two diamonds) |
| promotion-pipeline opened | hum_1_human id | ok | ok | ok | beside its box |
| inception-lifecycle opened | agt_1_file, agt_2_conduct ids | ok | ok | ok | beside their boxes (the task's trigger) |
| error-escalation-ladder opened | frw_1_code id; last lane label | ok | ok | ok | id beside its box; label one more character elided ("(H…"), lane draws shorter (round 1: acceptable) |
| all | toolbar, panels | ok | ok | ok | unchanged |

## RCA

**Symptom:** the id of the lowest task in a lane (and some event or gateway names) stood on or over the lane's line.
**Root cause:** the caption pass counted a caption as misplaced only when a flow, a box or another label crossed it; a
lane line through it cost 3 (leaving the lane), so it stayed, and a caption pushed off its place by flows settled on a
lane line because that was cheapest.
**Why structurally allowed:** no harness measured captions against lane lines; label-clearance measured flows and boxes.
**Prevention:** leg `_t1559-ids-off-lane-lines-cdp` (browser tier) holds every caption off the lane lines on the corpus
and Greenfield's fixtures, every moved caption clear, positions unchanged.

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

### 2026-12-05T16:18:42Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1559-the-id-under-a-step-at-the-bottom-of-a-l.md
- **Context:** Initial task creation

### 2026-12-07T08:17:02Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-07T16:58:22Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-6355346f
- **Timestamp:** 2026-12-07T16:58:42Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#3 (Agent)** — The person-sees gate (`bash tools/person-sees-gate.sh`) exits 0 with the change
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: The person-sees gate (`bash tools/person-sees-gate.sh`) exits 0 with the change`
- **AC#4 (Agent)** — Both gate tiers green (`bash tools/pool/round.sh`) and the change pushed (browser green at d14583f24 with T-1566; core green at 5625b07c8, here alone, the pool gave no result; pushed 9963c821b..5625b0
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/pool/round.sh in: Both gate tiers green (`bash tools/pool/round.sh`) and the change pushed (browser green at d14583f24 with T-1566; core green at 5625b07c8, here alone,`
