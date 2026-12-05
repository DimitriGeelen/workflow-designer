# Reviewer evidence — T-1556 AC#1

- dispatch: `judge-t-1556-r5-codex-61123ffb8b46`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `a0edf0ebc37ea302f0b75feffe651607d799ad52`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `043d2edad04a8b335c2520fcb5ce9a07195c974c4a6666a795f6cc51a4d626d1`
- result.md sha256: `29d4f42bdf0f44fe2d1707fcf83998eb045562635e29e449e91aa3393fc35c02`

## The worker's verdict block

```
1. [AC] Clean layout makes stacked IDs readable and preserves the three maps
VERDICT: green
WHY: Visually inspected all 36 before/after stack and fit screenshots for audit, ladder, and inception at 1024, 1440, and 1920 in docs/reports/T-1556-evidence/, plus audit-after-stacklow-1024.png. The before views show IDs cut by subsequent boxes; the after views provide clear spacing with whole stacked IDs and unobscured step names. Audit retains five separate incoming lines at the join at every width; the stacklow image shows frw_4_learning whole. Inception’s frw_4_complete sits above the lower lane boundary at every width. Full-map comparisons show the expected spacing, lane-height, row-position, and flow-bend changes, with flows remaining connected and no new overlaps, crossings, or elements outside their lanes. Applied the criterion’s stated exclusions for existing non-stacked label placement.
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```

## The worker's full output (result.md)

```
1. [AC] Clean layout makes stacked IDs readable and preserves the three maps
VERDICT: green
WHY: Visually inspected all 36 before/after stack and fit screenshots for audit, ladder, and inception at 1024, 1440, and 1920 in `docs/reports/T-1556-evidence/`, plus `audit-after-stacklow-1024.png`. The before views show IDs cut by subsequent boxes; the after views provide clear spacing with whole stacked IDs and unobscured step names. Audit retains five separate incoming lines at the join at every width; the stacklow image shows `frw_4_learning` whole. Inception’s `frw_4_complete` sits above the lower lane boundary at every width. Full-map comparisons show the expected spacing, lane-height, row-position, and flow-bend changes, with flows remaining connected and no new overlaps, crossings, or elements outside their lanes. Applied the criterion’s stated exclusions for existing non-stacked label placement.
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```
