# Reviewer evidence — T-1556 AC#2

- dispatch: `judge-t-1556-r5-codex-83a209365ece`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `6f730ef3335dd184e6af3823e12d2f6b97bf7abb`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `088dbcdaa91a5d9b5467e1ff4b1de58c6120b0e3182c1dff952df0ab51b465aa`
- result.md sha256: `7b8e470c92c1e8c4979da427c7cde6730113e9d749a871c90868869c937b9de3`

## The worker's verdict block

```
1. [AC] IDs remain readable and attributable on uncleaned maps
VERDICT: green
WHY: Opened and compared all 18 supplied images in docs/reports/T-1556-evidence/: {audit,ladder,inception}-uncleaned-{before,after}-{1024,1440,1920}.png. At every width, the before images show the documented clipping: four audit IDs, ladder’s agt_3_doctrine and agt_4_doctrine, and inception’s frw_5_complete and frw_6_complete. In every after image, all stacked-step IDs are whole and clearly associated with their own boxes. Audit’s IDs sit above, directly beside, or below their respective checks; ladder’s A/C IDs sit directly right, B’s directly left, and D’s below; inception’s GO ID sits above, NO-GO’s directly left, and DEFER’s below. None overlaps a flow, arrowhead, flow label, or another ID. Other visible differences match the stated exceptions: ladder’s three flows, three flow labels and gateway name/ID; inception’s three decision flows and two labels. No additional visual changes observed.
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```

## The worker's full output (result.md)

```
1. [AC] IDs remain readable and attributable on uncleaned maps
VERDICT: green
WHY: Opened and compared all 18 supplied images in `docs/reports/T-1556-evidence/`: `{audit,ladder,inception}-uncleaned-{before,after}-{1024,1440,1920}.png`. At every width, the before images show the documented clipping: four audit IDs, ladder’s agt_3_doctrine and agt_4_doctrine, and inception’s frw_5_complete and frw_6_complete. In every after image, all stacked-step IDs are whole and clearly associated with their own boxes. Audit’s IDs sit above, directly beside, or below their respective checks; ladder’s A/C IDs sit directly right, B’s directly left, and D’s below; inception’s GO ID sits above, NO-GO’s directly left, and DEFER’s below. None overlaps a flow, arrowhead, flow label, or another ID. Other visible differences match the stated exceptions: ladder’s three flows, three flow labels and gateway name/ID; inception’s three decision flows and two labels. No additional visual changes observed.
GUIDANCE: None.

Summary: 1 green, 0 amber, 0 red, 0 escalate, 0 not-evaluated
```
