---
id: T-1957
name: "The designer's consumer CLI, and whether an MCP adapter is warranted"
description: >
  Inception: The designer's consumer CLI, and whether an MCP adapter is warranted

status: started-work
workflow_type: inception
current_node: frw_1_start
owner: human
horizon: now
tags: []
components: []
related_tasks: []
waiting_on: agent
revisit_at: 2027-01-03
created: 2026-12-27T12:52:37Z
last_update: 2026-12-27T12:53:41Z
date_finished:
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
  - ts: '2026-12-27T12:52:46Z'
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

# T-1957: The designer's consumer CLI, and whether an MCP adapter is warranted

## Problem Statement

<!-- What problem are we exploring? For whom? Why now? -->
The operator asked (2026-12-27) for a deep reflection: should we build CLI commands, expose them over MCP, and give the Workflow Designer its own MCP server, beside TermLink's and AEF's? Today the designer reaches consumers through the artifact (pull at tag), the authoring kit (markdown, `validate-workflow.py`, `loop.sh`, `designer/designer.mjs` with only `roundtrip` and `export`) and 13 HTTP endpoints (`tools/gallery-serve.py`). Its consumer CLI is fragmented, and several things an authoring agent may need have no headless command (Clean layout, semantic diff, coverage beside a map, new map from the exemplar). No consumer has asked for MCP. Two MCP servers frame the range: AEF's `fw` MCP (about 22 tools from one tool-set YAML, sovereignty-bound verbs never registered, every tool shells to `bin/fw` so gates hold) and TermLink's (about 400 tools, deferred behind tool search to stay usable). Full reflection: `docs/reports/T-1957-designer-cli-and-mcp.md`.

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

We believe that one consumer CLI for the designer in the authoring kit (verbs from one command table, JSON in and out, stable exit codes), with any MCP adapter generated from that table and shelling to it,
we will achieve one implementation that serves every agent with a shell now and every MCP client later, with no drift between the two doors.
We will know that we are successful when we see at least two of our four consumers (AEF, Greenfield, project 100, AEF-ontology-agent) name a verb they would call, and a parity leg in core showing every adapter tool returns byte-identical JSON to its CLI verb.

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

- **IW-1: Would our four consumers call a designer CLI verb or an MCP tool, and which ones? (AEF, Greenfield, project 100, AEF-ontology-agent)**
  confidence: 0
  disposition: open
  rationale: no consumer has asked for MCP; survey by sidecar
- **IW-2: What are the consumer CLI's verbs and JSON contract (validate, roundtrip, export, layout, diff, coverage, new)?**
  confidence: 1
  disposition: open
  rationale: today only roundtrip/export in designer.mjs and the validator's flags; headless Clean layout unproven
- **IW-3: If an adapter is generated, how many tools does it expose, and which verbs are never tools?**
  confidence: 1
  disposition: open
  rationale: target near fw's ~22, never TermLink's ~400; release/push/tag verbs never (runme oversight)
- **IW-4: Is the live-session bridge (an agent working on a map open in a person's browser, over the annotation seam) a direction we want?**
  confidence: 0
  disposition: open
  rationale: the one MCP-shaped capability; a direction call for the operator
- **IW-5: Where does an MCP surface live: AEF's fw MCP (they vendor the designer, `fw designer` exists) or a small server in our kit?**
  confidence: 1
  disposition: open
  rationale: AEF's fw MCP adds no server; their call, one message to propose

## Exploration Plan

<!-- How will we validate assumptions? Spikes, prototypes, research? Time-box each. -->
1. Consumer survey (IW-1, IW-5): one sidecar message each to AEF, Greenfield, project 100, AEF-ontology-agent; wait up to 3 days.
2. CLI sketch (IW-2): verbs, JSON shapes, exit codes; spike headless Clean layout through designer.mjs (time-box 2 h).
3. Adapter count (IW-3): draft the command table, mark read-only / authoring / never.
4. IW-4 is put to the operator with the survey's answers.

## Technical Constraints

<!-- What platform, browser, network, or hardware constraints apply?
     For web apps: HTTPS requirements, browser API restrictions, CORS, device support.
     For hardware APIs (mic, camera, GPS, Bluetooth): access requirements, permissions model.
     For infrastructure: network topology, firewall rules, latency bounds.
     Fill this BEFORE building. Discovering constraints after implementation wastes sessions. -->

## Scope Fence

<!-- What's IN scope for this exploration? What's explicitly OUT? -->
IN: the consumer CLI's shape, the survey, where an MCP surface would live, the live-session question. OUT: building either (separate build tasks after GO); internal test and release tooling (`tools/_tNNNN`, runme jobs), which stay as they are; any tool that cuts, tags or pushes.

## Acceptance Criteria

### Agent
<!-- @auto-tick-on-decide -->
- [ ] Problem statement validated
<!-- @auto-tick-on-decide -->
- [ ] Assumptions tested
<!-- @auto-tick-on-decide -->
- [ ] Recommendation written with rationale

### Human
<!-- @auto-tick-on-decide -->
- [ ] [REVIEW] Review exploration findings and approve go/no-go decision
  **Steps:**
  1. Run: `fw task review T-XXX` (opens Watchtower with recommendation, assumptions, research artifacts)
  2. Review the Agent Recommendation section and go/no-go criteria evaluation
  3. Record decision via the Watchtower form or the command shown alongside the QR code
  **Expected:** Decision recorded, task completed
  **If not:** Ask agent for clarification on specific findings
  **Why you:** direction — the designer's consumer surface (a new contract with other projects) and the live-session bridge are the operator's call, and `fw inception decide` is the operator's

## Go/No-Go Criteria

<!-- Fill these BEFORE writing the recommendation. The placeholder detector will block review/decide if left empty. -->
**GO (CLI) if:**
- At least two consumers name a verb they would call, or our own authoring needs one (headless Clean layout, diff)
- The verbs fit one command table with JSON in and out, built in the kit and released through be then stable

**GO (MCP adapter) additionally if:**
- A consumer asks for MCP tools, or the operator chooses the live-session bridge
- The adapter can be generated from the CLI table and shell to it (parity leg possible), with no release, tag or push verb

**NO-GO if:**
- No consumer would call it and our own work needs none of the missing verbs
- An MCP surface would need logic of its own beside the CLI (two implementations)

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

**Recommendation:** EXPLORING

**Rationale:**

Operator asked (2026-12-27) for a deep reflection on CLI commands exposed via MCP and an MCP server for the designer, beside TermLink's and AEF's. Agent's first read: one consumer CLI in the kit (validate, roundtrip, export, layout, diff, coverage; JSON in/out, one command table) first; an MCP adapter generated from that table later, on a consumer request or for the live-session bridge; never release/push verbs; prefer AEF's fw MCP over a new server. EXPLORING until the consumer survey is back.

**Evidence:**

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

<!-- Filled at completion via: fw inception decide T-XXX go|no-go --rationale "..." -->

## Updates

<!-- Auto-populated by git mining at task completion.
     Manual entries optional during execution. -->

### 2026-12-27T12:52:44Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
