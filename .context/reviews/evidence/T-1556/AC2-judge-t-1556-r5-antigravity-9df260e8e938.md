# Reviewer evidence — T-1556 AC#2

- dispatch: `judge-t-1556-r5-antigravity-9df260e8e938`
- worker kind: `antigravity` (vendor `google`, model `worker default`)
- seat: `antigravity`
- reviewed revision: `6f730ef3335dd184e6af3823e12d2f6b97bf7abb`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.md sha256: `55ebd8984804c39244409b5aa3e25b6313380e3b00bac684825c696abcba678d`

## The worker's verdict block

```
1. [AC] On a map nobody has cleaned, an id that would lie under another step's box stands beside its step and can be read
VERDICT: green
WHY: Inspected all 18 screenshots in docs/reports/T-1556-evidence/ (audit, ladder, inception × uncleaned-before/uncleaned-after × 1024/1440/1920), plus pixel-level diffs and 2× stack crops of all 9 before/after pairs against ## Visual Verification ("The id's place when a box is in its way") in [T-1556-a-steps-id-or-task-tag-is-half-hidden-by.md](file:///tmp/tl-dispatch/judge-t-1556-r5-antigravity-9df260e8e938/tree/.tasks/active/T-1556-a-steps-id-or-task-tag-is-half-hidden-by.md#L396-L426). Step 1: all 18 images exist and each before/after pair renders the same uncleaned layout (zero box-position movement; stacked steps remain 12 px apart). Step 2: in every before, the named ids are visibly clipped by the step box below (audit: frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement; ladder: agt_3_doctrine, agt_4_doctrine, while agt_5_doctrine sat right of C; inception: frw_5_complete, frw_6_complete). Step 3: in every after across 1024, 1440, and 1920, every id is whole, readable, clearly attributable to its own step (above/below its box or directly beside its box inside its box height, well clear of the next box), and clear of flow lines, arrowheads, flow labels, and other ids (audit: frw_1_compliance above Compliance, frw_5_traceability right of Traceability, frw_2_discovery left of Discovery, frw_3_enforcement left of Enforcement, frw_4_learning below Learning; ladder: agt_3_doctrine right of A, agt_4_doctrine left of B, agt_5_doctrine right of C, agt_6_doctrine centered below D and clear of the defer end event; inception: frw_5_complete above Complete GO, frw_6_complete left of Complete NO-GO, frw_4_complete below Complete DEFER). Step 4: pixel diffs confirm zero other changes in audit (only the 4 moved ids); in ladder only the 4 step ids plus the exact T-1459 changes listed in the table row (3 flows: worth codifying -> Level D, defer, same class 2+ times; their 3 flow labels; and gateway agt_gw_doctrine's name and id moved to its right); in inception only the 2 moved step ids plus the exact T-1459 changes listed (3 uncrossed flows out of Decision? and the 2 shifted flow labels go and defer).
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```

## The worker's full output (result.md)

```
1. [AC] On a map nobody has cleaned, an id that would lie under another step's box stands beside its step and can be read
VERDICT: green
WHY: Inspected all 18 screenshots in `docs/reports/T-1556-evidence/` (`audit`, `ladder`, `inception` × `uncleaned-before`/`uncleaned-after` × `1024`/`1440`/`1920`), plus pixel-level diffs and 2× stack crops of all 9 before/after pairs against `## Visual Verification` ("The id's place when a box is in its way") in [T-1556-a-steps-id-or-task-tag-is-half-hidden-by.md](file:///tmp/tl-dispatch/judge-t-1556-r5-antigravity-9df260e8e938/tree/.tasks/active/T-1556-a-steps-id-or-task-tag-is-half-hidden-by.md#L396-L426). Step 1: all 18 images exist and each before/after pair renders the same uncleaned layout (zero box-position movement; stacked steps remain 12 px apart). Step 2: in every `before`, the named ids are visibly clipped by the step box below (`audit`: `frw_1_compliance`, `frw_5_traceability`, `frw_2_discovery`, `frw_3_enforcement`; `ladder`: `agt_3_doctrine`, `agt_4_doctrine`, while `agt_5_doctrine` sat right of C; `inception`: `frw_5_complete`, `frw_6_complete`). Step 3: in every `after` across 1024, 1440, and 1920, every id is whole, readable, clearly attributable to its own step (above/below its box or directly beside its box inside its box height, well clear of the next box), and clear of flow lines, arrowheads, flow labels, and other ids (`audit`: `frw_1_compliance` above Compliance, `frw_5_traceability` right of Traceability, `frw_2_discovery` left of Discovery, `frw_3_enforcement` left of Enforcement, `frw_4_learning` below Learning; `ladder`: `agt_3_doctrine` right of A, `agt_4_doctrine` left of B, `agt_5_doctrine` right of C, `agt_6_doctrine` centered below D and clear of the defer end event; `inception`: `frw_5_complete` above Complete GO, `frw_6_complete` left of Complete NO-GO, `frw_4_complete` below Complete DEFER). Step 4: pixel diffs confirm zero other changes in `audit` (only the 4 moved ids); in `ladder` only the 4 step ids plus the exact T-1459 changes listed in the table row (3 flows: `worth codifying -> Level D`, `defer`, `same class 2+ times`; their 3 flow labels; and gateway `agt_gw_doctrine`'s name and id moved to its right); in `inception` only the 2 moved step ids plus the exact T-1459 changes listed (3 uncrossed flows out of `Decision?` and the 2 shifted flow labels `go` and `defer`).
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```
