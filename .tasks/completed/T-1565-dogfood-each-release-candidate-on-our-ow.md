---
id: T-1565
name: "Dogfood each release candidate on our own maps: re-save the 24 AEF process
  maps through the candidate designer (open, Clean layout, save), read shots at 1024/1440/1920,
  review, commit with the release; a release-job step"
description: >
  Operator, 2026-12-07: 'your own workflows are in a very old version ... eat your
  own dog food. The first thing we do is test out new versions on our own workflow
  drawings.' 21 of the 24 maps in examples/aef-processes/rendered were last saved
  2026-11-14. Harnesses open them and measure, but nobody opens, cleans, saves and
  looks. Chosen option 1: do it now for the 0.55.0-be.2 cut (after T-1559), then make
  it a step of tools/release-job.py so it cannot be skipped. Re-saving changes positions
  and bytes: goldens re-recorded deliberately in their own commit, and AEF gets the
  new maps (id/position notes) with the release. AEF's own projects under .agentic-framework/.context/designer/projects
  are AEF's: findings go to AEF, not edits.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, release, dogfood]
components: [tests/run-bridge-tests.sh, tests/test_t1565_dogfood_gate.py, tools/_t1556-corpus-positions.py, tools/_t1565-dogfood-gate.py, tools/_t1565-dogfood-shots.mjs]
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
created: 2026-12-07T08:51:08Z
last_update: 2026-12-10T09:51:23Z
date_finished: 2026-12-10T09:51:23Z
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
  - ts: '2026-12-07T22:15:21Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 0
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 2
      F3: 3
      F1: 0
    rationale: 'D1=0 (no-signal); D2=0 (no-signal); D3=0 (no-signal); D4=0 (no-signal);
      F-RECALL=0 (no-signal); F2=0 (no-signal); F4=2 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L1:keyword=lane); F3=3 (basis:
      task body — no hypothesis, so this score has no claim to be wrong about,L3:path=examples/aef-processes/rendered/*~examples/aef-processes/rendered/);
      F1=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1565: Dogfood each release candidate on our own maps: re-save the 24 AEF process maps through the candidate designer (open, Clean layout, save), read shots at 1024/1440/1920, review, commit with the release; a release-job step

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** operator, 2026-12-07 (chat): "your own workflows are in a very old version ... eat your own
dog food. The first thing we do is test out new versions on our own workflow drawings." Chosen: option 1 (do it for the
0.55.0-be.2 cut, then make it a release-job step).

**Problem / hypothesis:** harnesses open our 24 maps (`examples/aef-processes/rendered/`) and measure them, but nobody
opens one as a person does, cleans it, saves it and looks. 21 of the 24 were last written 2026-11-14. T-1559 showed the
cost: the harness passed while the prototype put a name on a lane line; only reading shots found it.
Measured 2026-12-07 (`tools/_t1556-corpus-positions.py --check`, all 24, src at T-1559 round 2): 20 maps are already at
Clean layout's positions; 4 would change (arc-lifecycle 12 numbers, assumption-validation 10, harvest-pipeline 24,
resume-status 10; steps 2-8 px lower: T-1556's room for the id line).
A larger gap: the 24 files are not designer saves (no BPMN DI; positions as `aef:position`). Baking them as real saves
changes their dialect (about 130-170 lines each), the corpus-wide decision parked in T-448. That is the operator's call.

**Goal:** every release candidate is tried on our own maps the way a person uses it before the release is cut, and our
maps carry the latest designer's layout.

**Expected outcome:** a release-job step that re-cleans the 24 maps through the candidate, proves a Clean fixpoint,
takes shots, and stops for a read; the maps committed with the release; AEF told what moved.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] The operator has chosen between positions-only re-clean (the T-1556 tool, dialect kept) and full designer saves (T-448's parked decision) — 2026-12-07 "proceed as suggested": (a) positions only for 0.55.0-be.2; full designer saves become their own decision after the cut, AEF told first
- [x] The 4 maps re-cleaned through the 0.55.0-be.2 candidate, each a Clean fixpoint, goldens re-recorded deliberately in their own commit (877653c82: maps, editor versions and rendered thumbnails; `_t1556-corpus-positions.py --check` "already at Clean's positions" for all four, 2026-12-10)
- [x] Shots of all 24 maps taken and read: opening state (opening zoom, smallest text >= 9 px) at 1024, 1440 and 1920, plus Fit at 1920 (`tools/_t1565-dogfood-shots.mjs`, 96 shots in `docs/reports/dogfood/0.55.0-be.2/`); read as two-map sheets of the Fit views; findings in `docs/reports/dogfood/0.55.0-be.2.md` (two flow labels under gateway diamonds, older than this candidate: T-1569)
- [x] `tools/release-job.py` has the dogfood step, with a test that a job without it is refused (`tools/_t1565-dogfood-gate.py` in both job kinds' preflight; `tests/test_t1565_dogfood_gate.py` D1-D8; 910184a18)
- [x] The dogfood record `docs/reports/dogfood/0.55.0-be.2.yaml` names this designer's sha256 and the green review, and `python3 tools/_t1565-dogfood-gate.py check --version 0.55.0-be.2` passes (fixpoint run included) — the three green verdicts of review round 7 (f5c9fc9c7); the gate takes a list (D9) and refuses `review: operator` (D10)

### Human
- [x] [REVIEW] The first 12 of our maps read well at Fit 1920 in the 0.55.0-be.2 candidate (sheets fit-01 to fit-06; no defect beyond the known ones named below)
  **Judged by:** the independent reviewer (`fw reviewer judge T-1565 --criterion 1`)
  **Steps:**
  1. Open these 6 sheets. Each shows two maps, Fit whole diagram at 1920, canvas only, inside a 40 px grey margin (the margin is the sheet, not the map; each sheet is 1450 x 1766):
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png`
     The same 6 sheets, byte for byte (same sha256), in the judge evidence area, so a seat that takes images at launch has them: `.context/working/judge-evidence/T-1565/fit-01-arc-lifecycle+assumption-validation.png` `.context/working/judge-evidence/T-1565/fit-02-audit-process+context-memory.png` `.context/working/judge-evidence/T-1565/fit-03-cross-host-dispatch+error-escalation-ladder.png` `.context/working/judge-evidence/T-1565/fit-04-fabric-blast-radius+git-commit-flow.png` `.context/working/judge-evidence/T-1565/fit-05-harvest-pipeline+healing-loop.png` `.context/working/judge-evidence/T-1565/fit-06-inception-lifecycle+inception-review.png`
     Full-size shots per map (`<map>-fit-1920.png`, `<map>-1920.png`) are in `docs/reports/dogfood/0.55.0-be.2/` for any detail.
  2. For each map: is every step, name, id and flow label legible and clear of lines, flows and other shapes; are the lanes and the pool whole? arc-lifecycle, assumption-validation and harvest-pipeline were re-cleaned for this candidate (steps 2-8 px lower).
  3. Known and filed, not defects of this candidate: cross-host-dispatch keeps a lane line through one caption (T-1564); harvest-pipeline has a flow label under a gateway (T-1569); git-commit-flow ('no ref (P-002 block)', 'blocked') and healing-loop ('advisory only') have flow labels on a lane line (T-1572); three long lane names end in an ellipsis: error-escalation-ladder's framework lane, harvest-pipeline's external lane, context-memory's episodic lane (T-1573); git-commit-flow's gateway `frw_gw_pre` has its purple constituents badge cut by the diamond's lower-left edge (T-1574, round 6; same in 0.55.0-be.1); context-memory shows its "declares no authority" notice (the map's own content).
  4. Measured in the full-size shot (round 5, one seat read it as crossing the border): healing-loop's end caption "Resolved & recorded (antifragile)" and its id end inside the pool, about 7 px from its right border (`docs/reports/dogfood/0.55.0-be.2/healing-loop-fit-1920.png`, x 1440-1600, y 250-310).
  **Expected:** no defect beyond the known ones, and the three re-cleaned maps at least as clean as before
  **If not:** name the map, the sheet, the element and its region; the release waits for it
  **Reviewer verdict:** green V-20261210-8370fa5e — reviewer-judge-t-1565-r5-antigravity-9f2dfc8d129d:antigravity (rung rung-5-panel:antigravity), digest 85dad6397817; dispatch judge-t-1565-r5-antigravity-9f2dfc8d129d; evidence: .context/reviews/evidence/T-1565/AC1-judge-t-1565-r5-antigravity-9f2dfc8d129d.md; ledger .context/reviews/verdicts.jsonl
- [x] [REVIEW] The other 12 of our maps read well at Fit 1920 in the 0.55.0-be.2 candidate (sheets fit-07 to fit-12; no defect beyond the known ones named below)
  **Judged by:** the independent reviewer (`fw reviewer judge T-1565 --criterion 2`)
  **Steps:**
  1. Open these 6 sheets. Each shows two maps, Fit whole diagram at 1920, canvas only, inside a 40 px grey margin (the margin is the sheet, not the map; each sheet is 1450 x 1766):
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png` (task-lifecycle and the tier-zero escalation map)
     - `docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png`
     The same 6 sheets, byte for byte (same sha256), in the judge evidence area, so a seat that takes images at launch has them: `.context/working/judge-evidence/T-1565/fit-07-promotion-pipeline+release-pipeline.png` `.context/working/judge-evidence/T-1565/fit-08-resume-status+review-emission.png` `.context/working/judge-evidence/T-1565/fit-09-revisit-due-scan+session-capture.png` `.context/working/judge-evidence/T-1565/fit-10-session-handover+task-gate.png` `.context/working/judge-evidence/T-1565/fit-11-task-lifecycle+escalation-map.png` `.context/working/judge-evidence/T-1565/fit-12-upgrade-process+verification-gate.png`
     Full-size shots per map (`<map>-fit-1920.png`, `<map>-1920.png`) are in `docs/reports/dogfood/0.55.0-be.2/` for any detail.
  2. For each map: is every step, name, id and flow label legible and clear of lines, flows and other shapes; are the lanes and the pool whole? resume-status was re-cleaned for this candidate (steps 2-8 px lower).
  3. Known and filed, not defects of this candidate: session-capture, promotion-pipeline (two) and release-pipeline keep a lane line through a caption (T-1564); verification-gate and the tier-zero escalation map have a flow label under a shape (T-1569); task-gate ('agent remediates', new since T-1459, named in the release notes), task-lifecycle ('re-check') and the tier-zero escalation map ('approve (... approve) + re-issue') have flow labels on a lane line (T-1572); release-pipeline's external lane name ends in an ellipsis (T-1573); the gateways `frw_gw_valid` (the tier-zero escalation map) and `frw_gw_rca` (verification-gate) have their purple constituents badge cut by the diamond's lower-left edge (T-1574, round 6; same in 0.55.0-be.1).
  4. Measured in the full-size shots (round 5, one seat read these as crossing a border or a lane line): task-lifecycle's end caption "Task completed (in completed/)" and its id end inside the pool, about 7 px from its right border (`docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png`, x 1440-1600, y 220-280); session-handover's end event `frw_end_handover`, its caption and its id, sit wholly in the Framework lane, the id about 9 px above the lane line (`docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png`, x 1440-1600, y 230-320).
  **Expected:** no defect beyond the known ones, and resume-status at least as clean as before
  **If not:** name the map, the sheet, the element and its region; the release waits for it
  **Reviewer verdict:** green V-20261210-b490b449 — reviewer-judge-t-1565-r5-antigravity-9f2dfc8d129d:antigravity (rung rung-5-panel:antigravity), digest c3665655a417; dispatch judge-t-1565-r5-antigravity-9f2dfc8d129d; evidence: .context/reviews/evidence/T-1565/AC2-judge-t-1565-r5-antigravity-9f2dfc8d129d.md; ledger .context/reviews/verdicts.jsonl
- [x] [REVIEW] All 24 of our maps open well at 1024 in the 0.55.0-be.2 candidate (sheets open1024-1 to open1024-3)
  **Judged by:** the independent reviewer (`fw reviewer judge T-1565 --criterion 3`)
  **Steps:**
  1. Open these 3 sheets. Each shows eight maps in the opening state at 1024 (the opening zoom draws the smallest text at 9 px, scrolled to the top-left; half size), inside a 40 px grey margin (each sheet is 2140 x 984):
     - `docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png`
     - `docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png`
     The same 3 sheets, byte for byte (same sha256), in the judge evidence area, so a seat that takes images at launch has them: `.context/working/judge-evidence/T-1565/open1024-1-arc-lifecycle..git-commit-flow.png` `.context/working/judge-evidence/T-1565/open1024-2-harvest-pipeline..review-emission.png` `.context/working/judge-evidence/T-1565/open1024-3-revisit-due-scan..verification-gate.png`
     Full-size shots per map (`<map>-1024.png`, `<map>-1440.png`) are in `docs/reports/dogfood/0.55.0-be.2/` for any detail.
  2. For each map: are the toolbar, the palette and the inspector whole and unclipped; does the map open with no "Restored your unsaved work" toast; is the visible part of the map legible?
  3. Known, not defects: context-memory shows its "declares no authority" notice (the map's own content); the version badge reads v0.55.0-be.1 because the release job's first step bumps it (the candidate is the designer whose sha256 the record names).
  **Expected:** every map opens whole and legible, with no defect beyond the known ones
  **If not:** name the map, the sheet, the element and its region; the release waits for it

  History of earlier rounds (details in `docs/reports/dogfood/0.55.0-be.2.md`): round 1 red (a toast, a missed label: shots retaken with storage cleared); round 2 red (six flow labels on lane lines: T-1572); round 3 undecided (96 images, no seat opened them all: 15 sheets); round 4 amber (lane names cut short: T-1573); round 5 undecided (one seat's regions fell past the sheet edge: sheets padded, criterion split in three); round 6 amber on criteria 1 and 2 (the gateway constituents badge cut by the diamond edge, older than this candidate: T-1574, now known; codex opened no image in rounds 3-6 because the runtime attaches only images cited in the judge evidence area: the sheets are cited there too).

<!-- Human section guidance kept below -->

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
  **Reviewer verdict:** green V-20261210-4d998cc3 — reviewer-judge-t-1565-r5-antigravity-9f2dfc8d129d:antigravity (rung rung-5-panel:antigravity), digest d399bba27166; dispatch judge-t-1565-r5-antigravity-9f2dfc8d129d; evidence: .context/reviews/evidence/T-1565/AC3-judge-t-1565-r5-antigravity-9f2dfc8d129d.md; ledger .context/reviews/verdicts.jsonl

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
python3 tests/test_t1565_dogfood_gate.py
python3 -c "import yaml; d = yaml.safe_load(open('docs/reports/dogfood/0.55.0-be.2.yaml')); assert d['version'] == '0.55.0-be.2' and isinstance(d['review'], list) and d['review']"
test -f tools/_t1565-dogfood-shots.mjs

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

**Recommendation:** GO — accept the 0.55.0-be.2 dogfood; every finding is measured and filed.
**Rationale:** Three review rounds found the defect classes on our 24 maps; each was then measured over all 24, so the
known list is complete, not sampled. One defect is new in this candidate (task-gate's flow label on a lane line, from
T-1459, cosmetic); everything else is in 0.55.0-be.1 too. Round 3 could not decide (no seat opened every shot); the
operator chose option 1 on 2026-12-08 ("proceed as suggested": accept, lane names a known item).
**Evidence:**
- 4 maps re-cleaned through the candidate, each a Clean fixpoint (877653c82); 20 already at Clean's positions.
- 96 clean shots (no restored-draft toast) in `docs/reports/dogfood/0.55.0-be.2/`; report `docs/reports/dogfood/0.55.0-be.2.md`.
- Known, filed: T-1564 (5 captions on lane lines), T-1569 (6 flow labels under shapes, 3 maps), T-1572 (6 flow labels on lane lines, 5 maps; task-gate's new from T-1459), T-1573 (2 long lane names cut short).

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

### 2026-12-07T08:51:08Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1565-dogfood-each-release-candidate-on-our-ow.md
- **Context:** Initial task creation

### 2026-12-07T22:15:20Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-10T09:51:23Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-cd7240a6
- **Timestamp:** 2026-12-10T09:51:35Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#4 (Agent)** — `tools/release-job.py` has the dogfood step, with a test that a job without it is refused (`tools/_t1565-dogfood-gate.py` in both job kinds' preflight; `tests/test_t1565_dogfood_gate.py` D1-D8; 910184
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/release-job.py in: `tools/release-job.py` has the dogfood step, with a test that a job without it is refused (`tools/_t1565-dogfood-gate.py` in both job kinds' preflight`
- **AC#5 (Agent)** — The dogfood record `docs/reports/dogfood/0.55.0-be.2.yaml` names this designer's sha256 and the green review, and `python3 tools/_t1565-dogfood-gate.py check --version 0.55.0-be.2` passes (fixpoint ru
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/_t1565-dogfood-gate.py in: The dogfood record `docs/reports/dogfood/0.55.0-be.2.yaml` names this designer's sha256 and the green review, and `python3 tools/_t1565-dogfood-gate.p`
