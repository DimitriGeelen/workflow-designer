# T-1539 — Bleeding-edge and stable channels for the designer

Operator, 2026-11-29: "Also create a first release and then we should start adopting the bleeding edge and stable
structure we also have for TermLink and AEF." The first release is T-1538 (job 191: a GitHub Release on the existing
tag `designer-v0.54.0`). This inception asks one question: how the designer adopts AEF's two-channel structure.

## 1. Where the designer is (measured 2026-11-29)

| | state |
|---|---|
| Release path | release job cuts `designer-vX.Y.Z` on `bleeding-edge`, pushes to OneDev (origin), which mirrors to GitHub |
| GitHub repo | `DimitriGeelen/workflow-designer`, default branch `master` |
| `master` on GitHub | T-1383, 2026-11-04; 3072 commits behind `bleeding-edge`. **NOT an ancestor of `designer-v0.54.0`** (corrected 2026-11-29, T-1543): master carries one commit of its own, 9a9cb9c05 (T-1383 LICENSE + NOTICE, made on master), whose files bleeding-edge got byte-identical in 329437154 the day before. The earlier "an ancestor" was a misread check (its command printed nothing, read as yes) |
| GitHub Releases | none until T-1538 |
| Consumers | AEF pins a designer release (`policy/designer-pin.yaml`, CURRENT at 0.54.0); Greenfield takes what is announced |

## 2. The models to adopt (GitHub, measured)

| | AEF | TermLink |
|---|---|---|
| default branch | `master` | `main` |
| development branch | `bleeding-edge` | (none on GitHub) |
| development cuts | `v1.8.16-be.N` tags, no Release (be.79 latest) | — |
| stable | `v1.8.x` GitHub Releases, target `master` (v1.8.15, 2026-10-29) | `v0.12.x` Releases (v0.12.13, 2026-11-14) |
| master vs bleeding-edge | behind by 3175, ahead by 0 (fast-forward only) | — |

The rules behind the shape (what promotes, who decides) are asked of AEF (IW-1).

### AEF's rules (msg 04217cda, 2026-11-29)

Written in AEF's CLAUDE.md "Release-Train Branch Model" (T-3185) and "Release Freeze Phase" (T-4869); be-tags in
`lib/release-tags.sh` (T-4023, T-4431); the release command in `lib/release.sh`.

| question | AEF |
|---|---|
| promotion to stable | no day count. Only when every fix in it is verified working **in the field** (live where a live check exists, not just unit-green; operator ruling T-4020). If every fix has a positive field test from another project, recorded in the release's field-evidence report, that is the approval and the agent releases (T-4146); otherwise the operator answers yes/no after the dry-run. Also: full suite vs the base release shows no failure the diff causes; dry-run clean; consumer release notes committed (`docs/releases/vX.Y.Z-notes.md`, T-4899); an unattended run needs a recorded decision row (T-4364) |
| who, how | `fw release tag-and-release` from bleeding-edge, by the agent under those rules: fast-forwards master to the bleeding-edge commit, tags `vX.Y.Z`, publishes the GitHub Release; refuses if master cannot fast-forward. Nothing commits on master directly (a master guard). Between releases master lags on purpose: that lag is what consumers get |
| be-tag naming | `vX.Y.(Z+1)-be.N`: semver sorts a pre-release below its release (1.8.15 < 1.8.16-be.1 < 1.8.16-be.79 < 1.8.16), so a be-tag sorts after the last stable and before the next. Annotated tags only, no GitHub Release; every "latest release" lookup excludes `*-be.*` |
| designer pin (AEF's recommendation, their operator may override) | keep pinning designer releases as today: AEF's own train shields consumers (a pin lands on AEF bleeding-edge, reaches AEF master only inside a field-evidenced AEF release). With a designer be-channel AEF would pin a be build only when it needs a fix sooner (as T-1507), and wants a **stable** designer release in place before an AEF stable ships it. Most helpful: MANIFEST, kit SHA256SUMS and the pull-at-tag layout identical on both channels, so `fw designer sync --from-tag` works unchanged |

## 3. Blast radius of be-tags in 832 (IW-4, measured 2026-11-29)

Readers of `designer-v*` tags (grep over tools/ and tests/):

| reader | how | with a `designer-v0.55.0-be.1` tag |
|---|---|---|
| `tools/_t1187-aef-pin-lag.sh` | latest = `tag -l 'designer-v*'` + `sort -V` | **wrong**: GNU `sort -V` puts `0.55.0-be.1` AFTER `0.55.0` (semver: before), so a be-tag becomes "ours"; AEF would read BEHIND while it pins stable |
| `tools/pool/submit.sh` | last tag by creator date | **wrong** the same way: the base of the next comparison would be a be-tag |
| `tools/_t1425-shared-contracts.py` | `tag -l 'designer-v*'` to find the release before | likely wrong, same cause |
| `tools/_t382-release-lag.py`, `tools/_t396-release-tag-state.sh` | build `designer-v<VERSION>` from VERSION | fine as long as VERSION holds the stable number |
| release jobs (`.context/runme/*`) | literal tags | per job |

So any be-tag needs every "latest release" reader to exclude `*-be.*` first, as AEF does (all its lookups exclude
them). Five readers, one shared helper would do (one place that answers "latest stable designer tag").

## 4. Questions

See the task's `## Open Questions` (IW-1 to IW-5).

## Dialogue log

- 2026-11-29 operator: first release, then adopt the bleeding-edge/stable structure of TermLink and AEF; README with
  screenshots (T-1540) alongside.
- 2026-11-29 832 → AEF: consult asking for their channel rules (IW-1 to IW-4).
- 2026-11-29 AEF (msg 04217cda): the rules above, with sources; recommends the pin stays on designer releases, and both
  channels keep MANIFEST / SHA256SUMS / pull-at-tag layout identical.
- 2026-11-29 AEF (msg cd49a607): their operator's decision on (4): AEF keeps following every designer release, as
  today, whichever channel structure 832 chooses; keep announcing each release with tag, sha256 and bytes. Asked back:
  does that include be cuts (it decides what our pin-lag check compares against)?
- 2026-11-29 AEF (msgs a78a73f6, then 1ed44031 correcting it, then f575bf09 final): their operator's final answer: AEF's
  bleeding-edge follows EVERY designer cut, be cuts included; AEF's stable releases ship only a stable designer release.
  For 832: `_t1187` measures AEF's pin against our latest cut of either kind, in semver order (a be cut sorts BEFORE its
  release; GNU `sort -V` gets that wrong, report §3), and a second check may tell AEF when its pin is a be cut while an
  AEF stable is near (AEF's own condition; their side to enforce).
