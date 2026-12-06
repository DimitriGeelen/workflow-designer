---
id: T-1558
name: "Two flows end on the same point of a step's side when the router snaps both
  onto its centre line (tier0-escalation, verification-gate; audit-process at wider
  stack spacing)"
description: >
  Found on T-1556's review (2026-12-05, dispatch judge-t-1556-r3-9da9bea268f8, finding
  1): with stacked steps 20 px apart, audit-process's flow Compliance -> Join arrived
  at the join's centre port, on top of Learning -> Join for its whole last run (692..820,
  y 362.4), and one of the five ports stood empty. Measured: the natural exit side
  of Compliance flips from E to S once it stands a little higher above the join (exitDirection
  by box aspect: at 20 px, not at 18), its route then reads as a nearly straight run
  into the join and is snapped onto the centre line (straightening, STRAIGHTEN_TOL),
  where the flow from the lowest step already is. In the grouping it sits in n_compliance:S
  while it is drawn leaving E. Not new: at the 'roomy' stack setting the released
  designer does it on the same map, and the committed corpus has one such pair in
  tier0-escalation and one in verification-gate (measure: two flows of one node whose
  end points round to the same pixel). T-1556 chose 18 px, where audit-process keeps
  five arrivals, and holds that with _t1556-stack-room-cdp S7. To fix here: an end
  is not snapped onto a point another end of that side already holds (it keeps its
  spread port), and the side an end is grouped under is the side it is drawn on; then
  a corpus-wide leg: no two flow ends on one point.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, router, bug]
components: [src/aef-workflow-designer.html, tools/_endpoint-overlap-verify-cdp.mjs]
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
created: 2026-12-05T16:14:54Z
last_update: 2026-12-06T19:19:02Z
date_finished: 2026-12-06T19:19:02Z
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
  - ts: '2026-12-06T17:53:49Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 1
      F4: 0
      F3: 0
      F1: 0
    rationale: 'D1=1 (body:fix-without-learning); D2=0 (no-signal); D3=0 (no-signal);
      D4=0 (no-signal); F-RECALL=0 (no-signal); F2=1 (body/components:component-fabric-incidental);
      F4=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal); F3=0 (basis: task body — no hypothesis, so this score
      has no claim to be wrong about,L0: no signal); F1=0 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1558: Two flows end on the same point of a step's side when the router snaps both onto its centre line (tier0-escalation, verification-gate; audit-process at wider stack spacing)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** see the description (T-1556 review round 1, finding 1).
**Re-measured 2026-12-05 after T-1459** (own-step rule, 8 px from a hand-routed end, ends on one line ordered by
where they turn): flow ends sharing one point on the 24 corpus maps plus the Greenfield fixture: the same three pairs
before and after (fabric-blast-radius g_card e6+e7 at 824,302; tier0-escalation n_match e_03+e_04 at 414,302;
verification-gate g_sovereign e_02+e_03 at 173,204), all three two OUTGOING flows from one point. audit-process
cleaned at the roomy setting: five flows into the join on five points now (before: two on 820,362.4), two of them
entering the join's top and bottom. So the roomy case of this task is gone; the three corpus pairs are what is left.

**Problem / hypothesis (measured 2026-12-06):** in all three pairs two OUTGOING flows leave one side of a step or
gateway: one runs straight across to a step on the centre line, the other turns. The spread puts them a pitch apart,
then the straight one is snapped back onto the centre line (a flow that runs straight across keeps it), and the
turning one is drawn from that same point (fabric-blast-radius g_card e6+e7: e6 hand-routed, kept on the centre by
the spread; tier0-escalation n_match e_03+e_04; verification-gate g_sovereign e_02+e_03). T-1456 already keeps a
straight end on the centre line and moves the others an arrowhead beside it, but only on a side where incoming and
outgoing ends mix.

**Goal:** no two flow ends of one step on one point.

**Expected outcome:** on such a side the straight flow keeps the centre line and the turning flow starts a pitch
beside it, on the step's outline.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] (`_t1456` C4: 0 of 340 flows; the source before this change fails it with the three pairs) On the 24 corpus maps and both Greenfield fixtures, no two flow ends of one step share a point (3 pairs today)
- [x] (363 flows; 17 change in 9 maps; flow crossings 9 -> 9, straight flows bent 0, new step cuts 0, new own-step 0; `_t1561` O1 and `_t1456` C1-C3 green; `_t1560` and `_t1069` green) Every drawn flow compared before/after: no new step crossing, flow crossing, bent straight flow, flow through its own step, or end off a gateway's outline; the number changed recorded
- [x] (`_t1456` C4; gate exit 0; `_t1129` lists the rerouted flows; browser and core green on the pool and here at b9de6ce07; pushed ca3b418aa) A browser leg holds it and fails on 0.55.0-be.1; the person-sees gate exits 0; the export-identity legs list the rerouted flows by measure; browser and core green on the pool and here before the push

### Human
- [x] [REVIEW] Two flows that started from one point now start from two, and nothing near them reads worse
  **Judged by:** the independent reviewer (`fw reviewer judge T-1558 --criterion 1`), on the screenshots listed in `## Visual Verification`
  **Steps:**
  1. In `docs/reports/T-1558-evidence/` open each pair `<place>-before-x4.png` / `<place>-after-x4.png` (Export > PNG at 4x, cropped): `fabric-card` (fabric-blast-radius, "fabric card exists for file?"), `escalation-match` (the escalation map's "Matches a destructive pattern?"), `verification-owner` (verification-gate, "owner == human?")
  2. In each "before": two flows leave the gateway's right corner from one and the same point, so they read as one line splitting later
  3. In each "after": the two flows leave from two points on the gateway's outline, each with its own start mark; the one that runs straight across keeps the corner's centre
  4. `<map>-before-<w>.png` / `<map>-after-<w>.png` (fabric, escalation at 1024, 1440, 1920; verification at 1920, the opening zoom, scrolled to the gateway), and `verification-before-fit-<w>` / `verification-after-fit-<w>` at 1024 and 1440 (Fit whole diagram: at those widths the gateway "owner == human?" stands behind the sticky lane headers at the opening zoom, the map cannot scroll further left): the same at normal size; every name, id and flow label whole and on its own flow or shape (on the escalation map the gateway's name moved left, clear of the turning flow's new line)
  **Not judged here:** where flows run between their ends; crossings present in "before" too
  **Expected:** in every "after", no two flows start or end on one point; nothing that was right in "before" is worse
  **If not:** name the screenshot, the flows and what is shared, covered or worse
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
  **Reviewer verdict:** green V-20261206-138cfa84 — reviewer-judge-t-1558-r3-e28949da35fd:reviewer (rung rung-3-termlink-single-reviewer), digest b54c41f7e7f4; dispatch judge-t-1558-r3-e28949da35fd; evidence: .context/reviews/evidence/T-1558/AC1-judge-t-1558-r3-e28949da35fd.md, .context/reviews/evidence/T-1558/fabric-card-after-zoom-judge-t-1558-r3-e28949da35fd.png, .context/reviews/evidence/T-1558/verification-owner-after-zoom-judge-t-1558-r3-e28949da35fd.png, .context/reviews/evidence/T-1558/verification-1920-owner-after-zoom-judge-t-1558-r3-e28949da35fd.png, .context/reviews/evidence/T-1558/escalation-1440-gateways-after-zoom-judge-t-1558-r3-e28949da35fd.png; ledger .context/reviews/verdicts.jsonl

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
grep -q "T-1558: a hand-routed end keeps the centre" src/aef-workflow-designer.html
grep -q "C4 \[" tools/_t1456-routing-lanes-sides-cdp.mjs
grep -q "T1558_REROUTED" tools/_t1129-optional-select-empty-cdp.mjs
test -f docs/reports/T-1558-evidence/verification-owner-after-x4.png

## Visual Verification

`docs/reports/T-1558-evidence/`: "before" is the designer before this change (with T-1561), "after" the designer now.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| fabric-card before (x4) | "has card" and "no card" leaving the gateway | overlap | overlap | overlap | both from the right tip; "has card" splits off upward 22 px later |
| fabric-card after (x4) | the same | ok | ok | ok | "no card" straight from the tip; "has card" from a point 8 px up the upper slope, its own start mark |
| escalation-match after (x4) | "destructive match" and "no match" | ok | ok | ok | "destructive match" straight from the tip; "no match" from the lower slope, then down; the gateway's name now right-aligned left of its centre, clear of that line |
| verification-owner after (x4) | "agent-owned" and "human-owned (R-033)" | ok | ok | ok | "agent-owned" straight from the tip; "human-owned" from the upper slope 12 px up, its start mark clear of the other (round 1: 8 px, the two marks touched) |
| all three maps, after at 1024/1440/1920 | names, ids, flow labels | ok | ok | ok | whole; only the ends moved (by up to 12 px) and the one gateway name |

**Review, round 1 (2026-12-06, rung 3): amber.** fabric-card and escalation-match met. verification-gate: (1) the
1024 and 1440 shots did not show the gateway (behind the lane headers; the map cannot scroll further left): replaced by
Fit shots at those widths; (2) the two start marks, 8 px apart on the diamond's slope, touched. On a gateway or an
event the gap between ends of one role now takes the full 12 px when the shape's outline has room (half its width less
8 px), the pitch only when it does not. Only verification-gate's flow_3 and upgrade-process's flow_9 move for it
(both already in the export leg's list); `_t1456` C1-C4 and `_t1561` green.

Read: the six x4 crops (verification-owner retaken); `verification-after-1920`. Held at every width by `_t1456` C4 (map coordinates). Person-sees
gate exit 0 on this source.

**How it was found (2026-12-06):** first hypothesis (the straight-end rule of T-1456 applies only to sides mixing
incoming and outgoing ends) was wrong for two of the three: there one of the two flows is hand-routed (a stored bend
or detour), keeps the centre, and the automatic one, moved a pitch away by T-1459's rule, was snapped back onto the
centre by the straight-line snap. The third (verification-gate) was the first hypothesis, plus a gateway side too
short for the 12 px arrowhead gap. Fixed: (1) a hand-routed end moves a pitch toward the side its route turns to when
an automatic end on that side runs straight across, which keeps the centre; (2) the straight-end rule applies to any
side, and between ends of one role uses the pitch when 12 px does not fit.

## RCA

**Symptom:** two flows drawn from one point of a gateway, reading as one line that splits later (fabric-blast-radius,
the escalation map, verification-gate).

**Root cause:** three placement rules each right alone: the spread (ends a pitch apart), hand-routed ends kept on the
centre, and the straight-line snap (a nearly straight flow is drawn as one straight line). Together they put a
straight flow back on the centre where a hand-routed or spread sibling already stood. T-1456's rule for exactly this
was limited to sides that mix incoming and outgoing ends.

**Why structurally allowed:** the routing checks counted an incoming end close to an outgoing start (T-1456 S), not
two ends of one role; T-1556's review saw it at another stack spacing and filed it.

**Prevention:** `_t1456` C4 counts any two flow ends of one step on one point on every corpus map and the fixture.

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

### 2026-12-05T16:14:54Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1558-two-flows-end-on-the-same-point-of-a-ste.md
- **Context:** Initial task creation

### 2026-12-06T17:53:48Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-06T19:19:02Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-b1d5ecca
- **Timestamp:** 2026-12-06T19:19:08Z
- **Catalogue:** v1.3-seed
- **Overall:** PASS
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** none
