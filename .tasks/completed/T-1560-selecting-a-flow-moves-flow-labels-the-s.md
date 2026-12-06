---
id: T-1560
name: "Selecting a flow moves flow labels: the selection redraw places them without
  the clearance pass"
description: >
  Found while taking T-1459's screenshots (2026-12-05), present at 27abaa770 too.
  error-escalation-ladder: clicking the flow 'same class 2+ times' (onEdgeClick) moves
  the label 'worth codifying -> Level D' (x 704.9 to 606.2 at the last release; y
  373.1 to 354.1 now), moves 'suggestion menu -> agent decides' (548,180 to 518,160),
  and the two-line label 'auto-trigger diagnose' is no longer found under its text.
  Hypothesis: onEdgeClick redraws the flows (renderEdges) without the label clearance
  passes that renderAll runs after them (clearLabelsOfFlows, clearFlowLabels), so
  every label the clearance had moved jumps back to its first place while a flow is
  selected, and can lie on a line or another label. Expected: selecting a flow changes
  nothing but the selection's own marks. Measure first over the corpus: how many labels
  move on a selection.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: []
components: [src/aef-workflow-designer.html, tests/run-bridge-tests.sh]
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
created: 2026-12-05T20:32:25Z
last_update: 2026-12-06T16:16:27Z
date_finished: 2026-12-06T16:16:27Z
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
  - ts: '2026-12-06T15:16:12Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 0
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 0
      F3: 0
      F1: 0
    rationale: 'D1=0 (no-signal); D2=0 (no-signal); D3=0 (no-signal); D4=0 (no-signal);
      F-RECALL=0 (no-signal); F2=0 (no-signal); F4=0 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L0: no signal); F3=0 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L0: no signal);
      F1=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1560: Selecting a flow moves flow labels: the selection redraw places them without the clearance pass

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** found while taking T-1459's screenshots (2026-12-05); the operator asked to fix it before
the 0.55.0-be.2 cut (2026-12-06, "2 all").

**Problem / hypothesis (measured 2026-12-06):** clicking each flow in turn on the 24 corpus maps: on 19 maps EVERY
selection moves at least one label (1 to 12 labels per click; verification-gate 12). Cause, read in the code:
`onEdgeClick` calls `renderEdges()` and `renderProperties()` only. The passes that place flow labels and move
names and ids off flows (`adjustEdgeLabelPlacements`, `clearLabelsOfFlows`, `clearFlowLabels`, ...) run at the end
of `renderNodes()`, so a flows-only redraw puts every flow label back at its first place, where the clearance had
moved it off a line or another label. 25 other call sites redraw flows only (edits in the panel, drags).

**Goal:** selecting a flow, or any redraw that changes nothing on the map, changes no label's place.

**Expected outcome:** clicking a flow marks it selected and moves nothing else; labels stand where they stood.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] (`_t1560` K1: 0 of 363 selections on 26 maps, both Greenfield fixtures included) On all 24 corpus maps and the Greenfield fixture, selecting each flow in turn leaves every flow label, name and id where it was (0 of 340 selections move a label; 19 of 24 maps today)
- [x] (22 call sites now call `renderEdgesSettled()`: the six routing settings, the panel's label and routing edits, open details, the phase settings, node and flow clicks, waypoint removal, adding a flow, instance selection; the two left as they were are the mousemove frames of a node drag and a flow drag, which end in `renderAll()` on mouseup) The other places that redraw flows only are each either the same fix or named with why not (a drag in progress may redraw flows alone for speed; when the drag ends, labels are settled)
- [x] (`_t1560-select-moves-nothing-cdp`; gate exit 0; browser and core green on the pool and here at 69ef241cd; pushed 2026-12-06) A browser leg holds it and fails on 0.55.0-be.1; the person-sees gate exits 0; browser and core green on the pool and here before the push

### Human
- [x] [REVIEW] Selecting a flow leaves every label where it was, and the one id that now stands elsewhere on opening reads well
  **Judged by:** the independent reviewer (`fw reviewer judge T-1560 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1560-evidence/` open, for each width (1024, 1440, 1920): `verification-before-open-<w>`, `verification-before-selected-<w>`, `verification-after-open-<w>`, `verification-after-selected-<w>`. All four show verification-gate at the opening zoom, scrolled to the gateway "Agent ACs all checked? (P-010)"; "selected" is the same map after one click on the flow from the start event to the first gateway (it is drawn highlighted). "before" is the designer before this change, "after" the designer now
  2. Between `verification-before-open` and `verification-before-selected`: flow labels have moved, several onto lines or onto each other (that is the defect)
  3. Between `verification-after-open` and `verification-after-selected`: no label, name or id has moved; the only differences are the selected flow's highlight, its handles, and the properties panel
  4. `notes-before-open-<w>` / `notes-after-open-<w>` (Greenfield's notes sample as it opens, scrolled to "Opportunity / Solution – Product"): in "after" the note's dotted line runs straight up to the step's bottom edge, and the id tac_1_opportunity stands under the step just left of that line (its right end about 16 px left of the line), whole, overhanging the step's left edge a little; in "before" the id stood left of the step's lower corner and the line ended slanted. "after" is what the designer now shows on every render, opening included
  **Not judged here:** where the flow labels stand as such (the placement rules are unchanged: only that a click no longer moves them); a label cut by the window's edge or the sticky lane header
  **Expected:** in every "after" pair nothing but the selection's own marks differs; the id in `notes-after-open` is whole and clearly its step's
  **If not:** name the screenshot and the label that moved or reads badly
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
  **Reviewer verdict:** green V-20261206-e0312964 — reviewer-judge-t-1560-r3-beb700d63327:reviewer (rung rung-3-termlink-single-reviewer), digest b9b8db5a9043; dispatch judge-t-1560-r3-beb700d63327; evidence: .context/reviews/evidence/T-1560/AC1-judge-t-1560-r3-beb700d63327.md, .context/reviews/evidence/T-1560/verification-before-open-1440-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/verification-before-selected-1440-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/verification-after-open-1440-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/verification-after-selected-1440-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/verification-after-selected-1024-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/notes-after-open-1440-judge-t-1560-r3-beb700d63327.png, .context/reviews/evidence/T-1560/notes-before-open-1440-judge-t-1560-r3-beb700d63327.png; ledger .context/reviews/verdicts.jsonl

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
grep -q "function renderEdgesSettled" src/aef-workflow-designer.html
grep -q "_t1560-select-moves-nothing-cdp" tests/run-bridge-tests.sh
test -f docs/reports/T-1560-evidence/verification-after-selected-1440.png
node tools/_t1560-select-moves-nothing-cdp.mjs > /tmp/.t1560.out 2>&1 && grep -q "all legs passed" /tmp/.t1560.out

## Visual Verification

Screenshots in `docs/reports/T-1560-evidence/`, each at 1024, 1440 and 1920. "before" is the designer before this
change (with T-1557), "after" the designer now; each shot in a fresh page with empty storage.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| verification before-selected | flow labels around "Agent ACs all checked?" | overlap | overlap | overlap | after one click: "agent-owned", "sovereignty bypassed (Tier-2)" and "human authorises" stand on one line on top of each other; "human-owned" on a line; "verify cmd exit 0" over the next gateway |
| verification after-open | the same labels | ok | ok | ok | each on its own flow, clear of lines and of each other |
| verification after-selected | the same labels | ok | ok | ok | exactly as in after-open; the selected flow highlighted with its handles; the properties panel shows the flow (Label, Condition, Routing) |
| notes before-open | id tac_1_opportunity | ok | ok | ok | left of the step's lower corner, the note's line at the step's bottom centre |
| notes after-open | id tac_1_opportunity, the note's line | ok | ok | ok | the line runs straight up to the step's bottom edge (x 636); the id under the step, its right end at 620, left of the line, whole |

**Review, round 1 (2026-12-06, rung 3): amber.** Steps 1-3 met (0 changed pixels outside the selected flow in every
"after" pair). Step 4 did not match the shot: the id was not centred (I had written "centred" without measuring) and
the note's line ended ON the id, not on the step. Cause: `fitNoteEnds` wrote the line only when it moved an end, so a
line kept the end an earlier pass (in `renderNotes`, before this render's captions exist) had slid against other
captions. It now writes the line every time from its drawn form plus this pass's moves: the line is straight to the
step's bottom, clear of the id. Step 4 and the row above now say what is drawn (measured: line x 636, id 525-620).
`_t1447` and `_t1560` green on this source.
| all after | toolbar, palette, panel, notices, Mode badge | ok | ok | ok | unchanged by this task |

Read, each at the width named: `verification-before-selected-1440`, `verification-after-selected-1440`,
`verification-after-open-1440`, `verification-after-selected-1024`, `verification-after-selected-1920`,
`notes-after-open-1440`; the notes pair also at 2x before/after in the scratchpad. Held at every width by
`_t1560` K1-K3, which reads the map's own coordinates.

**Measured:** text positions at opening on the 24 corpus maps, both Greenfield fixtures and the 11 third-party
fixtures, before and after: 1 of 2060 texts moves (the id above). Person-sees gate exit 0.

## RCA

**Symptom:** a click on a flow moved other flow labels, often onto lines or onto each other (19 of 24 corpus maps,
every click; up to 12 labels on verification-gate). Found while taking T-1459's screenshots.

**Root cause:** the label passes (place flow labels, move names and ids off flows) read the drawn flows and run at the
end of `renderNodes()`. 24 places redrew the flows alone (`renderEdges()`), which recreates every flow label at its
first place and never runs the passes. Second, smaller: a note's line was read as `fitNoteEnds` had last slid it
against the previous render's captions, so the first render of a map with notes differed from the next.

**Why structurally allowed:** every "what a person sees" check measures the map as opened. None clicked anything
and measured again, so a redraw path that skips a pass was invisible to all of them.

**Prevention:** `_t1560` clicks every flow on 26 maps and compares every label; it also compares the opening render
with a later full render, and a routing setting set to its own value. 0.55.0-be.1 fails K1 and K3. Learning recorded.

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

### 2026-12-05T20:32:25Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1560-selecting-a-flow-moves-flow-labels-the-s.md
- **Context:** Initial task creation

### 2026-12-06T15:16:12Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-06T16:16:27Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-538c32bb
- **Timestamp:** 2026-12-06T16:16:50Z
- **Catalogue:** v1.3-seed
- **Overall:** PASS
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** none
