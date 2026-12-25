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

(Filled as the open questions IW-1..IW-4 are answered.)

## Dialogue Log

- **2026-12-25, operator:** "I thought we were in the middle of the process to change this approach, where GitHub would
  be the main, and 1dev is a copy, just the same as with AF." The agent found no 832 record of it and AEF's T-479
  recommendation. Operator chose option 2: open this inception now, and ask AEF as part of it.
