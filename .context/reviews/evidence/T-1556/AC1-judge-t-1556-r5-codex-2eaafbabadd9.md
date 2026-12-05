# Reviewer evidence — T-1556 AC#1

- dispatch: `judge-t-1556-r5-codex-2eaafbabadd9`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `578cf028702d8198e81c601775ab8a14bf24e7bb`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `09d610dae3b6593997939d3bdd4ce9299a8075f6a3210dc30becad9b5edcf0c7`
- result.md sha256: `55690254a26a83bde9c4b448a9d1fd55744519c3d9e2ed4f04352ce2196bbe65`

## The worker's verdict block

```
1. [AC] Clean layout leaves stacked IDs readable and maps intact
VERDICT: green
WHY: Opened all 36 before/after stack and fit screenshots for audit, ladder and inception at 1024, 1440 and 1920, plus audit-after-stacklow-1024.png, in docs/reports/T-1556-evidence/. The named IDs are clipped in the before views and whole in the after views. The supplemental audit view shows frw_4_learning whole. Audit retains five separate arrivals at the join; inception’s frw_4_complete clears the lane’s lower border. The fit comparisons show wider stack spacing, ladder’s lower defer event and taller lane, and inception’s taller Framework lane with its rows shifted. Steps remain inside their lanes, flows reach their steps, and nothing extends outside the pools. Applied the stated routing and non-stacked-ID exclusions.
GUIDANCE: None.
```

## The worker's full output (result.md)

```
1. [AC] Clean layout leaves stacked IDs readable and maps intact
VERDICT: green
WHY: Opened all 36 before/after stack and fit screenshots for audit, ladder and inception at 1024, 1440 and 1920, plus audit-after-stacklow-1024.png, in docs/reports/T-1556-evidence/. The named IDs are clipped in the before views and whole in the after views. The supplemental audit view shows frw_4_learning whole. Audit retains five separate arrivals at the join; inception’s frw_4_complete clears the lane’s lower border. The fit comparisons show wider stack spacing, ladder’s lower defer event and taller lane, and inception’s taller Framework lane with its rows shifted. Steps remain inside their lanes, flows reach their steps, and nothing extends outside the pools. Applied the stated routing and non-stacked-ID exclusions.
GUIDANCE: None.

2. [AC] Uncleaned maps place obstructed IDs clearly beside their steps
VERDICT: green
WHY: Opened all 18 uncleaned-before/after screenshots across the three maps and three widths. The before views show the specified clipping. In every after view, stacked-step IDs are whole and clearly attributable: audit’s Compliance ID is above its box, Traceability’s is right, Discovery’s and Enforcement’s are left; ladder’s A/C IDs are right, B’s left and D’s below; inception’s GO ID is above, NO-GO’s left and DEFER’s below. Side IDs sit within their own box’s vertical span. None overlaps a flow, arrowhead, flow label or another ID. Other visible changes match the explicitly permitted ladder and inception routing, label and gateway-caption changes.
GUIDANCE: None.

Summary: 2 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```
