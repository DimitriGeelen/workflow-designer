---
id: T-932
name: "Ownership follows the need for human judgement, not the filing: owner stays
  human only while an open criterion has an INTRINSIC operator-only reason"
description: >
  Operator ruling 2026-09-29, extending T-931. T-931 reverted owner: agenthuman when
  no Human criterion was open. That is too narrow. Ownership must also revert when
  every open Human criterion could be settled by an external reviewer at acceptable
  risk - PD-302's delegation applied to the ownership field, not just to criteria.
  A criterion is only the operator's for an INTRINSIC reason (taste, inception-decision,
  sovereignty-field, tier0-or-bypass, release-surface, render-surface, act-in-the-world).
  'Filed under ### Human' is a filing fact, not a judgement requirement, and neither
  is 'unclassified' - the delegation surface reports 37 unclassified open Human criteria
  against only 8 taste, so the largest operator-only bucket is the one the predicate
  could not bucket. Absence of classification defaulting to the operator is the same
  defect as absence of an open criterion defaulting to the operator, one level down.

status: captured
workflow_type: build
current_node: frw_1_start
owner: agent
horizon: now
tags: []
components: []
related_tasks: []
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
created: 2026-09-29T17:51:40Z
last_update: 2026-12-13T01:09:09Z
date_finished:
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
  - ts: '2026-12-13T01:08:25Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 2
      D2: 0
      D3: 3
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 0
      F3: 0
      F1: 0
    rationale: 'D1=2 (body:learning-ref,body:concern-ref); D2=0 (no-signal); D3=3
      (body:component-discoverability); D4=0 (no-signal); F-RECALL=0 (no-signal);
      F2=0 (no-signal); F4=0 (basis: task body — no hypothesis, so this score has
      no claim to be wrong about,L0: no signal); F3=0 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L0: no signal); F1=0 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-932: Ownership follows the need for human judgement, not the filing: owner stays human only while an open criterion has an INTRINSIC operator-only reason

## Context

<!-- One sentence for small tasks. Link to design docs for substantial ones. -->
**Background / trigger:** Operator ruling 2026-09-29, extending T-931 (restated from this task's description, 2026-12-13, so the T-4907 context gate can read it; nothing changed in meaning).

**Problem / hypothesis:** T-931 reverts `owner: human` to agent only when no Human criterion is open. That is too narrow. A criterion is the operator's only for an intrinsic reason; being filed under `### Human`, or being unclassified, is a filing fact, not a reason.

**Goal:** Ownership follows the need for human judgement: `owner: human` stays only while an open criterion has an intrinsic operator-only reason.

**Expected outcome:** Tasks whose open Human criteria could all be settled by an external reviewer return to agent ownership, per the predicate in the criteria below.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [ ] **The predicate distinguishes an INTRINSIC operator reason from a filing fact.** A criterion
      is the operator's because of what it IS — `taste`, `inception-decision`, `sovereignty-field`,
      `tier0-or-bypass`, `release-surface`, `render-surface`, `act-in-the-world`. It is NOT the
      operator's merely because it sits under `### Human` (`human-section`) or because the classifier
      could not bucket it (`unclassified`). Absence of classification defaulting to the operator is
      the same defect as absence of an open criterion defaulting to the operator — one level down
- [ ] **`owner: human` survives only while at least one open criterion has an intrinsic reason.**
      OWNER-STALE widens accordingly, and T-931's rule becomes the degenerate case of this one
- [ ] **Both directions, negative first, over the real reason vocabulary.** A task with one open
      `taste` / `inception-decision` / `sovereignty-field` / `tier0-or-bypass` / `release-surface` /
      `render-surface` criterion must HOLD ownership — asserted PER REASON, not once generically,
      because each is a separate carve-out a refactor could drop without touching the others
- [ ] **The `unclassified` criteria are triaged, not bulk-converted.** `unclassified` is the LARGEST
      operator-only bucket (37) against only 8 `taste`, so the delegation surface's own numbers say
      the PREDICATE, not the corpus, is what keeps the operator's queue full. Each gets a reason or
      is named as needing one. A bulk reclassification would be the relocated authority PD-302
      forbids — the agent deciding case by case what counts as low risk
- [ ] **Nothing converts a `### Human` criterion's own classification here.** AEF decision 113: the
      reviewer NEVER ticks a `### Human` AC and the original classification is inviolable. This task
      moves OWNERSHIP; converting a criterion stays with `fw task delegate`, per item. If the two
      ever disagree, that is a finding, not something to merge
- [ ] **The audit detector counts the new shape,** and an empty candidate set reads NOT EVALUATED
      rather than PASS (T-3105)
- [ ] **T-931's 16 teeth still pass unchanged.** Widening the rule must not weaken the leg that
      proves a live claim is never read as stale

### Human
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

## Verification

# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# The completion gate runs each command — if any exits non-zero, completion is blocked.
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
# THE EXCEPTION — capture first, grep the capture:
#     out=$(cmd 2>&1); echo "$out" | grep -q "PATTERN"
# Valid ONLY while "$out" fits the 65536-byte pipe buffer, and it is on you to
# know that it does. Above that the form inverts and becomes the very failure
# L-387 describes: echo blocks on the full pipe, grep -q exits, echo takes
# SIGPIPE, rc=141 (T-2743 — measured on a 146,366-byte Watchtower page, 3/3 runs,
# deterministic not racy; rendered routes run 50-200KB, so anything that curls a
# page is over the line). It also discards cmd's exit code, so a 404 yields an
# empty capture that grep merely fails to match rather than a failed line.
# If you do use it: single pipe only, no intermediate tail/awk/sed stage between
# capture and grep (T-2090) — the middle stage is what `grep -q` slams its stdin
# on, and grep scans the whole captured string anyway, so the `tail -3` was
# cosmetic. `echo "$out" | grep -q PAT`, nothing between.
#
# TEST RUNNERS need a guard either way (T-2738). `set -e` is suppressed inside the
# `if` condition the gate runs each line in, so in `cmd1; cmd2` only cmd2 is the
# verdict — and the pass marker you grep for survives a partial failure: a suite
# printing "3 failed, 9 passed" satisfies `grep -q "9 passed"`, and generalising
# to `grep -qE "[0-9]+ passed"` matches the same output. Keep the exit code:
#     python3 -m pytest <file> -q > /tmp/.out 2>&1 && grep -q passed /tmp/.out
# or add the guard the exit code used to supply:
#     out=$(python3 -m pytest <file> -q 2>&1); echo "$out" | grep -q passed && ! echo "$out" | grep -q failed
#     out=$(bats <file> 2>&1); echo "$out" | grep -q '^ok 1 ' && ! echo "$out" | grep -q '^not ok'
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

## Decisions

### 2026-09-29 — the queue is not friction. It is 47 unmade decisions, and a reviewer can take ONE.

The premise of this task was that `[REVIEW]` is self-justifying the way `owner: human` was: the
prefix declares "genuine human judgement, never convertible" and no predicate tests whether the
criterion actually requires judgement. The prefix distribution looked damning — **81 of the 82 open
Human criteria are `[REVIEW]`**, and `_carve_out` maps that straight to `taste` on the prefix alone.

So I measured what is behind the prefix. Twice wrongly first, which is why the third number is worth
trusting.

- **Attempt 1** tested `scan()`'s `text` field. It is truncated to 110 characters, so I was matching
  criterion TITLES and got 0 deterministic candidates. Wrong field.
- **Attempt 2** read the full bodies and found 21 "candidates". Reading them stopped me: they are
  *"Decide whether the six orphans should be killed"*, *"May five OMG schema files be vendored"*,
  *"Whether to take the vendor bump now"*, *"Rule on the drain path"*. My regex had matched shell
  commands in their **Steps** blocks — which tell the operator how to LOOK at evidence — and
  concluded the verdict was mechanical. It would have handed 21 sovereign decisions to a reviewer.
  That is exactly the relocated authority PD-302 forbids, produced by me in one regex.
- **Attempt 3** tests what CLAUDE.md actually specifies: the **Expected** clause, not the Steps.

| what the criterion actually asks | count |
|---|---|
| **asks the operator to DECIDE** (decide / ruling / approve / whether to / go-no-go) | **47** |
| prose Expected clause — judgement | 32 |
| **mechanical Expected clause — honestly delegable** | **1** (T-596) |
| no Expected clause | 1 |

**A reviewer can take one of eighty-one.** The operator's queue is not clogged with mis-prefixed
deterministic criteria. It is a backlog of decisions nobody has made — 47 of them, each asking for a
ruling. `[REVIEW]` is the CORRECT prefix for 79 of the 81, so the self-justification concern that
opened this task does not survive contact with the data.

**Consequence.** This task's premise is refuted and the ownership widening it proposed would move
almost nothing: after T-931 removed 45 stale claims, what remains is real. The queue shrinks by
DECIDING, or by deciding a question does not need answering — not by reclassifying. The one genuine
conversion (T-596) is a single `fw task delegate` call and is not worth a mechanism.

**Also a finding against the audit's own advice.** `check_delegation_surface`'s mitigation reads: "if
nothing is delegable, the criteria are written [REVIEW] where they should be [REVIEWER]". Here that
diagnosis is wrong — nothing is delegable because 47 criteria ask for rulings. The mitigation names a
cause it did not measure, and an operator following it would go looking for mis-prefixed criteria
that are not there. Worth sending upstream.

### 2026-09-29 — CORRECTION: the denominator gap was MY scope error. The real divergence is 3 criteria.

Written after building the instrument the entry below asked for
(`tools/_t932-boundary-agreement.sh`). It contradicts that entry's central claim, and it was sent to
AEF before I had it — corrected at inbox offset 13.

**Scope-fair, the two encodings agree exactly on the denominator: 82 and 82.**

| bucket | A: `fw reviewer surface` | B: `_t770`, Human-section only | delta |
|---|---|---|---|
| REVIEWER-CLOSEABLE | 1 | 0 | -1 |
| AGENT-SELF | 2 | 0 | -2 |
| OPERATOR-ONLY | 79 | 82 | +3 |
| **TOTAL** | **82** | **82** | **0** |

What I reported below — and to AEF — as "a gap of roughly 54 criteria in how many open Human criteria
the corpus contains" was me comparing A's Human-section-only count against B's total across BOTH
sections. B classifies 323 further Agent-section rows that A never examines. That is a scope
difference I introduced by not filtering, reported as a defect in someone else's code.

The `unclassified 37` vs `0` difference is likewise mostly VOCABULARY: A reports a class taxonomy
that includes "unclassified", B reports rule names and has no such rule. On this evidence it is not
37 misclassified criteria.

**What survives, stated precisely.** The two encodings agree on WHAT to look at and differ on 3
verdicts: B classifies 3 criteria as OPERATOR-ONLY that A treats as delegable. B is the stricter one,
so the divergence costs the operator friction rather than leaking authority — the safe direction, but
still a divergence nothing was comparing. G-052 remains real and still needs a normative answer.
**"Severity medium is understated" is NOT supported** and is withdrawn.

**Why this happened, since it is the session's own theme.** I built the instrument to check someone
else's two encodings against each other, and shipped a claim from an eyeballed side-by-side before
the instrument existed. The instrument immediately refuted me. That is the argument for the
instrument, made at my expense.

### 2026-09-29 — SUPERSEDED IN ITS CENTRAL CLAIM: "the two encodings do not agree on the denominator"
<!-- Kept rather than deleted: the reasoning that stopped the build was sound and the stop was
     correct. Only the magnitude was wrong, and wrong in the direction that made the finding look
     more impressive. See the correction above. -->


I opened this task on the number `fw reviewer surface` reports: `unclassified 37`, the largest
operator-only bucket, against only 8 `taste`. That framed the work as "triage 37 unclassified
criteria". Then I ran the other encoding over the same tree in the same minute:

| | `fw reviewer surface` (A) | `tools/_t770-delegation-boundary.py` (B) |
|---|---|---|
| operator-only | 79 | 136 |
| reviewer-closeable | 1 | 0 |
| agent-self | 2 | 269 |
| `taste` | 8 | **81** |
| `unclassified` | **37** | **0** — B has no such rule |
| `sovereignty-field` | 9 | 0 |
| `render-surface` | 4 | 0 |
| `owner-human` | not reported | 14 |

**They do not agree on the denominator, let alone the buckets.** A reports 82 open Human criteria
across 72 active tasks (79+1+2). B classifies 136 unticked Human-section criteria as operator-only
alone. That is a gap of ~54 criteria in how many open Human criteria the corpus even contains.

This is G-052 — "the boundary is encoded twice, in the scanner that enforces it and the predicate
that reports it, and nothing checks the two against each other" — measured rather than anticipated.
It is registered at severity **medium**. On this evidence that is understated: the operator's queue
size, which of it is delegable, and whether `unclassified` is the dominant bucket or does not exist
all depend on which encoding you ask.

**Consequence for this task.** The AC about triaging 37 `unclassified` criteria is suspended: that
bucket may be an artefact of one encoding. Nothing here gets built on either set of numbers until
the two are reconciled, because a rule tuned to A's buckets would be wrong under B and there is
currently no way to know which is right. G-052's close condition already specifies the instrument —
a test that runs both over the same tree and asserts they agree, listed in a `## Verification` block.
That test is now the blocking prerequisite, not a follow-up.

Not resolved here, and stated rather than guessed: some of the divergence may be legitimate scope
difference (A may filter task states or criterion shapes that B does not). I have not established
that, and I am not going to assume it in the direction that makes my numbers look consistent.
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

### 2026-09-29T17:51:40Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-932-ownership-follows-the-need-for-human-jud.md
- **Context:** Initial task creation

### 2026-09-29T18:54:29Z — status-update [task-update-agent]
- **Change:** horizon: now → later
- **Change:** status: started-work → captured (auto-sync)
- **Reason:** Premise refuted by measurement before implementation: [REVIEW] is the correct prefix for 79 of 81 open Human criteria, and the widening this task proposed would convert exactly one (T-596). The finding is the deliverable; the mechanism is not worth building. Parked rather than closed because the ACs describe a defect that does not exist — rewriting them to fit the data would be re-scoping, not completion.

### 2026-12-13T01:08:23Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: later → now (auto-sync)

### 2026-12-13T01:09:09Z — status-update [task-update-agent]
- **Change:** owner:  → agent

### 2026-12-13T01:09:09Z — status-update [task-update-agent]
- **Change:** status: started-work → captured
