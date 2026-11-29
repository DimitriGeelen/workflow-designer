# T-1539 — Bleeding-edge and stable channels for the designer

Operator, 2026-11-29: "Also create a first release and then we should start adopting the bleeding edge and stable
structure we also have for TermLink and AEF." The first release is T-1538 (job 191: a GitHub Release on the existing
tag `designer-v0.54.0`). This inception asks one question: how the designer adopts AEF's two-channel structure.

## 1. Where the designer is (measured 2026-11-29)

| | state |
|---|---|
| Release path | release job cuts `designer-vX.Y.Z` on `bleeding-edge`, pushes to OneDev (origin), which mirrors to GitHub |
| GitHub repo | `DimitriGeelen/workflow-designer`, default branch `master` |
| `master` on GitHub | T-1383, 2026-11-04; 3072 commits behind `bleeding-edge`; an ancestor of `designer-v0.54.0` |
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

## 3. Questions

See the task's `## Open Questions` (IW-1 to IW-5).

## Dialogue log

- 2026-11-29 operator: first release, then adopt the bleeding-edge/stable structure of TermLink and AEF; README with
  screenshots (T-1540) alongside.
- 2026-11-29 832 → AEF: consult asking for their channel rules (IW-1 to IW-4).
