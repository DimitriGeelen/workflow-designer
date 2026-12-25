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

## Dialogue Log

- **2026-12-25, operator:** "I thought we were in the middle of the process to change this approach, where GitHub would
  be the main, and 1dev is a copy, just the same as with AF." The agent found no 832 record of it and AEF's T-479
  recommendation. Operator chose option 2: open this inception now, and ask AEF as part of it.
