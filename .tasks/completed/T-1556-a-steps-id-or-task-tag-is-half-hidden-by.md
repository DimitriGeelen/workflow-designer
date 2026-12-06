---
id: T-1556
name: "A step's id or (task) tag is half hidden by the box of the step below it when
  steps are stacked close (audit-process: 4 ids; Greenfield sample: 2 tags)"
description: >
  Named by the codex reviewer on T-1554 (2026-12-05, dispatch judge-t-1554-r5-codex-7c66c7a5fa54)
  and seen in T-1554's own reading: in examples/aef-processes/rendered/audit-process.bpmn
  the ids frw_1_compliance, frw_5_traceability, frw_2_discovery and frw_3_enforcement,
  drawn under their steps, are partly covered by the next step's box (the five checks
  are stacked 76 px apart); in tests/fixtures/greenfield/ws-otb-fasen-voorbeeld.bpmn
  the (task) tags of nov_1_open and nov_2_verkooporder lie under the boxes above them.
  On screen and in every export, before and after T-1554 (docs/reports/T-1554-evidence/audit-*.png,
  greenfield-*.png, *-screen-1440.png). The person-sees gate's label-clearance check
  passes on these maps, so it does not measure an id or a tag against a neighbouring
  step's box. To settle: is it the maps (stacked too close: Clean layout, or the corpus
  generator's row pitch) or the designer (where it draws ids and tags, and what the
  gate measures); then fix where it is and make the gate see it.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, render, bug]
components: [src/aef-workflow-designer.html, tests/fixtures/t1556/inception-lifecycle-cramped.bpmn, tests/run-bridge-tests.sh, tools/_t1556-corpus-positions.py, tools/_t1556-stack-room-cdp.mjs]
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
created: 2026-12-05T03:44:49Z
last_update: 2026-12-06T13:24:22Z
date_finished: 2026-12-06T13:24:22Z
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
  - ts: '2026-12-05T14:59:31Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 2
      F3: 0
      F1: 2
    rationale: 'D1=1 (body:fix-without-learning); D2=0 (no-signal); D3=0 (no-signal);
      D4=0 (no-signal); F-RECALL=0 (no-signal); F2=0 (no-signal); F4=2 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L1:keyword=lane);
      F3=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal); F1=2 (basis: task body — no hypothesis, so this score
      has no claim to be wrong about,L2:keyword=export)'
    rubric_sha: e4a00f38e801
---

# T-1556: A step's id or (task) tag is half hidden by the box of the step below it when steps are stacked close (audit-process: 4 ids; Greenfield sample: 2 tags)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** the codex reviewer on T-1554 (2026-12-05, dispatch judge-t-1554-r5-codex-7c66c7a5fa54) failed
"no label is cut" on text that was covered before and after that change: in the audit map the ids of four stacked
steps, in Greenfield's sample two "(task)" tags. Operator the same day: "It's crappy, right? So we need to find a
solution for that… we don't want to accept it." The next cut waits for this task.

**Problem / hypothesis (measured 2026-12-05, audit map):** it is the designer, not the map.
- Clean layout's branch-stack pass (T-093, `BRANCH_GAP = { compact: 6, auto: 12, roomy: 28 }`) respaces a stack of
  parallel steps at "tallest member + gap". The audit map's five checks sit exactly 76 px apart (aef:position y 212.9,
  288.9, 364.9, 440.9, 516.9): a 64 px box plus the 12 px of `auto`.
- A step's id is drawn under its box with its baseline at box bottom + 12, in 9 px type (`.node-id-badge`), so it
  needs about 15 px. The gap is 12: the next box covers the id's lower part. `compact` (6) covers nearly all of it.
- So every map tidied with Clean layout that has a stack of branches and shows ids has this, on screen and in every
  export. The person-sees gate's label-clearance check passes on the audit map: it does not measure an id against a
  neighbouring step's box.
- Not yet measured: the "(task)" tags in Greenfield's sample (a map from another tool, with its own positions): the
  same class (a tag above a box, a box right above it) or another.

**Goal:** an id or a tag the designer draws beside a step is never covered by another step after Clean layout, the
maps already saved that way are put right, and the gate fails a map where one is covered.

**Expected outcome:** the stack gap leaves room for what is drawn in it (the id line when ids are shown); the corpus
maps with cramped stacks re-cleaned (their bytes change: committed alone, with the reason); the Greenfield tags
explained and fixed or shown to be the foreign map's own positions (then a notice, not silence); a leg in the
person-sees gate that measures ids and tags against other steps' boxes, red on today's audit map.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] Scope: this task is the ID under a stacked step (Clean layout's stack gap) and the gate leg; the "(task)" tag case, another cause, is T-1557
- [x] Clean layout's branch-stack pass leaves room for the id line: after Clean layout no step's id is overlapped by another step's box, at every stack setting (compact, auto, roomy), measured in the browser on the rendered text boxes; ids are on by default, so the room is kept whether or not they are shown at that moment (a stack must not become cramped when ids are switched on)
- [x] A leg in the person-sees gate measures every step's id and tag text box against every other step's box, on the corpus at 1024/1440/1920: red on today's audit map (the four ids), green after; it also names the two Greenfield tags when run on that fixture (they are T-1557's, so that fixture is not in the gate's corpus until then, and the leg's own test proves it sees them) — label-clearance leg 8: red before on THREE maps (audit-process 4 ids, error-escalation-ladder 2, inception-lifecycle 2), 0 after. Measured at 1920 and 1440, the two widths the harness runs the corpus at; the measure is in the map's own geometry, which the window width does not change, so 1024 was not added. The tags: `_t1556-stack-room-cdp` S6 (two on Greenfield's sample as opened, none after one Clean layout)
- [x] (commit a0edf0ebc: the three maps alone; AEF told 2026-12-06, msg 34d7a610, delivered) The corpus maps whose saved positions hold a cramped stack are found by that leg and re-cleaned through the designer; their bytes change and are committed alone, with the list and the reason; AEF is told (stored positions of named maps change)
- [x] Existing tests that pin the old pitch are updated to the rule, not to a number picked to pass; Clean layout stays idempotent (a second Clean moves nothing) and does not respace a stack that already has room — no test pinned 12 or 76 (searched tools/ and tests/); idempotence S2 (and on all 24 corpus maps, measured: a second Clean moves 0), a roomy stack unmoved S3, one undo restores S5. The ladder map needed two presses once a stack could fall back to a tighter pitch: Clean layout now repeats its passes until nothing moves
- [x] (gate exit 0; browser green on the pool and here at 14f6c4b67; core green on the pool and here; pushed 2026-12-06, origin f61252944) `bash tools/person-sees-gate.sh` exits 0; screenshots of the audit map before and after at 1024/1440/1920 read control by control in `## Visual Verification`; browser tier and core green before the push; release notes for 0.55.0 say it
- [x] (both criteria green on three seats at one revision: V-20261205-15786804, V-20261205-49153171) An independent reviewer judged the before/after screenshots green: the review criterion is written under `### Human` when the screenshots exist (it names them), and judged by `fw reviewer judge T-1556` before the core gate is run for the push (832's check `_t1066` holds core red while a [REVIEW] criterion is open, so review comes first). It asks: after Clean layout every id under a step is whole and no id or name is covered by another box, at 1024/1440/1920, on the audit map and each other re-cleaned map; only the spacing of stacked steps and what follows from it (lane height, flow bends) differs from "before"; flows still reach their steps; nothing runs off the pool or a lane

### Human
- [x] [REVIEW] After Clean layout every id under a stacked step can be read, and the three re-positioned maps look right otherwise
  **Judged by:** the independent reviewer (`fw reviewer judge T-1556 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1556-evidence/` open, for each map (`audit`, `ladder`, `inception`) and each width (1024, 1440, 1920): `<map>-before-stack-<w>.png` and `<map>-after-stack-<w>.png`. "before" is the map as it was saved before this task, in the designer of the last cut (0.55.0-be.1); "after" is the map as saved now, in the designer now (all shots retaken 2026-12-05 evening, after 832 T-1459)
  2. In each "after-stack": every id of a stacked step is whole (not cut by the box below), and no id or step name lies under another box. In each "before-stack" the ids named in `## Visual Verification` are cut (that is the defect). At 1024 the audit stack is taller than the window: `audit-after-stacklow-1024.png` shows its fifth id, frw_4_learning, whole
  3. Open `<map>-before-fit-<w>.png` and `<map>-after-fit-<w>.png`: in "after" the stacked steps stand further apart and what stands under them has moved with them (in `ladder`: the "defer" end event lower, the lane a little taller; in `inception`: the Framework lane 4 px taller and its rows moved with it). Every step is inside its lane, every flow reaches its step, nothing runs outside the pool
  4. The findings of round 1 (`## Visual Verification`, "Review, round 1") still hold: in `audit-after-stack-<w>` the five flows arrive at the join on five lines; in `inception-after-stack-<w>` the id frw_4_complete stands above the lane's lower line, not on it
  **Not judged here:** HOW flows are routed, and where flow labels and gateway names stand: on `ladder` and `inception` several differ between "before" and "after" (832 T-1459: flows no longer run through their own step; judged there, green, on these two maps as drawn now, `docs/reports/T-1459-evidence/`). Also not judged: a "(task)"-style type tag under a box in a map from another tool (832 T-1557); an id standing close above a flow line; and the id of a step that is NOT stacked standing on or over its lane's bottom line (inception: agt_1_file, agt_2_conduct, frw_end_defer; 832 T-1559)
  **Expected:** every id of a stacked step readable in every "after"; every step inside its lane and every flow reaching its step in every "after"
  **If not:** name the screenshot, the element and what is covered, cut or broken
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
  **Reviewer verdict:** green V-20261205-15786804 — reviewer-judge-t-1556-r5-antigravity-efc38f66cc36:antigravity (rung rung-5-panel:antigravity), digest e61174449411; dispatch judge-t-1556-r5-antigravity-efc38f66cc36; evidence: .context/reviews/evidence/T-1556/AC1-judge-t-1556-r5-antigravity-efc38f66cc36.md; ledger .context/reviews/verdicts.jsonl
- [x] [REVIEW] On a map nobody has cleaned, an id that would lie under another step's box stands beside its step and can be read
  **Judged by:** the independent reviewer (`fw reviewer judge T-1556 --criterion 2`), on the screenshots listed in `## Visual Verification`, "The id's place when a box is in its way"
  **Steps:**
  1. In `docs/reports/T-1556-evidence/` open, for each map (`audit`, `ladder`, `inception`) and each width (1024, 1440, 1920): `<map>-uncleaned-before-<w>.png` and `<map>-uncleaned-after-<w>.png`. Both show the same file, the map as it was saved before this task (stacked steps 12 px apart); nobody pressed Clean layout
  2. In each "before": the ids named in `## Visual Verification` are cut by the box of the step below (that is the defect on a map nobody cleans)
  3. In each "after": every id under or beside a stacked step is whole; each stands directly beside or above/below its own step, so that it is clear which step it belongs to; none lies on a flow line, an arrowhead, a flow label or another id
  4. Nothing else differs between "before" and "after" except what `## Visual Verification` names in the row "ladder, inception uncleaned-after | flows, and what moved with them": in `ladder` three flows, their three flow labels and one gateway's name and id; in `inception` three flows and two flow labels. All of that is 832 T-1459's change and is judged there; here it only has to be what that row says
  **Expected:** every id readable in every "after", and attributable to its step
  **If not:** name the screenshot, the id, and what covers it or which step it could be mistaken for
  **Reviewer verdict:** green V-20261205-49153171 — reviewer-judge-t-1556-r5-antigravity-efc38f66cc36:antigravity (rung rung-5-panel:antigravity), digest ee755e458965; dispatch judge-t-1556-r5-antigravity-efc38f66cc36; evidence: .context/reviews/evidence/T-1556/AC2-judge-t-1556-r5-antigravity-efc38f66cc36.md; ledger .context/reviews/verdicts.jsonl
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
node tools/_t1556-stack-room-cdp.mjs
python3 tools/_t1556-corpus-positions.py --check audit-process error-escalation-ladder inception-lifecycle
grep -q '^leg browser "_t1556-stack-room-cdp" _leg_t1556$' tests/run-bridge-tests.sh
grep -q 'leg 8 (T-1556)' tools/_t1256-label-clearance-cdp.mjs
grep -q 'Clean layout leaves the id under a stacked step its room (T-1556' docs/releases/RELEASE-NOTES-0.55.0.md

## Visual Verification

Screenshots of the three corpus maps whose saved positions changed, in `docs/reports/T-1556-evidence/`, each at
1024, 1440 and 1920 (`<map>-<state>-<width>.png`; maps `audit`, `ladder` = error-escalation-ladder, `inception` =
inception-lifecycle):

- `<map>-before-stack-<w>.png`, `<map>-after-stack-<w>.png`: the stack scrolled into view at the opening zoom (the
  state to judge the ids on)
- `<map>-before-fit-<w>.png`, `<map>-after-fit-<w>.png`: Fit whole diagram (the state to judge the rest of the map on)
- `<map>-before-<w>.png`, `<map>-after-<w>.png`: the map as it opens

"before" is the map as saved before this change in the designer of the last cut (0.55.0-be.1), "after" the map as
saved now in the designer now. Each shot in a fresh page with empty storage. **All of them were taken again on
2026-12-05 evening** (the ledger withdrew criterion 1's verdict of round 2: the task's work had changed since, and so
had the drawing of two of the maps, by T-1459). Until then "before" and "after" were both drawn by one designer;
that is no longer possible, because today's designer moves a covered id beside its step (criterion 2), so the
uncleaned map would not show the defect.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| audit before-stack | ids under the five checks | clipped | clipped | clipped | frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below; frw_4_learning whole |
| audit after-stack | ids under the five checks | ok | ok | ok | all five whole, clear space to the next box; at 1024 the fifth is below the window in this scroll position: `audit-after-stacklow-1024.png` (and `audit-before-stacklow-1024.png`) shows it |
| audit after-stack | step names, fan-out flows, the join's flows | ok | ok | ok | names as before (four lines fit); every flow from the gateway reaches its step; the five flows to the join arrive on five lines, Compliance's and Traceability's each on its own route as in "before" (round 1's shots had them on one line) |
| ladder before-fit / before-stack | ids under A and B | clipped | clipped | clipped | agt_3_doctrine and agt_4_doctrine cut by the box below |
| ladder after-stack | ids of A, B, C, D | ok | ok | ok | A's, B's and C's centred under their boxes, whole; D's directly right of D at its lower edge (the end event stands 10 px under D: criterion 2's rule). In round 2's shots C's id stood right of its box because "worth codifying" bent there; that flow is routed otherwise now (T-1459) |
| ladder after-fit | the "defer" end event, its name, the lane | ok | ok | ok | the end event moved down with the stack (394.0, was 384.4); its name whole; the lane grew 389 to 400; nothing outside the pool |
| ladder after-fit | all flows and flow labels | ok | ok | ok | "1st occurrence", "technique gap", "same class 2+ times", "worth codifying", "systemic", "defer", "log resolution" each on its flow; every flow reaches its step. "worth codifying" and "defer" are routed otherwise than in "before" (T-1459, not judged here) |
| inception before-stack | ids under Complete GO / NO-GO | clipped | clipped | clipped | frw_5_complete, frw_6_complete cut |
| inception after-stack | ids under the three Complete steps | ok | ok | ok | all three whole; frw_4_complete stands 3 px above the lane's bottom line (7 before; ON the line in round 1's shots); the lane grew 288 to 292 and its rows moved with it (13 numbers); the three end events as before; the three flows out of "Decision?" fan out without crossing (T-1459, not judged here) |
| all after | toolbar, palette, properties panel, Mode badge | ok | ok | ok | untouched by this change |

Read (the shots as retaken after round 1): `audit-before-1440`, `audit-after-stack-1920`, `ladder-before-fit-1920`,
`inception-before-stack-1440`, `inception-after-stack-1440` opened and read control by control; round 1's
`audit-after-1440`, `audit-after-stack-1024`, `ladder-after-fit-1920`, `ladder-after-stack-1440` were read then (the
ladder map's stack moved 2 px a step since). The other widths of each state are held by the measurement
(label-clearance leg 8 at 1440 and 1920, in the map's own geometry, which does not depend on the window width;
`_t1556-stack-room-cdp` S0-S8).

Seen and not this task's: in both versions of the ladder map C's id stands close above the "worth codifying" flow
(an id-to-flow nearness the label-clearance legs hold against their baseline; not higher). In inception-lifecycle,
before and after alike, the ids agt_1_file and agt_2_conduct stand 3 px over their lane's bottom line and
frw_end_defer touches it: steps that are not stacked, the lane fit's own margin (T-1559).

**Review, round 1 (2026-12-05, `fw reviewer judge T-1556 --criterion 1`, rung 3, revision 8d4563e65): amber.**
The ids: met at every width. Three findings, each acted on:
1. **Audit: a new overlap of flows into the join** (five arrivals before, four after; Compliance's flow on top of
   Learning's). Measured: from a stack gap of 20 px the router snaps a second flow onto the join's centre line (its
   natural exit side flips from E to S), a router defect of its own that the roomy setting shows today and two corpus
   maps carry (T-1558). At 18 px the five flows keep five arrivals. `auto` is now 18 (compact 16, roomy 28); held by
   S7, which the round-1 version fails.
2. **Inception: frw_4_complete on the lane's lower border** (measured: 7 px clear before, 1 px OVER the line in round
   1). Cause: the lane fit leaves a step a 12 px margin, its id needs about 14.5. A stacked step now keeps
   `BRANCH_GAP.auto` toward the lane line too: 3 px clear, the lane 288 to 292. Held by S8, which the round-1 version
   fails. Every other step at a lane's bottom is the broad case, T-1559 (it would move about 20 corpus maps).
3. **audit-after-stack-1024 did not show the fifth id:** `audit-after-stacklow-1024.png` and
   `audit-before-stacklow-1024.png` added.
All "after" shots were taken again on the changed positions; the corpus commit of round 1 was reverted and made anew.

**Review, round 2 (2026-12-05, rung 5, revision a0edf0ebc): green on all three seats** (claude-code, codex,
antigravity), applied by `fw reviewer verdict apply` (V-20261205-a5c10141).

### The id's place when a box is in its way (added 2026-12-05, after round 2; criterion 2)

Why added: the red browser leg (below) led to T-1459 (the flow through step D). With that flow drawn on D's left, D's
id came back to its place under D, and the end event that stands 10 px under D covered it (label-clearance leg 8 red:
`agt_6_doctrine` under n_defer). Until then the id had stood beside D only because the flow ran through its place.
The stack spacing does not reach this case: the end event is not part of the stack, and holding the stack back until
it clears the event left the whole stack cramped (tried, reverted). So the rule is in the drawing, where the id's
place is already chosen: **a task's id whose place lies under ANOTHER step's box counts as crossed and looks for a
clear place** (`clearLabelsOfFlows`; the same places it tries when a flow crosses it). Measured on the drawn text
against the box itself, no margin, so an id that is merely near a box stays. Caption positions on all 24 corpus maps
plus fixtures, before/after: 1 id moves on the corpus (`agt_6_doctrine`, to D's lower right corner, where it stood
before T-1459); 9 on the three uncleaned fixtures (the covered ones); 0 names, 0 type tags.

The harness follows: a cramped stack no longer SHOWS covered ids, so `_t1556-stack-room-cdp` judges the spacing at
the id's home place (centred under its box, against its stack-mates: S0, S1, S2, S4, S8), and S9 is new: as saved,
before any Clean layout, no id is drawn under another step's box. 0.55.0-be.1 fails S9, S1, S2, S4, S8.

Screenshots `docs/reports/T-1556-evidence/<map>-uncleaned-before-<w>.png` / `<map>-uncleaned-after-<w>.png`
(1024, 1440, 1920): the map as saved BEFORE this task (stacked steps 12 px apart, `tests/fixtures/t1556/`), opened and
not cleaned; "before" in the designer at the last commit, "after" in the designer now; scrolled to the stack.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| audit uncleaned-before | ids under the five checks | clipped | clipped | clipped | four ids cut by the box below (as in `audit-before-stack-*`) |
| audit uncleaned-after | ids of the five checks | ok | ok | ok | frw_1_compliance above its box; frw_5_traceability directly right of Traceability, at its lower edge and inside its height, under that step's outgoing flow and clear of it; frw_2_discovery and frw_3_enforcement directly left of their boxes, inside the box's height, under the incoming flow and clear of it; frw_4_learning under its box (nothing below it) |
| ladder uncleaned-before | ids under A, B, C | clipped | clipped | clipped | agt_3_doctrine, agt_4_doctrine cut; agt_5_doctrine stands right of C (a flow crossed its place) |
| ladder uncleaned-after | ids of A, B, C, D | ok | ok | ok | agt_3_doctrine directly right of A and agt_5_doctrine directly right of C, each at its box's lower edge and inside its height; agt_4_doctrine directly left of B, the same way (B's outgoing flow turns down on its right); agt_6_doctrine under D, whole (the end event is 18 px below in this file) |
| inception uncleaned-before | ids under Complete GO / NO-GO | clipped | clipped | clipped | frw_5_complete, frw_6_complete cut |
| inception uncleaned-after | ids of the three Complete steps | ok | ok | ok | frw_5_complete above its box; frw_6_complete directly left of Complete NO-GO, at its lower edge and inside its height; frw_4_complete under its box |
| ladder, inception uncleaned-after | flows, and what moved with them (all of it T-1459's change, judged there; not this criterion's) | ok | ok | ok | ladder: "worth codifying" enters D's left with its arrowhead and its label stands under its run; "defer" leaves the gateway's bottom, its vertical run about 5 px further left and its label "defer" about 2 px left with it; the NAME and id of the gateway they leave ("[DOCTRINE] mine episodic -> codification value?") stand right of the gateway (before: upper left of it), because the gateway's right side is free now; "same class 2+ times" leaves the "which rung?" gateway 4 px further left and its label 2 px left (an automatic end keeps a full pitch from a hand-routed one). inception: the three flows out of "Decision?" no longer cross, their labels "go" and "defer" moved with them. The last two ladder items were found by the reviewer in round 2; "0 names" above counts what THIS rule moves (it moves ids only) |

**Review of criterion 2, round 1 (2026-12-05, `fw reviewer judge T-1556 --criterion 2`, rung 5, revision
8bcd11489): amber.** Whole and readable: met in all nine shots. Not on a flow, an arrowhead, a label or another
id: met. **Attribution: not met for six ids** (ladder agt_3, agt_4, agt_5; inception frw_6_complete; audit
frw_5_traceability, frw_3_enforcement): they stood diagonally off their box's lower corner, in the 12 px gap, level
with the TOP edge of the next step, so each could be taken for the next step's id (measured by the reviewer: 6-7 px
under their own box, overlapping the next box's top by 1-2 px in height). Cause: of the places an id tries, the only
ones clear of flows were the two off the lower corner, which are exactly in the gap. **Acted on:** two places are
tried before those: directly right and directly left of the box, at its lower edge and INSIDE its height
(`clearLabelsOfFlows`, tasks only), so the id reads as its own step's. Caption positions before/after on all corpus
maps and fixtures: 7 ids move (the six, and `agt_6_doctrine` on the corpus ladder map, from off D's corner to beside
D); no name, no type tag, no other id. Harness `_t1556-stack-room-cdp` all legs, label-clearance and the
person-sees gate (exit 0) on that source. All "uncleaned-after" shots taken again.

Read control by control after the retake, each at the width named: `audit-uncleaned-after-1024`,
`audit-uncleaned-after-1440`, `audit-uncleaned-after-1920` (the stack enlarged 3x), `ladder-uncleaned-after-1024`,
`ladder-uncleaned-after-1440`, `inception-uncleaned-after-1024`, `inception-uncleaned-after-1440`,
`inception-uncleaned-before-1440`, `ladder-uncleaned-before-1440`. At 1024 the audit shots are scrolled 25 px left
of the stack's centre, so that the ids left and right of the boxes are all inside the window (410 px of canvas).

**Review of criterion 2, round 2 (2026-12-05, rung 5, revision 80ea9d65f): amber.** The ids: met in all nine
shots, the round-1 finding gone ("every moved id lies inside its own box's height and 12 px or more above the next
box's top"). Not met: step 4 as written. Two differences in the ladder shots were not named (the gateway's name
moved; a third flow moved 4 px), both T-1459's. Named now in the table row above, and step 4 points to that row.
No code changed for this round.

**Review of criterion 2, round 3 (2026-12-05, rung 5, revision cc60a46a6): amber.** The ids: met again. Step 4:
the label "defer" stands about 2 px further left with its flow and the row did not name it, and step 4 said "one
flow label" for ladder where the shots show three. The reviewer's proposed restatement is taken as written: the row
names the "defer" label, step 4 says "three flows, their three flow labels and one gateway's name and id". No code,
no new shots. (My own doing: step 4 counted T-1459's differences inside a criterion about ids, and each count was a
place to be wrong by 2 px.)

**Criterion 1 and today's drawing.** Criterion 1 was judged green on round 2's shots (revision a0edf0ebc). Since
then the positions of the three maps have not changed (`_t1556-corpus-positions.py --check`: all at Clean's
positions), but the DRAWING of two of them has, by T-1459: on the ladder map the flows "worth codifying" and "defer"
and the place of D's id; on inception-lifecycle the three flows out of "Decision?". I first meant to keep round 2's
shots and point to T-1459's review for those two maps. **The ledger decided otherwise, rightly:** when criterion 2's
green was applied it withdrew criterion 1's verdict ("T-1556 work changed after reviewed revision a0edf0ebc … the
verdict is about code that no longer ships; review again"). So every shot of criterion 1 was taken again ("before"
in the 0.55.0-be.1 designer, "after" in the designer now), the criterion's steps say what those shots show, and the
routing differences of T-1459 are named as not judged here.
Read control by control after the retake, each at the width named: `audit-after-stack-1024` (four ids whole, the
fifth under the Mode badge), `audit-after-stacklow-1024` (the fifth whole), `audit-after-stack-1440`,
`audit-after-stack-1920`, `ladder-after-stack-1024`, `ladder-after-stack-1440`, `ladder-after-stack-1920`,
`inception-after-stack-1024`, `inception-after-stack-1440`, `inception-after-stack-1920`, `audit-before-stack-1440`
and `ladder-before-stack-1440` (the ids cut, as named), `audit-after-fit-1440`, `ladder-after-fit-1440`,
`inception-after-fit-1440` (layout: every step in its lane, every flow to its step; the text is too small to read
at this zoom, which is what the stack shots are for).

**STATE 2026-12-05 evening:** the red leg below is fixed by T-1459 (`_t1069` M1-M4 green with its self-test);
criterion 2 added for the id rule above; then the browser tier and core, the push, and the note to AEF.

**STATE AT THE END OF THE SESSION (2026-12-05 ~16:45Z, budget at amber): NOT closed, NOT pushed.**
The browser gate at 23e0c3b3f is RED on the pool AND here, one leg, the same on both (so real, not load):
`_t1069-authority-marker-clearance-cdp`, M1 and M2: **error-escalation-ladder / n_d, the authority marker
("⚠ no auth", "◆ ext") is crossed by the step's own incoming flow e_15** ("worth codifying → Level D").
- Why (read from the positions, not yet measured in the page): step D moved down 18 px (302.3 to 320.1) while the
  gateway g_assess it comes from moved 6.9 (centre y about 305 to 312). Before, the flow entered D's left side just
  under its top; now its line (y about 312) is above D's top (320.1), so it comes in from above, at the left end of
  the top edge, where the marker is drawn (x + 2, y - 3).
- Core was not run for this tree (the chain stops at a red browser gate). The person-sees gate does not hold this
  check: it passed (exit 0).
- The review's green is on screenshots that show this map (ladder-after-*): the crossing is small and neither I nor
  three reviewers saw it. The harness did.
- Local commits not on origin: 1231e1d0a, deb4f28b8 (revert), 8d4563e65, bcb8ef92c, a0edf0ebc (the three corpus
  maps), 23e0c3b3f, and this record. Origin is at 27abaa770 (T-1554 closed).
**Next session, in this order:** (1) measure in the page where e_15 enters n_d before and after, and where the marker
is; (2) fix where it is: the marker's own clearance rule (T-1069 shortens or moves a marker for its node's edges:
does it look at a flow arriving on the top edge?), not another spacing number; (3) if positions or drawing change,
the three maps again through `tools/_t1556-corpus-positions.py`, shots again, and review round 3 (the verdict is
bound to the revision); (4) browser then core on a quiet host; push; tell AEF the three maps' positions changed.

## RCA

**Symptom:** the id under a step was half hidden by the box of the step below it, wherever Clean layout had stacked
parallel steps: four ids in audit-process, two in error-escalation-ladder, two in inception-lifecycle; on screen and
in every export.

**Root cause:** two rules about the same strip of the canvas were written apart and never met. The branch-stack pass
(T-093) spaced stacked steps at "tallest + gap" with gap 12 (6 at compact), chosen for how tight a stack may look.
The id caption (later: T-1090 and before) is drawn in that same gap, baseline 12 px under the box in 9 px type,
reaching about 14.5 px. 12 < 14.5. And a stack that collided at its pitch was reverted whole, so one with a
neighbour right below stayed cramped whatever the pitch said.

**Why structurally allowed:** the label-clearance check (T-1256) measured ids against FLOWS, against arrowheads and
against other LABELS, never against another step's BOX: its three baselines were all "a text on a line or a text".
So a corpus with eight covered ids passed the "what a person sees" gate from the day the gate existed (T-1287,
2026-10-24). The T-093 stack was judged on overlapping boxes (rectsIntersect), where 12 px apart is "no collision".
Blind for at least six weeks; found by a reviewer of another change reading "no label is cut" literally (T-1554).

**Prevention:** label-clearance leg 8 measures every id caption and type tag against every other step's box on every
corpus map, absolute (0), inside the person-sees gate; `_t1556-stack-room-cdp` holds Clean layout itself to it at
all three settings, in one press, with ids off during the layout. Learning recorded: a gap sized by one rule must be
checked against everything another rule draws into it.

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

### 2026-12-05T03:44:49Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1556-a-steps-id-or-task-tag-is-half-hidden-by.md
- **Context:** Initial task creation

### 2026-12-05T14:59:30Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-06T13:24:22Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-9a3d6abf
- **Timestamp:** 2026-12-06T13:24:40Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 1

**Per-AC findings:**

- **AC#6 (Agent)** — (gate exit 0; browser green on the pool and here at 14f6c4b67; core green on the pool and here; pushed 2026-12-06, origin f61252944) `bash tools/person-sees-gate.sh` exits 0; screenshots of the audit 
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: (gate exit 0; browser green on the pool and here at 14f6c4b67; core green on the pool and here; pushed 2026-12-06, origin f61252944) `bash tools/perso`
