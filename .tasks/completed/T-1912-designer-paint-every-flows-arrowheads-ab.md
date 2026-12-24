---
id: T-1912
name: "Designer: paint every flow's arrowheads above every flow label's background,
  not only its own label's"
description: >
  T-1911 lifts a labelled flow's arrowheads above its OWN label's background. The
  independent reviewer on T-1910 (V-20261224-1cbc73fe) found a neighbouring label
  still covering half an arrowhead: verification-gate, the flow entering frw_gw_rca
  under 'RCA/evolution/inception' (fit-12, 825,1070,14,12). The operator accepted
  it into known item T-1569 for stable 0.55.0 (2026-12-24). Fix for the next release:
  put every flow's arrowhead carrier (the .edge-head clone, also for unlabelled flows)
  in one layer drawn after all flows and labels; extend tools/_t1911-arrowhead-above-label-cdp.mjs
  leg 1 to any label background, not only the own one.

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
created: 2026-12-24T14:22:00Z
last_update: 2026-12-24T23:13:08Z
date_finished: 2026-12-24T23:13:08Z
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
  - ts: '2026-12-24T20:48:36Z'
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

# T-1912: Designer: paint every flow's arrowheads above every flow label's background, not only its own label's

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** The independent reviewer on T-1910 (V-20261224-1cbc73fe) found half an arrowhead on
verification-gate covered by a neighbouring flow's label ('RCA/evolution/inception', the flow entering frw_gw_rca, Fit
1920). The operator accepted it into known item T-1569 for stable 0.55.0 (2026-12-24) and asked for the fix in the next
release.

**Problem / hypothesis:** T-1911 paints a labelled flow's arrowheads on a clone of its line appended after its OWN label.
Each flow is still one group in #g-edges, painted in order, so any later flow's label background is painted over every
earlier flow's arrowheads, labelled or not.

**Goal:** no flow label's background covers any flow's arrowhead.

**Expected outcome:** every flow's arrowhead carrier (the .edge-head clone, now also for unlabelled flows) sits in one
layer, the last child of #g-edges, drawn after every flow line and every flow label; arrowheads keep their size, colour,
selection and traversed looks; saved bytes unchanged.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] Every flow's arrowheads are painted on its .edge-head clone in one layer (g.edge-heads) appended last to #g-edges;
      the line keeps its marker attributes but stops painting them (.head-above); the clone carries the selected,
      dragging, floating and traversed looks (stroke width and opacity)
      (renderEdges(); CSS .edge-head.selected/.dragging/.floating/[data-instance=traversed]; _t598 9/9, picture export green)
- [x] tools/_t1911-arrowhead-above-label-cdp.mjs extended: leg 1 asserts every flow's end arrowhead is painted after
      EVERY flow label background (not only its own); it fails on 0.55.0-be.5 and passes on the fix; legs 2 and 4 hold for
      all flows; a new leg checks a selected flow's arrowhead carrier switches to the selected markers and width
      (24 maps, 319 flows, 136 labels: be.5 leg 1 FAIL for 247 flows, legs 2-5 pass; fix 5/5 PASS)
- [x] Saved bytes unchanged (byte-identity goldens green); tools/person-sees-gate.sh exit 0; browser tier and core green
      (tools/pool/round.sh)
      (_t358 byteid PASS; person-sees gate exit 0, 346 s; round at 9e86a16a2: core green pool and local 1136 s, browser
      green on the pool 201/201; local browser red on one leg, _t263-save-target, a 120 s CDP timeout at load ~38, 3/3
      green alone, unrelated to T-1912 (an earlier local red, _t396, was a SIGPIPE flake fixed as T-1918); the operator
      chose to push on that evidence, 2026-12-25; pushed bcffea525..109c414a8)

### Human
- [x] [REVIEWER] Every arrowhead that a NEIGHBOURING flow label used to cover is now whole, and nothing else changed
  **Steps:**
  1. Open each before/after sheet listed in the task's `## Visual Verification` (crops enlarged 4x, BEFORE be.5 top,
     AFTER this fix bottom), one per region whose pixels changed between be.5 and this fix over 24 maps x 1024/1440/1920/Fit.
  2. In each pair check: the AFTER arrowhead is a whole triangle where the BEFORE one was cut by a label's box; same size
     and position; label text, its box and the lines otherwise the same.
  3. One intended change besides (round 1 amber, V-20261224-ca77a3e5): in the TRAVERSED state an unlabelled flow's
     arrowhead was painted at the line's 90% opacity in be.5 (a labelled one, on its own copy, was already solid); now
     every arrowhead is solid, one uniform colour with no line showing through, 14 shades brighter than be.5's
     unlabelled ones. Sheet `verification-gate-traversed-other-head-before-after.png` shows one such head.
  **Expected:** every AFTER arrowhead whole and one uniform colour; no other change visible in any pair besides the
  intended one in step 3.
  **If not:** name the sheet, the width and what differs.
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
  **Reviewer verdict:** green V-20261224-ad521020 — reviewer-judge-t-1912-r3-edc4fc755b69:reviewer (rung rung-3-termlink-single-reviewer), digest 6866574af9dc; dispatch judge-t-1912-r3-edc4fc755b69; evidence: .context/reviews/evidence/T-1912/AC1-judge-t-1912-r3-edc4fc755b69.md, .context/reviews/evidence/blobs/b0e5cad029d8479cd4b17758329e930ff2145a6056cb3b701f85fcd7d4dd1428.webp, .context/reviews/evidence/blobs/eb988c8e79e391496d8dd405ccb6e7e9e48181875f37be61195fd9454c763c1f.webp, .context/reviews/evidence/blobs/932024df072a029caf39fca12e2af1b78f40505ee2178fdfa28724f46acb4682.webp, .context/reviews/evidence/blobs/c5bad00908ce8d36bbac4846d729fdc5bd162660c052cd000d8683f3a1cf8ace.webp; ledger .context/reviews/verdicts.jsonl

## Verification

<!-- T-4906: guidance is an HTML comment so GitHub does not render its `#` lines as
     headings; the completion gate strips HTML comments before running anything.
     Write your commands BELOW this comment, one per line.
# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# The completion gate runs each command — if any exits non-zero, completion is blocked.
# End a line with `# needs: fixture` if it must not be re-run unattended later by the audit (CTL-013, verify-queue); the gate still runs it (T-5268).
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
node tools/_t1911-arrowhead-above-label-cdp.mjs
python3 tools/_t598-source-marker.py
node tools/_t358-byteid-thirdparty.mjs
node tools/_t1440-picture-export-cdp.mjs

## Visual Verification

Shots: 24 corpus maps x opening state at 1024/1440/1920 + Fit 1920 (`tools/_t1565-dogfood-shots.mjs`), shot with
0.55.0-be.5 (`build/t1912/before/`) and with this fix (`build/t1912/after/`), compared pixel by pixel: the only strong
change in 96 pairs is on verification-gate at 1920 (1132,251 19x16) and Fit 1920 (1005,223 18x15), the arrowhead of the
flow into the gateway 'RCA / evolution / inception gates pass?' (e_10). Every other pair is identical, or differs by one
shade (max 1) in the top-toolbar anti-alias strip seen in T-1911's compare too.
States the change touches, verification-gate around the gateway, element shots at 1024/1440/1920, be.5 vs fix
(`build/t1912/state-before/`, `build/t1912/state-after/`): e_10 selected; every flow traversed (instance overlay,
T-1428). Strong changes (over 40 shades) only at that arrowhead. In the traversed shots the other arrowheads differ by
14 shades: be.5 painted an unlabelled traversed flow's head at the line's 90% opacity, now every head is solid (round-1
reviewer amber: a translucent copy over the line let the green line show through the head; fixed, and _t1911 leg 6
asserts every carrier is opaque in the traversed state, failing on fafd9fac6 for 319 carriers).
Sheets (crops enlarged 4x, BEFORE be.5 top, AFTER bottom), read one by one:
- `.context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png`: 1920 and Fit; before, the
  neighbouring label 'RCA/ev…' cut the lower half of the arrowhead; after, a whole triangle, same size and place;
  label text, its box and the line unchanged.
- `.context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png`: 1024/1440/1920; the selected
  (accent) arrowhead whole after, cut before; endpoint handles and the line unchanged.
- `.context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png`: 1024/1440/1920; the arrowhead
  whole after, cut before; one uniform colour, no line band through it; green traversed line unchanged.
- `.context/working/judge-evidence/T-1912/verification-gate-traversed-other-head-before-after.png`: 1920; an unlabelled
  traversed flow's arrowhead, before at 90% opacity, after solid (the intended 14-shade change); size and place same.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| opening | flow arrowheads | ok | ok | ok | changed only at verification-gate 1920 (and Fit), now whole |
| flow selected | arrowhead, handles | ok | ok | ok | selected head whole, accent colour, same size |
| flows traversed | arrowheads | ok | ok | ok | head whole, same size, solid (was 90% for unlabelled flows) |

## RCA

**Symptom:** on verification-gate at 1920 and Fit, a neighbouring flow's label ('RCA/ev…') hid the lower half of the
arrowhead of the flow into the gateway 'RCA / evolution / inception gates pass?' (reviewer V-20261224-1cbc73fe on T-1910).

**Root cause:** each flow is one SVG group in #g-edges (line, label background, label text), painted in document order.
T-1911 moved a labelled flow's arrowheads above its OWN label (a clone appended inside the same group), but every later
group, including its label's opaque background, is still painted over every earlier flow's arrowheads.

**Why structurally allowed:** T-1911's check (leg 1 of `_t1911`) compared a flow's arrowhead only with its own label;
nothing compared it with other flows' labels, and the pixel compare looked only at the regions T-1911 changed.

**Prevention:** `_t1911` leg 1 now asserts every flow's end arrowhead is painted after every flow label background in
the document (fails on be.5 for 247 of 319 flows; browser leg _leg_238), plus a selected-state leg.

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

### 2026-12-24T14:22:00Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1912-designer-paint-every-flows-arrowheads-ab.md
- **Context:** Initial task creation

### 2026-12-24T20:48:34Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-24T23:13:08Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-3be0c536
- **Timestamp:** 2026-12-24T23:13:46Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#3 (Agent)** — Saved bytes unchanged (byte-identity goldens green); tools/person-sees-gate.sh exit 0; browser tier and core green
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: Saved bytes unchanged (byte-identity goldens green); tools/person-sees-gate.sh exit 0; browser tier and core green`
- **AC#1 (Human)** — [REVIEWER] Every arrowhead that a NEIGHBOURING flow label used to cover is now whole, and nothing else changed
  - **reviewer-prose-mismatch** (partial, heuristic) — `matched='reads' in: every AFTER arrowhead whole and one uniform colour; no other change visible in any pair besides the   intended one in step 3.`
