---
id: T-1557
name: "A foreign step's (task) tag is covered by the box above it (Greenfield sample:
  nov_1_open, nov_2_verkooporder)"
description: >
  Split from T-1556 (2026-12-05; one bug, one task). The tag the designer draws 5
  px above a step whose type comes from another tool (.node-foreign-tag, '(task)')
  is partly covered in tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn for nov_1_open
  and nov_2_verkooporder: the boxes of tac_6_open and tac_7_order sit right above
  them. On screen and in every export (docs/reports/T-1554-evidence/greenfield-*.png).
  Another cause than T-1556's (Clean layout's stack gap): these positions are the
  other tool's, and on open the designer says '3 nodes were drawn outside their declared
  lane — moved back into place', so its own lane correction may have put the upper
  boxes there. To measure: the file's positions against where the designer draws the
  four boxes; which of them the lane correction moved; then fix where it is (the correction
  leaves room for what is drawn above the step below, or the tag moves, or a notice
  names the covered tags). Operator, 2026-12-05: covered labels are not accepted;
  the next cut waits for T-1556 and this task. T-1556 adds the gate leg that measures
  tags against other steps' boxes.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, render, bug]
components: [src/aef-workflow-designer.html, tests/run-bridge-tests.sh, tools/_t1556-stack-room-cdp.mjs]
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
created: 2026-12-05T14:58:21Z
last_update: 2026-12-06T14:59:05Z
date_finished: 2026-12-06T14:59:05Z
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
  - ts: '2026-12-06T13:27:49Z'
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

# T-1557: A foreign step's (task) tag is covered by the box above it (Greenfield sample: nov_1_open, nov_2_verkooporder)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** split from T-1556 (2026-12-05). In Greenfield's sample
(tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn) the type tags "⟨task⟩" of "Open VO (verkooporder)" and
"Verkooporder compleet" lie under the boxes of "Open Order" and "Order compleet", on screen and in every export
(docs/reports/T-1554-evidence/greenfield-*.png). Operator, 2026-12-05: covered labels are not accepted; the next cut
waits for T-1556 and this task.

**Problem / hypothesis (measured 2026-12-05):** the designer makes the collision itself, on open.
- **The file:** four lanes, each 170 high (Salesforce 60-230, Tacton 230-400, Novis 400-570, NAV 570-740). "Open Order"
  (Tacton) at y 282-348, "Open VO" (Novis) at y 452-518: 104 px apart.
- **The designer after open:** every lane is 130 high (tops 62, 192, 322, 452): it does not keep another tool's lane
  outlines (its notice says so: "the file's original pool and lane outlines are NOT kept"). "Open Order" keeps y 282
  and now ends at 346, 24 px BELOW its own lane's bottom (322). "Open VO" is one of the "3 nodes … drawn outside their
  declared lane — moved back into place": to y 355, 9 px under "Open Order". Its tag (drawn 5 px above the box) is
  under that box.
- So two things are wrong on open: a step left hanging over its lane's bottom edge, and a step moved "back into its
  lane" onto the space of the one above. One Clean layout cures both on this map (`_t1556-stack-room-cdp` S6: two
  covered tags as opened, none after), and the designer offers it ("This map could use Clean layout"). But a person who
  opens and exports sees the collision.

**Goal:** a map from another tool opens with its steps inside their lanes and nothing drawn on top of anything it was
clear of in the file.

**Expected outcome (to settle in the build):** either the lanes take their heights from the file when it gives them
(then nothing needs moving: the simplest reading of "open what the file says"), or the correction that moves steps
back also leaves room for what is drawn around the steps it moves and the ones it moves them next to. Measure both
on the Greenfield sample and the third-party fixtures; watch what a save then writes (T-1507-class: nothing of the
file lost). Then Greenfield's sample joins the person-sees gate's corpus, where label-clearance leg 8 holds it.

**Measured 2026-12-05 evening (a prototype in the scratchpad, nothing in src): lanes take their height from the
file's own lane outline when it gives one.** The import reads every shape's `dc:Bounds` (`diBounds`), the lanes'
too, but a lane's height came only from `aef:laneMeta`, else 130. One line changed in the prototype: no laneMeta
height and a lane outline in the file, then that outline's height. Opened in the designer as it is and in the
prototype:

| file | lanes now | lanes with the file's heights | steps moved "back into their lane" | steps outside their lane | ids or tags under another step |
|------|-----------|-------------------------------|------------------------------------|--------------------------|--------------------------------|
| greenfield/ws-otb-fasen-voorbeeld | 130 x 4 | 170 x 4 | 3 -> 0 | 8 -> 0 | 2 -> 0 |
| greenfield/nooteboom-…-with-notes | 130 x 4 | 170 x 4 | 3 -> 0 | 7 -> 0 | 2 -> 0 |
| third-party/kitchen-sink | 1050, 401 (grown) | 1160, 340 | 5 -> 0 | 2 -> 0 | 2 -> 1 (the one left is a start event's id under a step, in both) |
| third-party/caseagile-local-ns | 130, 245 (grown) | 402, 420 | 11 -> 0 | 0 -> 0 | 0 -> 0 |
| t1119 collaboration, t1327 nested lanes, t1386 nested with lane | unchanged | unchanged (no lane outline, or the same) | same | same | same |

So the first reading of "open what the file says" holds on every foreign fixture: nothing is moved, nothing hangs
over a lane's edge, both Greenfield tags are clear. What it changes besides: the saved bytes of the third-party
goldens (lane heights and the positions that are no longer "moved back"), to be re-recorded deliberately and alone;
and a file whose pool starts far from the designer's own lane top still goes through today's correction (not
measured yet: no fixture has that).

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] (`_t1557` L1, L6) On import, a lane that has no `aef:laneMeta` height and has an outline in the file (`BPMNShape` with `dc:Bounds`) takes that outline's height; a lane with a laneMeta height keeps it; a lane with neither is 130 as before.
- [x] (`_t1557` L2, L4; browser leg `_t1557-foreign-lanes-cdp`; 0.55.0-be.1 fails L1, L2, L4, L5, L7) Both Greenfield fixtures open with no step "moved back into its lane", no step outside its lane (box by box), and no id or type tag under another step's box; a browser leg holds it and fails on 0.55.0-be.1.
- [x] (the table under Context; every corpus map has a laneMeta height on every lane, counted) Every foreign fixture measured before and after (lanes, steps moved, steps outside, covered captions); the corpus maps (all carry laneMeta heights) are unchanged, measured.
- [x] (two third-party goldens re-recorded alone; four byte-identity legs set aside exactly the measured lines, `tools/_t1557-reopened-mask.mjs`; `_t1507` green) Saved bytes: goldens that change because of the lane heights are re-recorded deliberately, in a commit of their own with the reason; nothing of a foreign file is lost on save (T-1507's census stays green).
- [x] (`_t1557` L4: 0 steps outside their lane, 7 before) T-1460's case (steps hanging over a lane's border on this fixture) is measured gone, and T-1460 says so.
- [x] (gate exit 0; census 0 findings; browser green on the pool before the review, then browser and core green on the pool and here at d11fd7e83; pushed 2026-12-06) `bash tools/person-sees-gate.sh` exits 0; the swallowed-failure census and the browser tier are green BEFORE the review; screenshots of Greenfield's sample before and after at 1024/1440/1920, each read at its width, in `## Visual Verification`; release notes say it.
- [x] (green on the first round, V-20261206-48bda449) An independent reviewer judged the screenshots green (`fw reviewer judge T-1557`), every change committed before the dispatch, nothing committed under this task until the verdict is applied.

### Human
- [x] [REVIEW] A map from another tool opens with every step inside its lane and every type tag and id readable
  **Judged by:** the independent reviewer (`fw reviewer judge T-1557 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1557-evidence/` open, for each width (1024, 1440, 1920): `greenfield-before-focus-<w>.png` and `greenfield-after-focus-<w>.png`. Both show Greenfield's sample as the file is, just opened, scrolled to the steps "Open Order", "Order compleet", "Open VO (verkooporder)" and "Verkooporder compleet"; "before" in the designer of the last cut (0.55.0-be.1), "after" in the designer now
  2. In each "before": the type tags "⟨task⟩" of "Open VO" and "Verkooporder compleet" lie under the boxes above them, those boxes hang over the lower edge of lane Tacton, and the notice says "3 nodes were drawn outside their declared lane — moved back into place" (that is the defect)
  3. In each "after": the four steps are each wholly inside their own lane; the two type tags are whole and stand above their own steps; every id under or beside these four steps is whole; the notice has no "moved back" line
  4. `greenfield-before-fit-<w>.png` / `greenfield-after-fit-<w>.png`: in "after" every step is inside its lane and nothing is outside the pool
  5. `caseagile-before-fit-<w>.png` / `caseagile-after-fit-<w>.png` (a third-party file): in "after" no two steps overlap and each is inside its lane (in "before" three steps in the lower lane lie on top of each other)
  **Not judged here:** how flows are routed and where flow labels stand; the other lines of the notice, and that the map "could use Clean layout"; text cut by the window's edge or by the sticky lane header at a given scroll position; the size of text in the "fit" shots (they are for the layout)
  **Expected:** in every "after": each step inside its lane, the two type tags and the ids of the four steps whole, no steps on top of each other
  **If not:** name the screenshot, the step or text, and what covers or cuts it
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
  **Reviewer verdict:** green V-20261206-48bda449 — reviewer-judge-t-1557-r3-595de50ecbed:reviewer (rung rung-3-termlink-single-reviewer), digest 8b3f0e939648; dispatch judge-t-1557-r3-595de50ecbed; evidence: .context/reviews/evidence/T-1557/AC1-judge-t-1557-r3-595de50ecbed.md, .context/reviews/evidence/T-1557/caseagile-after-fit-1024-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/caseagile-after-fit-1440-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/caseagile-after-fit-1920-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/caseagile-before-fit-1440-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-fit-1024-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-fit-1440-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-fit-1920-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-focus-1024-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-focus-1440-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-after-focus-1920-judge-t-1557-r3-595de50ecbed.png, .context/reviews/evidence/T-1557/greenfield-before-focus-1440-judge-t-1557-r3-595de50ecbed.png; ledger .context/reviews/verdicts.jsonl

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
grep -q "fileLaneHeight" src/aef-workflow-designer.html
grep -q "_t1557-foreign-lanes-cdp" tests/run-bridge-tests.sh
grep -q "T-1557" docs/releases/RELEASE-NOTES-0.55.0.md
test -f docs/reports/T-1557-evidence/greenfield-after-focus-1440.png
node tools/_t1557-foreign-lanes-cdp.mjs > /tmp/.t1557.out 2>&1 && grep -q "all legs passed" /tmp/.t1557.out
node tools/_t358-byteid-thirdparty.mjs > /tmp/.t1557-t358.out 2>&1 && grep -q "11 identical, 0 drifted" /tmp/.t1557-t358.out

## Visual Verification

Screenshots in `docs/reports/T-1557-evidence/`, each at 1024, 1440 and 1920 (`<map>-<state>-<width>.png`). "before"
is the designer of the last cut (0.55.0-be.1), "after" the designer now; the file is the same and is only opened
(no Clean layout, no edit). Each shot in a fresh page with empty storage; the notices are left as they open.

- `greenfield-<before|after>-focus-<w>`: Greenfield's sample at the opening zoom, scrolled to "Open VO (verkooporder)"
- `greenfield-<before|after>-fit-<w>`: Fit whole diagram
- `greenfield-<before|after>-open-<w>`: as it opens, not scrolled
- `caseagile-<before|after>-fit-<w>`: the third-party file caseagile-local-ns, Fit whole diagram

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| greenfield before-focus | type tags of "Open VO" and "Verkooporder compleet" | hidden | hidden | hidden | each under the box above it ("Open Order", "Order compleet"), which hangs 24 px over lane Tacton's lower edge; the two lower steps stand 9 px under them |
| greenfield before-focus | the notice | ok | ok | ok | first line: "3 nodes were drawn outside their declared lane — moved back into place" |
| greenfield after-focus | the four steps and their lanes | ok | ok | ok | "Open Order" and "Order compleet" wholly in Tacton, "Open VO" and "Verkooporder compleet" wholly in Novis, a lane's width of room between the two rows as in the file |
| greenfield after-focus | type tags ⟨task⟩ and ids of the four steps | ok | ok | ok | both tags whole above their steps; nov_1_open and nov_2_verkooporder under their boxes; tac_6_open right of the flow that leaves "Open Order" at its bottom centre; tac_7_order right of "Order compleet" |
| greenfield after-focus | the notice | ok | ok | ok | no "moved back" line; the other three lines as before (the save note, the Clean layout offer, "declares no authority") |
| greenfield after-fit | four lanes, every step, the pool | ok | ok | ok | lanes 170 each as in the file; every step inside its lane; the phases above the pool as before; nothing outside the pool |
| greenfield after-open | toolbar, palette, properties panel, notices, Mode badge | ok | ok | ok | every control whole and reachable, the notice's three cards with their ✕ (read at 1024, the narrowest; the change touches none of these) |
| caseagile before-fit | the steps of the lower lane | overlap | overlap | overlap | 11 steps "moved back": "Select 3rd party platforms", "Publish job advertisement on homepage" and "Publish job on 3rd party platforms" lie on top of each other |
| caseagile after-fit | every step, both lanes | ok | ok | ok | laid out as the file drew it (lanes 402 and 420), no two steps overlap, each inside its lane |

Read, each at the width named: `greenfield-before-focus-1024`, `greenfield-before-focus-1440`,
`greenfield-after-focus-1024`, `greenfield-after-focus-1440`, `greenfield-after-focus-1920`,
`greenfield-after-fit-1920`, `greenfield-after-open-1024`, `caseagile-before-fit-1440`, `caseagile-after-fit-1440`.
The other widths of each state are held by the measurement, which does not depend on the window:
`_t1557-foreign-lanes-cdp` L1-L7 (lanes, steps moved, steps outside their lane, captions under another step) and
the person-sees gate (exit 0 on this source).

Seen and not this task's: in `caseagile-after-fit-*` a dotted line with the file's own bends runs from "Write job
description" up, across and down to "Complete job advertisement" (a data link of the file, kept as the file drew
it now that those steps are not moved); the notice counts 2 links "kept … not shown yet" where "before" counted 4.

## RCA

**Symptom:** in a map made by another tool, type tags lay under the box of the step above (Greenfield's sample:
two), steps hung over their lane's lower edge, and on open the notice said steps had been "moved back into their
lane" (Greenfield 3, kitchen-sink 5, caseagile 11, there with three steps on top of each other).

**Root cause:** the import read every shape's outline from the file (`dc:Bounds`), the lanes' too, and used the
outline of every shape except the lanes: a lane's height came only from `aef:laneMeta`, which only the designer
writes, else 130. So the steps stood where the file put them for its own lanes while the lanes were redrawn
shorter, and the correction for "a step drawn outside its declared lane" then moved steps into a space that was
never theirs.

**Why structurally allowed:** the import's lane check judged a step by its CENTRE, so a step hanging 24 px over
its lane's edge passed (T-1460), and no check measured a caption against another step's box until T-1556's leg 8,
which runs on the corpus, where every lane has a laneMeta height. Greenfield's sample was in the fixtures, in no
"what a person sees" check. The byte-identity legs on foreign fixtures held the wrong picture in place: they
compare with the previous release.

**Prevention:** `_t1557-foreign-lanes-cdp` (L1-L7) opens both Greenfield fixtures and two third-party files and
counts lanes against the file, steps moved, steps outside their lane box by box, and captions under another step;
0.55.0-be.1 fails five legs. Learning recorded: when a reader takes a file's geometry for some elements, it has to
take it for the containers too, or say that it does not.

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

### 2026-12-05T14:58:21Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1557-a-foreign-steps-task-tag-is-covered-by-t.md
- **Context:** Initial task creation

### 2026-12-06T13:27:48Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-06T14:59:05Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-f6f0ab51
- **Timestamp:** 2026-12-06T14:59:20Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#4 (Agent)** — (two third-party goldens re-recorded alone; four byte-identity legs set aside exactly the measured lines, `tools/_t1557-reopened-mask.mjs`; `_t1507` green) Saved bytes: goldens that change because of 
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/_t1557-reopened-mask.mjs in: (two third-party goldens re-recorded alone; four byte-identity legs set aside exactly the measured lines, `tools/_t1557-reopened-mask.mjs`; `_t1507` g`
- **AC#6 (Agent)** — (gate exit 0; census 0 findings; browser green on the pool before the review, then browser and core green on the pool and here at d11fd7e83; pushed 2026-12-06) `bash tools/person-sees-gate.sh` exits 0
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: (gate exit 0; census 0 findings; browser green on the pool before the review, then browser and core green on the pool and here at d11fd7e83; pushed 20`
