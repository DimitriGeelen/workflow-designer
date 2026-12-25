# T-1924 — GitHub as the designer's primary remote, OneDev as the copy

**Status:** exploring (inception T-1924). Nothing is changed by this inception.

## Where we are (2026-12-25)

- **832 is OneDev-primary.** origin is `ssh://<git-host>:6611/workflow-designer` (OneDev project 45). OneDev's
  "Push to GitHub Mirror" job (`.onedev-buildspec.yml`, BranchUpdateTrigger and TagCreateTrigger) copies branches and
  tags to `github.com/DimitriGeelen/workflow-designer`, with a `github-push-token` job secret set by ring20 (T-016,
  2026-07-10). We never push GitHub directly (T-823).
- **Releases depend on the mirror.** Consumers download from GitHub, so a release job waits until its tag is on GitHub
  (T-1552: be.1's tag reached origin and not GitHub, and Greenfield's download gave 404). A stable release also creates
  a GitHub Release with `gh` (T-1538).
- **AEF considered the flip.** AEF's inception T-479 ("Primary Development Platform — GitHub vs OneDev") recommends
  option B, "Flip to GitHub primary, OneDev as backup/deployment slave"; our vendored copy of the report reads
  "awaiting review". Our `.framework.yaml` names AEF's upstream as `github.com/DimitriGeelen/agentic-engineering-framework`.
- **No 832 record** of a decision to flip. The operator remembers it as in progress, "just the same as with AEF".

## Findings

### IW-1: how AEF did it (AEF msg 92aa2557, 2026-12-25)

- **Decided:** AEF T-479, platform decision, GO, closed 2026-03-28: GitHub is primary.
- **The push path changed in April 2026:** T-1255 (2026-04-25) made the handover push only to origin; T-1513
  (2026-04-26) was the RCA after GitHub's master had diverged by about 2,490 commits: the local copy was force-pushed to
  GitHub as canonical, and the OneDev mirror set to force.
- **Today:** origin = GitHub. Every push and every release tag goes there only (`fw handover --commit` and `fw push`
  push to origin; the handover prints "Skipping onedev"). The push gate (pre-push audit, Tier 0 force-push checks) runs
  on the push to origin only. `fw release tag-and-release` fast-forwards master and pushes the tag to origin.
- **The copy:** driven from AEF's side, not by OneDev or a GitHub Action: a cron job every 15 minutes runs
  `fw mirror sync` (T-1594, cron id mirror-sync-15m), which fast-forwards OneDev's branches from origin and recovers a
  lagging mirror. Our vendored framework already has the verb: `fw mirror sync [--dry-run]` ("push lagging mirrors up to
  origin's HEAD + missing v* tags") and `fw mirror status`; a diverged mirror is never recovered automatically.
- **Their lessons:** (a) pick one canonical copy and force-align once, deliberately, with the operator (a flip without
  that caused T-1513's divergence); (b) decide up front whether release tags are mirrored (AEF's mirror does not move
  them by design, so OneDev lacks or differs on many release tags); (c) make the handover and push code push to exactly
  one remote, or the other drifts silently (T-1255).
- **Note for 832:** `fw mirror sync` mirrors `v*` tags; ours are `designer-v*`, so whether it would carry them is a
  point for IW-2.
- **A date to reconcile:** AEF's own `lib/mirror.sh` (our vendored copy) says origin was OneDev "until 2026-11-03" and
  is GitHub "since T-5044"; AEF's message puts the push-path change in April (T-1255, T-1513). Both agree on the state
  today; the history matters only for which AEF tasks to read.

### IW-2: what in 832 assumes OneDev is origin (inventory, 2026-12-25)

Read from the repo; nothing changed. "origin" below is the remote named `origin`, today
`ssh://git@<git-host>:6611/workflow-designer` (OneDev); `bleeding-edge` and `master` track it.

| Place | What it assumes today | After a flip (origin = GitHub, OneDev a remote `onedev`) |
|---|---|---|
| `git remote` / branch tracking | origin = OneDev | set origin's URL to GitHub; add `onedev`; tracking follows `origin` unchanged |
| Push gate `tools/_t1288-prepush-gate.sh` (+ `.git/hooks/pre-push`) | runs on any push, names no remote | unchanged; runs on the push to GitHub |
| Pool `tools/pool/submit.sh`, `run-tier.sh` | ships git **bundles** of this local repo (HEAD, bleeding-edge, master, origin/master, tags); never reads OneDev | unchanged |
| Handover push (framework `handover.sh` `_push_to_remotes`) | pushes `origin` only when there is more than one remote | pushes GitHub only (AEF's lesson c holds by itself) |
| Release jobs `tools/release-job.py` | `git push origin` for branch and tag; preflight `ls-remote origin`; `do_mirror` waits up to 10 min until GitHub (T1552_MIRROR) has the tag; stable: `gh release` on GitHub; `do_master` pushes origin master | pushes go to GitHub directly; `do_mirror` becomes a no-op (origin is GitHub) — retarget it to wait for the OneDev copy, or drop it; `gh` unchanged |
| `scripts/release-designer.sh` | prints `git push origin <tag>` as the remedy | unchanged text, now means GitHub |
| Runme rehearsal `tools/runme-launcher.sh` | copies origin's URL into the throwaway clone and sets its push URL to /dev/null | unchanged |
| Mirror check `tools/_t1552-mirror-lag.sh` (+ `tests/test_t1552_mirror_lag.py`, a core leg; session-start alert line 4a) | compares origin (OneDev) with GitHub; tells you to re-run OneDev's mirror job, "never push GitHub directly" | must compare origin (GitHub) with `onedev`, or give way to `fw mirror status`; the test and alert text change with it |
| `tests/test_t1542_release_channels.py` | expects the job text around T1552_MIRROR / the GitHub wait | changes with `do_mirror` |
| OneDev buildspec `.onedev-buildspec.yml` | the "Push to GitHub Mirror" job: OneDev → GitHub on every branch update and tag | must be removed or disabled, or OneDev pushes back to GitHub (ring20 or operator on OneDev project 45) |
| The OneDev copy | kept current by OneDev's own job | `fw mirror sync` (our vendored framework has it) every 15 min from cron, as AEF does; it carries `v*` tags only, so `designer-v*` tags need a decision: extend it, or mirror our tags in the release job |
| Standing rule "never push to GitHub directly" (T-823) | the operator's rule; release jobs and the alert text cite it | retired by the operator: pushing origin is pushing GitHub |
| CLAUDE.md | names neither OneDev nor GitHub | unchanged |

**Alignment today (AEF's lesson a):** branches are identical on both (master 9617601d7, bleeding-edge 19b36a645).
Tags: OneDev 70, GitHub 67; GitHub lacks `designer-v0.13.0`, `designer-v0.14.0` and
`archive/master-before-designer-v0.54.0` (the mirror check reports the first two). Making GitHub canonical needs only
those three tags pushed to it once; no force push.

### IW-3: who else reads from OneDev (2026-12-25)

- **AEF's designer intake reads OneDev.** AEF's `policy/designer-pin.yaml` (our vendored copy) has
  `source_origin: "ssh://git@<git-host>:6611/workflow-designer"`: `fw designer sync --from-tag` fetches the artifact
  and MANIFEST at our annotated tag from there, and `fw doctor`'s drift probe lists our `designer-v*` tags there
  (pull-at-tag, our T-247 / AEF T-2616; A-017 validated 2026-07-23: AEF's host key is authorized on OneDev). Every
  consumer that takes the designer through AEF's framework (`fw upgrade`, `fw designer sync`) follows that source.
  So after a flip OneDev must keep receiving our `designer-v*` tags promptly, or AEF must move `source_origin` to
  GitHub first. `fw mirror sync` carries only `v*` tags today, which would leave AEF's intake blind to new releases.
- **Consumers who download** (Greenfield, the ontology agent, cloud jobs: docs/reports/cloud-jobs-2026-10-21.md) use
  GitHub already.
- **The test pool** does not read OneDev (IW-2: it gets bundles of the local repo).
- **ring20's side** (msg bcecc4ad, 2026-12-25, tracked as ring20 T-3175): nothing on ring20's side reads
  workflow-designer from OneDev (no estate scan, dashboard or script; the pool gets staged bundles; the only 832
  reference is the TermLink route rt-workflow-designer-agent). OneDev's nightly DB dump and data-dir copy covers project
  45, so it stays backed up as a copy. AEF's designer-pin `source_origin` is the one consumer to repoint.
- **ring20's proposal for the copy:** instead of our own `fw mirror sync` cron, make OneDev project 45 a **pull mirror
  from GitHub** with a read-only token, plus a mirror-freshness check on cron (as ring20 runs for AEF-ontology-agent,
  ring20 T-2923, scripts/onedev-mirror-check.py); on the switch ring20 deletes project 45's `github-push-token` secret
  (and the operator revokes that GitHub token if nothing else uses it). A pull mirror copies every ref, so our
  `designer-v*` tags reach OneDev without extending `fw mirror sync`, and AEF's intake keeps working even before its
  `source_origin` is repointed.
- **ring20's concern G-237 (a control to replace):** today the OneDev -> GitHub push mirror is the secret-scan
  checkpoint before code reaches GitHub (ring20 T-2818 control 2). With GitHub as origin, a pre-push secret scan in
  every clone that can reach GitHub becomes the control (G-237 control 3, ring20 T-2819). Checked 2026-12-25: our
  pre-push hook runs the core push gate, the Tier 0 ref checks and the framework's structure audit; none scans pushed
  content for secrets (tools/tracked-secret-artifacts.py judges tracked file NAMES in the project audit). So a pre-push
  secret scan must be in place before the first direct push to GitHub.

### IW-4: credentials and access (2026-12-25, read-only checks)

- **Pushing to GitHub from this host works today over HTTPS:** `gh` is logged in as DimitriGeelen with scopes `repo`,
  `workflow`; git's credential helper for github.com is `gh auth git-credential`; the repo grants push and admin.
  SSH to GitHub is refused (no key registered), so origin would be the HTTPS URL. Release jobs run on this host, so the
  same login serves them; the stable job already uses it for `gh release`.
- **Pushing to OneDev** (what `fw mirror sync` would do) uses the SSH access every push uses today; nothing new.
- **GitHub has no branch protection and no rulesets** on master or bleeding-edge. Today that matters little (only
  OneDev's mirror pushes there); once GitHub is the push target, protecting master and bleeding-edge against force
  pushes on GitHub's side would mirror what our Tier 0 hook does locally (a decision for the build).
- **The OneDev mirror job's `github-push-token`** (set by ring20 on project 45, T-016) would no longer be needed once
  the job is removed; whether to delete the secret is ring20's (asked).
- **Who owns what:** the GitHub login on this host and the repo's settings are the operator's; OneDev's project
  settings and secrets are ring20's.

**What the flip touches, in short:** one git setting, the release job's mirror step, the mirror check with its test and
alert, the OneDev buildspec, a cron line for `fw mirror sync`, and one standing rule. The push gate, the pool, the
handover and the runme launcher need nothing.

## Dialogue Log

- **2026-12-25, operator:** "I thought we were in the middle of the process to change this approach, where GitHub would
  be the main, and 1dev is a copy, just the same as with AF." The agent found no 832 record of it and AEF's T-479
  recommendation. Operator chose option 2: open this inception now, and ask AEF as part of it.
