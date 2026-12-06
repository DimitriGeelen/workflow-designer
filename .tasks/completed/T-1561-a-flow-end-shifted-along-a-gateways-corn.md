---
id: T-1561
name: "A flow end shifted along a gateway's corner stands off the gateway's outline
  (up to 8 px since T-1459, 4 px before)"
description: >
  Found by the reviewer of T-1459 (2026-12-05/06, dispatch round 5). When several
  flow ends share one corner of a gateway, the spread moves each end sideways from
  the corner's point but leaves it at the corner's height, so it no longer touches
  the diamond's sloping outline. Before T-1459 the shift was 4 px (the gap small,
  the two heads nearly one); T-1459's rule that an automatic end keeps a full 8 px
  from a hand-routed end made it 5 to 8 px in two places: harvest-pipeline, the lower
  of the two flows into the join's LEFT corner (its arrowhead ends about 5 px short
  of the join; 1920 shot: corner 1070,280, tip 1069,285, outline at x 1075); error-escalation-ladder,
  the start of 'same class 2+ times' at the upper gateway (about 5 px clear). Operator
  accepted the trade for T-1459 on 2026-12-06 (two heads clearly two; one end not
  touching), with this task for the real fix. Expected: an end shifted along a gateway's
  (or an event's) side is drawn up to the shape's own outline (applySpread on a diamond
  or circle moves the anchor along the outline, not along the bounding box), which
  also cures the 4 px gaps on every gateway. It moves flow ends on every gateway with
  more than one end on a corner: measure every drawn corpus flow before and after,
  as T-1459 did.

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
created: 2026-12-06T12:56:56Z
last_update: 2026-12-06T17:50:22Z
date_finished: 2026-12-06T17:50:22Z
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
  - ts: '2026-12-06T16:25:49Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 0
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 1
      F3: 0
      F1: 2
    rationale: 'D1=0 (no-signal); D2=0 (no-signal); D3=0 (no-signal); D4=0 (no-signal);
      F-RECALL=0 (no-signal); F2=0 (no-signal); F4=1 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L1:keyword=pool); F3=0 (basis:
      task body — no hypothesis, so this score has no claim to be wrong about,L0:
      no signal); F1=2 (basis: task body — no hypothesis, so this score has no claim
      to be wrong about,L2:keyword=export)'
    rubric_sha: e4a00f38e801
---

# T-1561: A flow end shifted along a gateway's corner stands off the gateway's outline (up to 8 px since T-1459, 4 px before)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** see the description (T-1459 review round 5); the operator asked to fix it before the
0.55.0-be.2 cut (2026-12-06, "2 all").

**Problem / hypothesis (read in the code):** `applySpread(anchor, dir, offset)` moves a spread end sideways along the
side's straight line (x for N/S, y for E/W), as for a box. A gateway's side is a corner of a diamond and an event's is
an arc, so the moved end leaves the outline by up to the offset (8 px on a 48 px diamond: 8 px). `sideBoundaryPointAt`
already projects a coordinate onto a diamond or circle outline (T-073 straightening uses it), but the spread does not.

**Goal:** a spread flow end on a gateway or an event lies on the shape's own outline.

**Expected outcome:** the two places the reviewer named (harvest-pipeline join, error-escalation-ladder upper
gateway) and every other gateway or event with more than one end on a side have their ends on the outline.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] (`_t1561` O1: 0 of 303 ends off; 64 before: 57 from the spread, 7 from the endpoint snap) On the 24 corpus maps and both Greenfield fixtures, every drawn flow end on a gateway or an event lies on the shape's outline (within 1 px); measured before and after, with the count of ends that move
- [x] (363 flows on the corpus and Greenfield's fixtures; 69 change in 19 maps; flow crossings 9 -> 9, shared ends 3 -> 3, straight flows bent 0, new step cuts 0, new own-step 0) Every drawn flow compared before/after: no new step crossing, no new flow crossing, no straight flow bent, no end on another end; the number changed recorded
- [x] (`_t1561-ends-on-outline-cdp`; gate exit 0; `_t1129` and `_t1504` list the rerouted flows, one third-party golden re-recorded alone; browser and core green on the pool and here at f67db5955; pushed 2026-12-06) A browser leg holds it and fails on 0.55.0-be.1; the person-sees gate exits 0; the export-identity legs list the rerouted flows by measure; browser and core green on the pool and here before the push

### Human
- [x] [REVIEW] Flow ends on gateways now touch the gateway's outline, and nothing near them reads worse
  **Judged by:** the independent reviewer (`fw reviewer judge T-1561 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1561-evidence/` open each pair `<place>-before-x4.png` / `<place>-after-x4.png` (4x export crops): `harvest-join` (harvest-pipeline, the join, the place the T-1459 reviewer named), `error-upper` (error-escalation-ladder, the gateway "which rung?", the other named place), `fabric-card` and `approval-valid` (the gateway "Valid single-use approval token?" of the escalation map)
  2. In each "before" of harvest-join, error-upper and approval-valid, at least one arrowhead tip or start mark stands off the diamond's sloping outline (a gap) or sits inside the diamond; fabric-card is a no-change control whose before and after are identical, with every end already on the outline (its two flows from one point are 832 T-1558's subject)
  3. In each "after": every arrowhead tip and every start mark on these gateways touches the diamond's outline; no two arrowheads more merged than in "before"; every flow still reaches the same gateway on the same side
  4. `<map>-before-<w>.png` / `<map>-after-<w>.png` at 1024, 1440, 1920 (harvest, ladder, fabric at the opening zoom, scrolled to the gateway): the same at normal size; no label, name or id moved onto a line
  **Not judged here:** where flows are routed between their ends (unchanged apart from the few pixels at the ends); flow crossings that are in "before" too
  **Expected:** in every "after", flow ends touch the gateway's outline; nothing else on the maps is worse
  **If not:** name the screenshot, the flow end, and what is off or worse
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
  **Reviewer verdict:** green V-20261206-388ab344 — reviewer-judge-t-1561-r3-67d29e94407e:reviewer (rung rung-3-termlink-single-reviewer), digest 3d307db92be4; dispatch judge-t-1561-r3-67d29e94407e; evidence: .context/reviews/evidence/T-1561/AC1-judge-t-1561-r3-67d29e94407e.md, .context/reviews/evidence/T-1561/harvest-join-top-zoom-after-judge-t-1561-r3-67d29e94407e.png, .context/reviews/evidence/T-1561/error-upper-bottom-zoom-after-judge-t-1561-r3-67d29e94407e.png, .context/reviews/evidence/T-1561/approval-valid-right-zoom-after-judge-t-1561-r3-67d29e94407e.png, .context/reviews/evidence/T-1561/ladder-1440-label-after-judge-t-1561-r3-67d29e94407e.png; ledger .context/reviews/verdicts.jsonl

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
grep -q "applySpread(sp, sDir, sOff, src)" src/aef-workflow-designer.html
grep -q "_t1561-ends-on-outline-cdp" tests/run-bridge-tests.sh
grep -q "T1561_REROUTED" tools/_t1129-optional-select-empty-cdp.mjs
test -f docs/reports/T-1561-evidence/harvest-join-after-x4.png
node tools/_t1561-ends-on-outline-cdp.mjs > /tmp/.t1561.out 2>&1 && grep -q "all legs passed" /tmp/.t1561.out

## Visual Verification

`docs/reports/T-1561-evidence/`: "before" is the designer before this change (with T-1560), "after" the designer now.

- `<place>-<before|after>-x4.png`: Export > PNG at 4x, cropped around one gateway (harvest-join, error-upper,
  fabric-card, approval-valid)
- `<map>-<before|after>-<w>.png` (harvest, ladder, fabric) at 1024, 1440 and 1920, the opening zoom, scrolled to the
  gateway

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| harvest-join before (x4) | the five ends on the join | clipped | clipped | clipped | the lower of the two left arrowheads stands about 5 px off the sloping outline; the two top and the two bottom heads stand off it too |
| harvest-join after (x4) | the same | ok | ok | ok | every tip touches the outline; the two top heads and the two bottom heads touch each other as before |
| error-upper after (x4) | "which rung?": arrival from above, start of "same class 2+ times", "systemic" | ok | ok | ok | the start marks on the lower slopes touch the outline |
| fabric-card, approval-valid after (x4) | ends on those gateways | ok | ok | ok | on the outline. fabric-card is identical before and after (its ends were already on the diamond's tips; the pair from one point is T-1558's): a no-change control. Round 1 of the review found that step 2 said otherwise; restated as the reviewer proposed |
| harvest, ladder after (1440) | names, ids and flow labels around the gateways | ok | ok | ok | as in "before"; only the ends moved, by up to 8 px |

Read: `harvest-join-before-x4`, `harvest-join-after-x4`, `fabric-card-before-x4`, `fabric-card-after-x4`,
`error-upper-after-x4`, and the 1440 crops of harvest before and after. The other widths are the same geometry, held
by `_t1561` O1 in the map's own coordinates; person-sees gate exit 0 on this source.

## RCA

**Symptom:** where two or more flows end on the same side of a gateway (or an event), all but one end stood off the
shape's outline, up to 8 px (the T-1459 reviewer: harvest-pipeline's join, error-escalation-ladder's upper gateway).

**Root cause:** the spread placed an end along the side's straight line, the rule for a box. A diamond's side is a
corner and an event's an arc; nobody had passed the shape to `applySpread`, while the function that projects onto
the outline (`sideBoundaryPointAt`) existed for straightening. The endpoint snap had the same blind spot on the other
axis.

**Why structurally allowed:** the crossing and label checks measure what a line crosses, not where it ends; an end in
open space next to a shape crosses nothing.

**Prevention:** `_t1561` measures every gateway and event end against the shape's outline on 26 maps (0.55.0-be.1
fails it with 58).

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

### 2026-12-06T12:56:56Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1561-a-flow-end-shifted-along-a-gateways-corn.md
- **Context:** Initial task creation

### 2026-12-06T16:25:48Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-06T17:50:22Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-95eeb9fa
- **Timestamp:** 2026-12-06T17:50:36Z
- **Catalogue:** v1.3-seed
- **Overall:** PASS
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** none
