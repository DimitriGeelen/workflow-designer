---
id: T-1924
name: "Make GitHub the primary remote for the designer, with OneDev as the copy, as
  AEF did"
description: >
  Inception: Make GitHub the primary remote for the designer, with OneDev as the copy,
  as AEF did

status: work-completed
workflow_type: inception
current_node: frw_end_task
owner: human
horizon: null
tags: []
components: []
related_tasks: []
waiting_on: agent
revisit_at: 2027-01-01
created: 2026-12-25T19:14:13Z
last_update: 2026-12-25T19:48:12Z
date_finished: 2026-12-25T19:48:12Z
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
  - ts: '2026-12-25T19:15:17Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 3
      D2: 3
      D3: 3
      D4: 3
      F-RECALL: 3
      F2: 3
      F4: 3
      F3: 3
      F1: 3
    rationale: D1=3 (voi:decision-with-alternatives~'go/no-go'); D2=3 
      (voi:decision-with-alternatives~'go/no-go'); D3=3 
      (voi:decision-with-alternatives~'go/no-go'); D4=3 
      (voi:decision-with-alternatives~'go/no-go'); F-RECALL=3 
      (voi:decision-with-alternatives~'go/no-go'); F2=3 
      (voi:decision-with-alternatives~'go/no-go'); F4=3 
      (voi:decision-with-alternatives~'go/no-go'); F3=3 
      (voi:decision-with-alternatives~'go/no-go'); F1=3 
      (voi:decision-with-alternatives~'go/no-go')
    rubric_sha: e4a00f38e801
---

# T-1924: Make GitHub the primary remote for the designer, with OneDev as the copy, as AEF did

## Problem Statement

The designer's repository is OneDev-primary: every push (agent, hooks, release jobs) goes to origin, our OneDev
(`<git-host>:6611/workflow-designer`), and OneDev's "Push to GitHub Mirror" job copies branches and tags to
`github.com/DimitriGeelen/workflow-designer` (T-016). Consumers download releases from GitHub, so a release counts as
out only once the mirror carried its tag (T-1552), and a stable release also creates a GitHub Release there. The
operator remembers moving to GitHub as the main remote with OneDev as the copy, "just the same as with AEF"
(2026-12-25); no 832 task records that. AEF's inception T-479 recommended exactly that flip for AEF, and our
`.framework.yaml` already takes AEF from GitHub. Why now: the mirror is one more hop on every release (it once dropped a
tag, T-1552), and the operator wants 832 to work like AEF.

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

We believe that making GitHub the remote every push goes to, with OneDev kept as an automatic copy (as AEF does),
we will achieve releases that are out the moment they are pushed, with one place of truth that matches AEF's.
We will know that we are successful when, for the first release after the switch, all 3 hold: `git ls-remote` on GitHub returns the tag's commit in the release job's own push step (no mirror wait); `fw mirror status` reports OneDev in parity with GitHub (branches and that `designer-v*` tag) within 15 minutes; AEF's `fw designer sync --from-tag` finds that tag.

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
- **IW-1: Did AEF flip to GitHub primary (T-479), and how: which remote do its pushes go to, which way does its mirror
  run, and what changed in its CI, hooks and release path?**
  confidence: 2
  disposition: answered
  rationale: AEF msg 92aa2557 (2026-12-25): yes, T-479 GO (closed 2026-03-28); origin = GitHub, every push and release
  tag goes there only; OneDev is a copy driven from AEF's side by a 15-minute cron running `fw mirror sync` (T-1594),
  which our vendored framework already has (`fw mirror sync|status`); push gate runs on the push to origin only.
  Lessons: force-align to one canonical copy once, deliberately (T-1513 divergence); decide whether tags are mirrored
  (theirs are not, by design); push code must push to exactly one remote (T-1255). Details in the report.
- **IW-2: What in 832 assumes OneDev is origin, and what would change: the push gate (tools/_t1288-prepush-gate.sh), the
  pool's inputs from git (tools/pool/*), release jobs (tools/release-job.py: do_push, do_mirror), the handover push, the
  OneDev buildspec mirror job (.onedev-buildspec.yml), the "never push GitHub directly" rule (T-823)?**
  confidence: 3
  disposition: answered
  rationale: inventory in docs/reports/T-1924-github-primary.md §IW-2, read from the repo. Needs no change: push gate,
  pool (ships bundles of the local repo, never reads OneDev), framework handover (pushes origin only when several
  remotes), runme launcher, CLAUDE.md. Changes: origin's URL (+ a `onedev` remote), release-job.py do_mirror (no-op
  once origin is GitHub), _t1552 mirror check + its core test + session alert, test_t1542's job text, the OneDev
  buildspec mirror job (remove), a cron for `fw mirror sync` (carries v* tags only: designer-v* needs a decision), and
  the operator's T-823 rule. Alignment today: branches identical; GitHub lacks 3 tags (designer-v0.13.0, -v0.14.0,
  archive/master-before-designer-v0.54.0) — no force push needed
- **IW-3: Who reads from OneDev today (ring20's pool workers, other agents, AEF), and do they need a copy that stays
  current?**
  confidence: 2
  disposition: answered
  rationale: AEF's designer intake reads OneDev: policy/designer-pin.yaml source_origin =
  ssh://git@<git-host>:6611/workflow-designer (fw designer sync --from-tag, the drift probe; T-247/A-017), so after
  a flip OneDev must keep getting designer-v* tags promptly (fw mirror sync carries v* only) or AEF moves source_origin
  to GitHub first. Downloaders (Greenfield, ontology agent, cloud jobs) use GitHub; the pool reads no remote. ring20's
  side: nothing reads it (msg bcecc4ad, ring20 T-3175); ring20 proposes OneDev as a pull mirror from GitHub, and
  flags G-237 (OneDev's push mirror is the secret-scan checkpoint today), both in the report
- **IW-4: What credentials and access does a GitHub-primary setup need (push from this host and from release jobs;
  OneDev pulling or receiving a copy), and who owns them (operator, ring20)?**
  confidence: 3
  disposition: answered
  rationale: read-only checks: gh logged in as DimitriGeelen (scopes repo, workflow), git's github.com credential helper
  is gh, repo permission push+admin, so HTTPS push works from this host (and the release jobs, which run here); SSH to
  GitHub refused (no key), so origin would be the HTTPS URL. OneDev push uses today's SSH access. GitHub has no branch
  protection or rulesets (a build-time decision). The OneDev mirror job's github-push-token is ring20's to remove
  (asked). Operator owns the GitHub login and repo settings; ring20 owns OneDev's

## Exploration Plan

1. Ask AEF (IW-1) how and whether it flipped, and what it changed; wait for the answer.
2. Inventory 832's OneDev assumptions (IW-2) by reading the scripts and hooks named there; no change made.
3. Ask ring20 which remote the pool workers read from (IW-3) and who holds the tokens (IW-4).
4. Write the findings and a recommendation in docs/reports/T-1924-github-primary.md; the operator decides go/no-go.
Time-box: two sessions of reading and asking; no remote, hook or job is changed in this inception.

## Technical Constraints

<!-- What platform, browser, network, or hardware constraints apply?
     For web apps: HTTPS requirements, browser API restrictions, CORS, device support.
     For hardware APIs (mic, camera, GPS, Bluetooth): access requirements, permissions model.
     For infrastructure: network topology, firewall rules, latency bounds.
     Fill this BEFORE building. Discovering constraints after implementation wastes sessions. -->

## Scope Fence

IN: which remote is primary for this repository, the mirror's direction, and everything in 832 that pushes or reads
by remote. OUT: changing any remote, hook, job or token in this inception (that is the build after a GO); other
ring20 projects; AEF's own setup (we only ask).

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
  **Steps:**
  1. Run: `fw task review T-XXX` (opens Watchtower with recommendation, assumptions, research artifacts)
  2. Review the Agent Recommendation section and go/no-go criteria evaluation
  3. Record decision via the Watchtower form or the command shown alongside the QR code
  **Expected:** Decision recorded, task completed
  **If not:** Ask agent for clarification on specific findings
  **Why you:** which remote is the project's primary, and who holds what access, is the operator's decision about the
  project's infrastructure (credentials and an outside service), not a judgement a reviewer can make from the repo.

## Go/No-Go Criteria

**GO if:**
- AEF's own flip is known (or a clear reason why 832 differs), and the inventory names every place that pushes or reads
  by remote, each with its change
- The switch can be made and checked in steps, with a way back (OneDev kept current throughout), and no release is cut
  mid-switch

**NO-GO if:**
- The pool or other consumers depend on OneDev in a way that cannot be kept current from GitHub
- The tokens or access GitHub-primary needs cannot be had, or cost more than the mirror hop they remove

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

**Rationale:** Make GitHub the remote every push goes to, with OneDev kept current as a copy, as one short build in
ordered steps. It is what the operator asked for and how AEF runs today (T-479 GO, origin GitHub since T-5044, OneDev
copied by `fw mirror sync` every 15 minutes); it removes the mirror hop every release now waits for and that once
dropped a release tag (T-1552); the change is small (seven items, IW-2) while the push gate, the pool, the handover and
the runme launcher need nothing; and the ground is ready: the two copies are identical but for three old tags GitHub
lacks (no force push needed), and this host can push to GitHub over HTTPS today (IW-4). ring20 confirmed nothing on its
side reads OneDev (msg bcecc4ad, ring20 T-3175). Two things must be in place BEFORE the first direct push: (a) AEF's
designer intake, which reads OneDev (IW-3), keeps working: ring20's pull mirror carries our `designer-v*` tags to
OneDev, and AEF repoints `source_origin` to GitHub in its own time; (b) a pre-push secret scan, because today OneDev's
push mirror is ring20's secret-scan checkpoint before code reaches GitHub (G-237, ring20 T-2818/T-2819) and our
pre-push hook scans no content for secrets. Proposed build order, no release cut mid-switch, OneDev current throughout
(the way back is pointing origin at OneDev again): (1) a pre-push secret scan in this clone (G-237 control 3), with a
check that it refuses a planted test secret; (2) tell AEF, which repoints `source_origin` to GitHub when ready; (3) push
the three missing tags to GitHub; (4) origin -> GitHub (HTTPS), OneDev as remote `onedev`; remove OneDev's "Push to
GitHub Mirror" job from our buildspec; ring20 turns project 45 into a pull mirror from GitHub (read-only token,
freshness check on cron) and deletes the `github-push-token` secret, and the operator revokes that GitHub token if
nothing else uses it; (5) retarget the release job's mirror step to the OneDev copy (or drop it) and the mirror check
with its core test and session alert; (6) the operator retires the standing rule "never push to GitHub directly"
(T-823); optionally protect master and bleeding-edge against force pushes on GitHub.

**Evidence:**
- AEF msg 92aa2557 (2026-12-25): T-479 GO; origin = GitHub; OneDev a copy via `fw mirror sync` (T-1594); lessons: one
  canonical copy, force-align once deliberately (T-1513), decide on tags, push to one remote only (T-1255)
- docs/reports/T-1924-github-primary.md §IW-2: inventory of every place that pushes or reads by remote, with its change
- Alignment check 2026-12-25: master 9617601d7 and bleeding-edge 19b36a645 identical on both; tags OneDev 70, GitHub 67
  (missing on GitHub: designer-v0.13.0, designer-v0.14.0, archive/master-before-designer-v0.54.0)
- AEF `policy/designer-pin.yaml` `source_origin: "ssh://git@<git-host>:6611/workflow-designer"` (IW-3)
- `gh auth status` (scopes repo, workflow), git credential helper `gh auth git-credential`, repo permission push+admin;
  GitHub branch protection: none (IW-4)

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

**Rationale**: Make GitHub the remote every push goes to, with OneDev kept current as a copy, as one short build in
ordered steps. It is what the operator asked for and how AEF runs today (T-479 GO, origin GitHub since T-5044, OneDev
copied by `fw mirror sync` every 15 minutes); it removes the mirror hop every release now waits for and that once
dropped a release tag (T-1552); the change is small (seven items, IW-2) while the push gate, the pool, the handover and
the runme launcher need nothing; and the ground is ready: the two copies are identical but for three old tags GitHub
lacks (no force push needed), and this host can push to GitHub over HTTPS today (IW-4). ring20 confirmed nothing on its
side reads OneDev (msg bcecc4ad, ring20 T-3175). Two things must be in place BEFORE the first direct push: (a) AEF's
designer intake, which reads OneDev (IW-3), keeps working: ring20's pull mirror carries our `designer-v*` tags to
OneDev, and AEF repoints `source_origin` to GitHub in its own time; (b) a pre-push secret scan, because today OneDev's
push mirror is ring20's secret-scan checkpoint before code reaches GitHub (G-237, ring20 T-2818/T-2819) and our
pre-push hook scans no content for secrets. Proposed build order, no release cut mid-switch, OneDev current throughout
(the way back is pointing origin at OneDev again): (1) a pre-push secret scan in this clone (G-237 control 3), with a
check that it refuses a planted test secret; (2) tell AEF, which repoints `source_origin` to GitHub when ready; (3) push
the three missing tags to GitHub; (4) origin -> GitHub (HTTPS), OneDev as remote `onedev`; remove OneDev's "Push to
GitHub Mirror" job from our buildspec; ring20 turns project 45 into a pull mirror from GitHub (read-only token,
freshness check on cron) and deletes the `github-push-token` secret, and the operator revokes that GitHub token if
nothing else uses it; (5) retarget the release job's mirror step to the OneDev copy (or drop it) and the mirror check
with its core test and session alert; (6) the operator retires the standing rule "never push to GitHub directly"
(T-823); optionally protect master and bleeding-edge against force pushes on GitHub.

**Date**: 2026-12-25T19:48:10Z

## Updates

<!-- Auto-populated by git mining at task completion.
     Manual entries optional during execution. -->

### 2026-12-25T19:15:15Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-25T19:48:10Z — inception-decision [inception-workflow]
- **Action:** Recorded inception decision
- **Decision:** GO
- **Rationale:** Make GitHub the remote every push goes to, with OneDev kept current as a copy, as one short build in
ordered steps. It is what the operator asked for and how AEF runs today (T-479 GO, origin GitHub since T-5044, OneDev
copied by `fw mirror sync` every 15 minutes); it removes the mirror hop every release now waits for and that once
dropped a release tag (T-1552); the change is small (seven items, IW-2) while the push gate, the pool, the handover and
the runme launcher need nothing; and the ground is ready: the two copies are identical but for three old tags GitHub
lacks (no force push needed), and this host can push to GitHub over HTTPS today (IW-4). ring20 confirmed nothing on its
side reads OneDev (msg bcecc4ad, ring20 T-3175). Two things must be in place BEFORE the first direct push: (a) AEF's
designer intake, which reads OneDev (IW-3), keeps working: ring20's pull mirror carries our `designer-v*` tags to
OneDev, and AEF repoints `source_origin` to GitHub in its own time; (b) a pre-push secret scan, because today OneDev's
push mirror is ring20's secret-scan checkpoint before code reaches GitHub (G-237, ring20 T-2818/T-2819) and our
pre-push hook scans no content for secrets. Proposed build order, no release cut mid-switch, OneDev current throughout
(the way back is pointing origin at OneDev again): (1) a pre-push secret scan in this clone (G-237 control 3), with a
check that it refuses a planted test secret; (2) tell AEF, which repoints `source_origin` to GitHub when ready; (3) push
the three missing tags to GitHub; (4) origin -> GitHub (HTTPS), OneDev as remote `onedev`; remove OneDev's "Push to
GitHub Mirror" job from our buildspec; ring20 turns project 45 into a pull mirror from GitHub (read-only token,
freshness check on cron) and deletes the `github-push-token` secret, and the operator revokes that GitHub token if
nothing else uses it; (5) retarget the release job's mirror step to the OneDev copy (or drop it) and the mirror check
with its core test and session alert; (6) the operator retires the standing rule "never push to GitHub directly"
(T-823); optionally protect master and bleeding-edge against force pushes on GitHub.

### 2026-12-25T19:48:12Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed
- **Reason:** Inception decision: GO

### 2026-12-25T19:55:00Z — build tasks filed [agent]
- **Build tasks for the GO:** T-1926 (pre-push secret scan, first), T-1927 (release job's mirror step and the mirror
  check retargeted to the OneDev copy), T-1928 (the switch: operator job; AEF and ring20 notified). The formal
  `unlocks_inception_decision` link could not be written: this record is closed, so it carries no `inception_decisions:`
  list, and the closed-record gate refuses adding one without the operator's override.
- **On the recommendation scan above:** T-5044 (AEF), T-3175, T-2818, T-2819 (ring20) are other projects' task ids and
  `policy/designer-pin.yaml` is AEF's file (vendored at .agentic-framework/policy/designer-pin.yaml); T-479 here matched
  an unrelated 832 task of the same number. None changes the decision.

## Reviewer Verdict (v1.5)

- **Scan ID:** R-04a85220
- **Timestamp:** 2026-12-25T19:48:14Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 1

**Verification-level findings:**

  1. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-4
     - evidence: `IW-4 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`

## Recommendation Verdict (v1.0)

- **Scan ID:** RC-fa8e576f
- **Timestamp:** 2026-12-25T19:48:14Z
- **Overall:** CONTRADICTED
- **Claims:** 11

| Claim | Type | Status |
|-------|------|--------|
| `policy/designer-pin.yaml` | file | ✗ fail — file not found at PROJECT_ROOT |
| `T-479` | task | ✓ pass |
| `T-5044` | task | ✗ fail — no task file in .tasks/{active,completed}/ |
| `T-1552` | task | ✓ pass |
| `T-3175` | task | ✗ fail — no task file in .tasks/{active,completed}/ |
| `T-2818` | task | ✗ fail — no task file in .tasks/{active,completed}/ |
| `T-2819` | task | ✗ fail — no task file in .tasks/{active,completed}/ |
| `T-823` | task | ✓ pass |
| `T-1594` | task | ✓ pass |
| `T-1513` | task | ✓ pass |
| `T-1255` | task | ✓ pass |
