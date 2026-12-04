---
id: T-1548
name: "A command line for the designer: which headless actions do AEF and Greenfield
  want as commands"
description: >
  Inception: A command line for the designer: which headless actions do AEF and Greenfield
  want as commands

status: work-completed
workflow_type: inception
current_node: frw_end_task
owner: human
horizon: null
tags: []
components: []
related_tasks: []
waiting_on: agent
revisit_at: 2026-12-10
created: 2026-12-03T11:19:14Z
last_update: 2026-12-04T10:04:44Z
date_finished: 2026-12-04T10:04:44Z
# revisit_at: YYYY-MM-DD          # T-1451: set on DEFER decisions to enable G-053 daily revisit scan
# revisit_evidence_needed:        # T-1451: one-line description of what evidence makes the revisit actionable
# ── Inception scoring exception (T-2186 Slice 2 / T-2188). See 050-Inceptions.md §Scoring Exception. ──
#
# T-865 (operator-directed 2026-09-26): the two values below are PLACEHOLDERS, not an assessment. The BVP
# estimator ignores any value without `<field>_source: human` and estimates it from this task's own text, so a
# 0.5 nobody chose no longer ranks as "judged middling". They stay filled because AEF's T-2188 schema hook
# refuses an edit to an inception without them (T-1178; T-865 had deleted them before that hook arrived here).
#
# TO OVERRIDE. Set the value AND its source, and it becomes sticky — no automatic pass will ever change it again:
#
#   voi_score: 0.9
#   voi_score_source: human
#
target_blast_radius: 3            # int 0..9. Anticipated component count of the build work this inception would authorise on GO.
                                  # Substitutes for the absent components: list in the F8 cost formula (040). Required.
                                  # Guide: 0=docs only, 1=single file, 3=small subsystem (S), 5=cross-subsystem (M), 7=multi-arc (L), 9=framework-wide (XL).
voi_score: 0.5                    # float 0..1. Value of Information — expected value of resolving this question,
                                  # independent of build cost. Higher when answer affects many tasks or unblocks a strategic decision. Required.
bvp_scores_proposed:
  - ts: '2026-12-03T11:20:05Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 1
      D3: 1
      D4: 1
      F-RECALL: 1
      F2: 1
      F4: 1
      F3: 1
      F1: 1
    rationale: D1=1 (voi:no-leverage-signal (measured low, not unassessed)); 
      D2=1 (voi:no-leverage-signal (measured low, not unassessed)); D3=1 
      (voi:no-leverage-signal (measured low, not unassessed)); D4=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F-RECALL=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F2=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F4=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F3=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F1=1 
      (voi:no-leverage-signal (measured low, not unassessed))
    rubric_sha: e4a00f38e801
---

# T-1548: A command line for the designer: which headless actions do AEF and Greenfield want as commands

## Problem Statement

Operator, 2026-11-29 (asked whether designer skills should go through MCP, then "do we have a CLI or would we want
one"), confirmed 2026-12-03. What exists today as commands: `tools/validate-workflow.py` (Check), `tools/yaml-to-bpmn.py`,
`tools/bake-clean-layout.py`, `check-lane-bands.py`, `set-workflow-kind.py`, `fw bpmn claim`, and an MCP server with
three pure tools (T-791/T-792: validate, yaml_to_bpmn, describe). What needs the browser: exporting pictures (PNG, SVG,
PDF), running Clean layout on a file, a round-trip check (open, save, compare). AEF drives the designer headless through
`/designer/app?load=…` to export pictures; Greenfield wrote their own CDP scripts (their T-1534 report came from one).
The logic lives in the designer's JavaScript, so a CLI would start the real designer headless rather than reimplement
it. Cost: a headless Chromium on the user's side, and a test per command that its bytes equal the browser's.
Question: which headless actions do the consumers actually want as commands?

## Hypothesis

<!-- REQUIRED before a GO decision (T-866, arc-004). Fill the three blanks below and
     delete this comment. Keep the three phrases — the gate looks for them.

     NOT EVERY INCEPTION HAS ONE, and that is fine. "Research how X works" produces
     understanding, not a delivered outcome, and forcing it into "we will achieve
     <outcome>" would manufacture a fake claim to satisfy a gate — which teaches
     authors to write fiction and is worse than no gate at all.

     If this is that kind of inception, set in the frontmatter:

         inception_kind: research

     and delete this section. The gate then passes. Declare it NOW, while framing the
     work — not later at the decision, when you know whether the hypothesis would have
     been inconvenient. The count of research inceptions is reported, so if the
     exemption quietly becomes the default that is visible rather than silent.

     This is the form the BVP scoring method expects. Every support score in this
     task's value-driver table is an ARGUMENT ABOUT THIS SENTENCE: "support 5 on
     Reliability" means something only once the sentence says what success looks
     like. Without it a score can rank but cannot be wrong, because there is no
     claim for it to be wrong about.

     THE THIRD CLAUSE IS THE ONE THAT BITES. It has to be checkable by someone who
     was not in the room and who reads this in three months. A number, a count, a
     threshold, a named state.

       no  — "...when the system is better"
       no  — "...when the team is more productive"
       yes — "...when 5 consecutive fire-suppression tests pass at every equipped site"
       yes — "...when fw audit reports 0 failures for 3 consecutive nightly runs"
       yes — "...when the importer no longer fabricates a lane for input that has none"

     Writing it is genuinely hard. You are not expected to start from blank: the
     estimator drafts one from this task's own text, and you correct it. Your
     correction is sticky — set `hypothesis_source: human` in the frontmatter and no
     automatic pass will ever overwrite it. -->

We believe that a `designer` command running the real designer headless (roundtrip and export first, layout later),
we will achieve that AEF and Greenfield stop maintaining their own browser scripts for these actions and catch save losses across a corpus.
We will know that we are successful when we see 2 consumers running `designer roundtrip` or `designer export`, AEF's audit running roundtrip over its corpus with exit 0, and 0 of Greenfield's per-map export scripts left.

## Assumptions

<!-- Key assumptions to test. Register with: fw assumption add "Statement" --task T-XXX -->

## Open Questions

<!-- T-2190 (T-2186 Slice 4): every IW-N question must be disposed before
     --status work-completed. Disposition gate (agents/task-create/update-task.sh
     check_disposition_gate) refuses on under-disposed inceptions.

     Per-question shape:

       - **IW-1: <question text>**
         confidence: 0-3      (your confidence in your current answer; 0=guess, 3=verified)
         disposition: answered | deferred | dissolved
         rationale: <one-line evidence — file:line, decision id, dialogue ref>

     Never bare yes/no — the gate refuses bare checkboxes. See 050-Inceptions.md
     §Disposition Gate. Bypass: --skip-disposition-gate "rationale" (direct) or
     FW_SKIP_DISPOSITION_GATE=1 (env-var, T-1890 producer/consumer parity).
-->

- **IW-1: Which actions do AEF and Greenfield run headless today, how often, and which would they rather run as a command (export pictures, Clean layout, round-trip check, Check, others)?**
  confidence: 3
  disposition: answered
  rationale: Greenfield (msg b55b0792): PNG export several times a week plus ~25 probe scripts; wants export, roundtrip, layout. AEF (msg eef7c915): no headless export today; wants roundtrip over its corpus in audit/tests, export for reports, layout rarely. Report §"The consumers' answers"

- **IW-2: Where would it run: on their hosts (needs a headless Chromium there) or served (an endpoint on Watchtower / 832's gallery server)?**
  confidence: 3
  disposition: answered
  rationale: both: on their own host, a local file, headless Chromium (refuse clearly when none); AEF: against the pinned artifact with a sha check, offline; Greenfield: optionally one served base URL; an endpoint later, not first

- **IW-3: Does a CLI over the real designer give byte-identical results to the browser (an export's bytes, a Clean layout's save), so the tests can hold it to that?**
  confidence: 2
  disposition: answered
  rationale: yes by construction, already practised: the browser harnesses drive the real designer headless and compare saves byte for byte (T-1534 C1-C5, T-1507 L2/L4), and tools/readme-shots.mjs writes renderPng(2)'s bytes, which a download holds. Each built verb gets its own test against the browser path (a build criterion, not open here)

## Exploration Plan

<!-- How will we validate assumptions? Spikes, prototypes, research? Time-box each. -->

## Technical Constraints

<!-- What platform, browser, network, or hardware constraints apply?
     For web apps: HTTPS requirements, browser API restrictions, CORS, device support.
     For hardware APIs (mic, camera, GPS, Bluetooth): access requirements, permissions model.
     For infrastructure: network topology, firewall rules, latency bounds.
     Fill this BEFORE building. Discovering constraints after implementation wastes sessions. -->

## Scope Fence

<!-- What's IN scope for this exploration? What's explicitly OUT? -->

## Acceptance Criteria

### Agent
<!-- @auto-tick-on-decide -->
- [x] Problem statement validated
<!-- @auto-tick-on-decide -->
- [x] Assumptions tested
<!-- @auto-tick-on-decide -->
- [x] Recommendation written with rationale

### Human
<!-- @auto-tick-on-decide -->
- [x] [REVIEW] Review exploration findings and approve go/no-go decision
  **Why you:** direction — a new command the designer ships to its consumers, with what it may and may not do to their maps, and `fw inception decide` is the operator's
  **Steps:**
  1. Run: `fw task review T-XXX` (opens Watchtower with recommendation, assumptions, research artifacts)
  2. Review the Agent Recommendation section and go/no-go criteria evaluation
  3. Record decision via the Watchtower form or the command shown alongside the QR code
  **Expected:** Decision recorded, task completed
  **If not:** Ask agent for clarification on specific findings

## Go/No-Go Criteria

<!-- Fill these BEFORE writing the recommendation. The placeholder detector will block review/decide if left empty. -->
**GO if:**
- Root cause identified with bounded fix path
- Fix is scoped, testable, and reversible

**NO-GO if:**
- Problem requires fundamental redesign or unbounded scope
- Fix cost exceeds benefit given current evidence

## Verification

# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# For inception tasks, verification is often not needed (decisions, not code).
#
# Toolchain hint (L-291): if a GO decision will mean editing *.vbproj/*.csproj/*.xaml,
# *.go, Cargo.toml, tsconfig.json, or pom.xml in the build task, plan to add the
# matching build command (dotnet build / go build / cargo check / tsc --noEmit /
# mvn compile) to that build task's ## Verification — P-011 only runs what you write.

## Recommendation

**Recommendation:** GO

**Rationale:** both consumers want it and agree on the order and the rules (report, "The consumers' answers"):
1. **First two verbs:** `designer roundtrip <map>` (open, save to a new file or stdout, report the difference;
   exit 0 same, 1 differs, 2 error; a machine-readable diff) and `designer export <map> --png <scale> | --svg`
   (to --out). `layout` later, on request.
2. **How it runs:** on the consumer's host, against a local designer artifact named by path and checked by its sha256
   (the pinned one), with headless Chromium; offline (Greenfield may give one served base URL). It refuses clearly when
   no browser is found, when the map did not load (0 nodes), or when the artifact sha does not match.
3. **What it never does:** write a map in place or call /api/save without an explicit `--write`; touch any map but the
   one named; reach the network beyond a given base URL. Every run prints the designer version and the node count.
4. **Where it ships:** in the authoring kit (as the skill does), so it reaches AEF and Greenfield with each cut.
5. **Tests:** each verb gives the same bytes as the browser path, with teeth.
Build tasks after GO: (a) `designer roundtrip` with its tests; (b) `designer export`; (c) shipping it in the kit.

**Evidence:**
- Greenfield msg b55b0792 (export several times a week, ~25 probe scripts each repeating ~30 lines to start Chrome)
- AEF msg eef7c915 (roundtrip over the whole corpus in audit/tests would have caught T-1507-class loss at once)
- Harnesses already drive the real designer headless byte for byte (T-1534, T-1507; tools/readme-shots.mjs)

<!-- Add evidence bullets as exploration progresses (file paths,
     commit hashes, test results). The filing-time recommendation
     can be revised before fw inception decide. -->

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

**Decision**: GO

**Rationale**: Operator GO 2026-12-03. Both consumers want it (report docs/reports/T-1548-designer-cli.md; Greenfield msg b55b0792, AEF msg eef7c915): roundtrip and export first, layout later. On the consumer's host against the pinned artifact (sha256 checked), offline (one served base URL allowed for Greenfield), never in place without --write, never another map, loud failures (no headless browser, 0 nodes loaded, sha mismatch), stable exit codes and a machine-readable diff, version and node count printed; shipped in the authoring kit; each verb tested to give the browser's bytes. Build tasks: roundtrip, export, shipping in the kit.

**Date**: 2026-12-04T10:04:43Z

## Updates

<!-- Auto-populated by git mining at task completion.
     Manual entries optional during execution. -->

### 2026-12-03T11:20:03Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-04T10:04:43Z — inception-decision [inception-workflow]
- **Action:** Recorded inception decision
- **Decision:** GO
- **Rationale:** Operator GO 2026-12-03. Both consumers want it (report docs/reports/T-1548-designer-cli.md; Greenfield msg b55b0792, AEF msg eef7c915): roundtrip and export first, layout later. On the consumer's host against the pinned artifact (sha256 checked), offline (one served base URL allowed for Greenfield), never in place without --write, never another map, loud failures (no headless browser, 0 nodes loaded, sha mismatch), stable exit codes and a machine-readable diff, version and node count printed; shipped in the authoring kit; each verb tested to give the browser's bytes. Build tasks: roundtrip, export, shipping in the kit.

### 2026-12-04T10:04:44Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed
- **Reason:** Inception decision: GO

## Reviewer Verdict (v1.5)

- **Scan ID:** R-b080f5c2
- **Timestamp:** 2026-12-04T10:04:46Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Verification-level findings:**

  1. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-1
     - evidence: `IW-1 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`
  2. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-2
     - evidence: `IW-2 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`

## Recommendation Verdict (v1.0)

- **Scan ID:** RC-b046e189
- **Timestamp:** 2026-12-04T10:04:46Z
- **Overall:** CONFIRMED
- **Claims:** 2

| Claim | Type | Status |
|-------|------|--------|
| `T-1507` | task | ✓ pass |
| `T-1534` | task | ✓ pass |
