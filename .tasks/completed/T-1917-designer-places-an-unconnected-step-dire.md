---
id: T-1917
name: "Designer places an unconnected step directly under a document, covering the
  bottom of the document's label (AEF-ontology-agent's glossary map)"
description: >
  Seen by AEF-ontology-agent while field-testing T-1592 on be.4 (msg 3d981208, their
  T-197, map @a0dd666, 1440 px, 80% zoom): the unconnected step lands directly under
  the document 'candidates file' and covers the bottom of its label. Check the placement
  of steps with no flow (aef:position / no DI) against documents' boxes (T-1596 class).

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: []
components: [src/aef-workflow-designer.html]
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
created: 2026-12-24T20:36:10Z
last_update: 2026-12-25T12:49:03Z
date_finished: 2026-12-25T12:49:03Z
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
  - ts: '2026-12-25T09:58:18Z'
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

# T-1917: Designer places an unconnected step directly under a document, covering the bottom of the document's label (AEF-ontology-agent's glossary map)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** AEF-ontology-agent, field-testing T-1592 on be.4 (msg 3d981208, their T-197; map
glossary-term-ratification.bpmn @a0dd666, 1440 px, 80% zoom): the unconnected step (agt_10_owner) is drawn directly
under the document 'candidates file' and covers the bottom of its label.

**Problem / hypothesis:** the map has no DI; steps carry `aef:position`. If the file gives agt_10_owner the same
position as another step, or a position where the designer then places the document, the overlap comes from the file
or from document placement (T-1596 class: a document never stands on a flow), not from step placement.

**Goal:** find which element's placement makes the overlap, and fix it if it is the designer's.

**Expected outcome:** either the document or the step moves clear (a designer fix with a check), or a recorded reason
(the file places them there) told to the agent. Their current map (9f2c5d3) is checked too.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] The overlap reproduced or not on @a0dd666 and @9f2c5d3 in the 0.55.0 designer (1440, Fit and 80%), with the
      boxes of the step, the document and its label measured; where each position comes from recorded here
      (@a0dd666: reproduced. The file places agt_10_owner at aef:position (800,280), 160 px under agt_4_candidates
      (800,120); documents have no position in the file, so dataLayout draws 'candidates file' under its writer at
      y = 120 + 64 + 34 = 218; page and label reach y 285, the step's box starts at 280 and, drawn above the data layer,
      covers the label's bottom. @9f2c5d3: no overlap (the step is connected and stands elsewhere). Our 24 maps have no
      documents; of the 9 test maps with documents, kitchen-sink had 3 more such overlaps on 0.55.0.)
- [x] If the designer places one of them onto the other: fixed, with a check that fails on 0.55.0 and passes on the
      fix, byte-identity goldens green, person-sees gate exit 0, round green. If not: the reason recorded and the
      agent told
      (Fixed in dataLayout (a row moves clear of other steps), the caption pass (document labels are obstacles), the
      document links (a link meeting another task's bottom ends beside its caption) and placed notes (box fits its text).
      _t1369 legs 8 and 9 fail on 0.55.0 and pass now; _t358 byte identity PASS; person-sees gate exit 0 (283 s);
      round at 87ae33c3d green on pool and local (core 1567 s, browser 4581 s); reviewer green V-20261225-4d6e5296
      after red and amber rounds. The agent is told when it ships.)

### Human
- [x] [REVIEWER] Where a step stood on a document or its label, the document now stands clear, and nothing else got worse
  **Steps:**
  1. Open each sheet (BEFORE 0.55.0 above, AFTER this fix below; crops enlarged):
     - `.context/working/judge-evidence/T-1917/glossary-a0dd666-1440-before-after.png`
     - `.context/working/judge-evidence/T-1917/glossary-a0dd666-1920-before-after.png`
     - `.context/working/judge-evidence/T-1917/glossary-a0dd666-fit-before-after.png`
     - `.context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png`
     - `.context/working/judge-evidence/T-1917/kitchen-sink-fit-before-after.png`
  2. Check in each AFTER: the document (page or cylinder) and its label stand clear of every step box and id caption;
     its dotted line still reaches the task it belongs to; nothing it moved next to (a note, another document, a flow,
     a label) is now covered or touching.
  Context: documents are drawn by the designer (the file gives them no place) under the task that writes them; a row
  now moves sideways to the nearest clear place when another step stands there (drawing only: nothing saved changes).
  On the ontology agent's map the step's note also moves (to the step's left), because notes avoid documents (T-1592).
  A pixel compare of 4 maps x 4 views changed only these regions.
  Round 1 was red (V-20261225-d14f2b94): on kitchen-sink the id caption la2_2_activity, moving off the neighbouring
  event, landed on the end of the moved label "Data Object Reference". Step id captions now count document labels as
  obstacles, so that caption takes another clear place: right of its step's box, at the top (kitchen-sink sheet). No
  document label touches a step, an id caption, a name or a flow label on the 4 maps at 1024/1440/1920 (it did in 7
  places per width on 0.55.0, and once in round 1); _t1369 leg 9 checks it at Fit on kitchen-sink.
  Round 2 was amber (V-20261225-c3d0c496), three points, each answered: (1) on the fixture the moved document's link to
  "Report collisions" ran up under that step's id caption: a document link that meets another task's bottom edge now
  ends beside the caption, on the document's side, as an anchor's link already did (T-1381); _t1369 leg 8 checks the
  link's end against the caption (it fails on round 2: x 471 under the caption at 462..528; now 448). (2) The 1440
  sheet now shows the whole map at 1440 (the opening view there shows only its left part, which is why the moved
  document was out of the crop). (3) A placed note's box is now as wide as its text as drawn (measured, its lines kept),
  so a note left of its step has its link reach the text: the gap was 37 px, now 3-5 px.
  **Expected:** every AFTER document clear and readable, every link intact, nothing newly covered.
  **If not:** name the sheet and what is covered.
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
  **Reviewer verdict:** green V-20261225-5d48047b — reviewer-judge-t-1917-r3-a3fb97e97c2d:reviewer (rung rung-3-termlink-single-reviewer), digest 2985f711c920; dispatch judge-t-1917-r3-a3fb97e97c2d; evidence: .context/reviews/evidence/T-1917/AC1-judge-t-1917-r3-a3fb97e97c2d.md, .context/reviews/evidence/blobs/88ebb407e67e52e6ea986821dea7ebfc9df8629dd01dfbb173a72f9dcf158e2b.webp, .context/reviews/evidence/blobs/036695cdabb4b8f8d607b765d1eb55ecc34a49017bd66c76135b3ab4848cbf87.webp, .context/reviews/evidence/blobs/5ab0a6ebb8f50bdb489a3b17b92b7ad303a03f2737f4cabd6f0b28146066612f.webp, .context/reviews/evidence/blobs/ab2f266442bfdf35a6a5322c7f912853de20f9b6841d9da6d6c7c0d27ff55318.webp, .context/reviews/evidence/blobs/bf3e6cc7b793af6e248ef4a7e4da66f6f07ac923b01a0bf37edc26213076e9b7.webp; ledger .context/reviews/verdicts.jsonl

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
node tools/_t1369-documents-cdp.mjs > /tmp/.t1917.out 2>&1 && grep -q '"ok": *true' /tmp/.t1917.out
node tools/_t1381-data-stores-cdp.mjs
node tools/_t358-byteid-thirdparty.mjs

## Visual Verification

Shots: `tools/_t1565-dogfood-shots.mjs` over build/t1917/maps (glossary @a0dd666, glossary @9f2c5d3, kitchen-sink, the
T-1917 fixture) at 1024/1440/1920 and Fit 1920, with 0.55.0 (build/t1917/before) and this fix (build/t1917/after),
compared pixel by pixel: changes only on glossary @a0dd666 (1440, 1920, Fit), the fixture (all four) and kitchen-sink
(Fit); glossary @9f2c5d3 identical.
- glossary @a0dd666 1920: 'candidates file' was under "Name who owns the concept" with its label cut; now right of
  its writer, between it and "Report collisions", label whole; the note moved to the step's left, beside it.
- kitchen-sink Fit: a data store and a document were drawn behind Activity_0vheewc; now left of it, both labels whole;
  the activity's id caption, which in round 1 landed on "Reference", now stands right of its box at the top.
- fixture 1440: the document now right of "Write the candidates", clear of "Name the owner".

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| opening | documents and labels | ok | ok | ok | moved clear where a step stood on them |

## RCA

**Symptom:** on the ontology agent's map @a0dd666 an unconnected step stood on the label of the document
'candidates file' (their T-197, msg 3d981208).

**Root cause:** dataLayout places a document row under the task that writes it and moves it only to clear flows that
leave the task's bottom (T-1596); it never looked at other steps, and a step the file places there is drawn above the
data layer.

**Why structurally allowed:** the document harness (_t1369) checked flows (leg 7) but not steps; our 24 maps have no
documents, so the dogfood pass could not see it.

**Prevention:** dataLayout moves the row sideways to the nearest place clear of every other step and its caption;
_t1369 leg 8 (fixture tests/fixtures/t1917/doc-under-step.bpmn) fails on 0.55.0 and passes now.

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

### 2026-12-24T20:36:10Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1917-designer-places-an-unconnected-step-dire.md
- **Context:** Initial task creation

### 2026-12-25T09:58:17Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-25T12:49:03Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-4d4aaab8
- **Timestamp:** 2026-12-25T12:49:19Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 1

**Per-AC findings:**

- **AC#1 (Human)** — [REVIEWER] Where a step stood on a document or its label, the document now stands clear, and nothing else got worse
  - **reviewer-prose-mismatch** (partial, heuristic) — `matched='reads' in: every AFTER document clear and readable, every link intact, nothing newly covered.`
