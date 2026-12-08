# Reviewer evidence — T-1565 AC#1

- dispatch: `judge-t-1565-r5-antigravity-2e14d86631ff`
- worker kind: `antigravity` (vendor `google`, model `worker default`)
- seat: `antigravity`
- reviewed revision: `1d3ae6646f750ea2f416c99f4a666a6d8d374132`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `39bd3c7d76d3cd9f9e42d89a98ffde1990e9009787546f4d735aa73d085ebbaf`
- result.md sha256: `313627802f9f8e016472285f9730d507b649b6c7a649fed42f7d3aff2cbe36ec`

## The worker's verdict block

```
## AC1 First 12 maps read well at Fit 1920 (fit-01 to fit-06)
Vote: amber
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 890,1110,90,80
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 890,1110,90,80
Evidence: image: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-fit-1920.png region 1080,285,80,75
Location: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-fit-1920.png region 1080,285,80,75
Evidence: "<bpmn:exclusiveGateway id=\"frw_gw_pre\" name=\"pre-commit + commit-msg hooks pass?\">"
Location: examples/aef-processes/rendered/git-commit-flow.bpmn:176
Evidence: "<aef:constituents>"
Location: examples/aef-processes/rendered/git-commit-flow.bpmn:184
Rule: criterion: "is every step, name, id and flow label legible and clear of lines, flows and other shapes; are the lanes and the pool whole?" and "no defect beyond the known ones, and the three re-cleaned maps at least as clean as before"
Conclusion: Eleven of the twelve maps (including all three re-cleaned maps: arc-lifecycle, assumption-validation, harvest-pipeline; plus healing-loop's end caption verified inside the pool border) have no defect beyond the known filed issues, but git-commit-flow has an unfiled overlap on gateway frw_gw_pre where its purple constituents badge (4 constituents) is drawn behind and cut diagonally by the lower-left edge of the diamond, making the badge illegible.
Guidance: On map git-commit-flow, sheet fit-04-fabric-blast-radius+git-commit-flow.png, element frw_gw_pre ("pre-commit + commit-msg hooks pass?"), region 890,1110,90,80 (full-size git-commit-flow-fit-1920.png region 1080,285,80,75): either position the constituents badge on gateway diamonds clear of the diamond polygon and above its fill, or file this gateway constituents-badge overlap as a known issue and add it to the criterion's known-defects list.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1565
reviewer: antigravity
round: 6
vote: amber
failed: [1, 2]

## AC1 First 12 maps read well at Fit 1920 (fit-01 to fit-06)
Vote: amber
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 890,1110,90,80
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 890,1110,90,80
Evidence: image: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-fit-1920.png region 1080,285,80,75
Location: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-fit-1920.png region 1080,285,80,75
Evidence: "<bpmn:exclusiveGateway id=\"frw_gw_pre\" name=\"pre-commit + commit-msg hooks pass?\">"
Location: examples/aef-processes/rendered/git-commit-flow.bpmn:176
Evidence: "<aef:constituents>"
Location: examples/aef-processes/rendered/git-commit-flow.bpmn:184
Rule: criterion: "is every step, name, id and flow label legible and clear of lines, flows and other shapes; are the lanes and the pool whole?" and "no defect beyond the known ones, and the three re-cleaned maps at least as clean as before"
Conclusion: Eleven of the twelve maps (including all three re-cleaned maps: arc-lifecycle, assumption-validation, harvest-pipeline; plus healing-loop's end caption verified inside the pool border) have no defect beyond the known filed issues, but git-commit-flow has an unfiled overlap on gateway frw_gw_pre where its purple constituents badge (4 constituents) is drawn behind and cut diagonally by the lower-left edge of the diamond, making the badge illegible.
Guidance: On map git-commit-flow, sheet fit-04-fabric-blast-radius+git-commit-flow.png, element frw_gw_pre ("pre-commit + commit-msg hooks pass?"), region 890,1110,90,80 (full-size git-commit-flow-fit-1920.png region 1080,285,80,75): either position the constituents badge on gateway diamonds clear of the diamond polygon and above its fill, or file this gateway constituents-badge overlap as a known issue and add it to the criterion's known-defects list.

## AC2 Other 12 maps read well at Fit 1920 (fit-07 to fit-12)
Vote: amber
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 445,1110,85,75
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 445,1110,85,75
Evidence: image: docs/reports/dogfood/0.55.0-be.2/tier0-escalation-fit-1920.png region 630,285,80,70
Location: docs/reports/dogfood/0.55.0-be.2/tier0-escalation-fit-1920.png region 630,285,80,70
Evidence: "<bpmn:exclusiveGateway id=\"frw_gw_valid\" name=\"Valid single-use approval token?\">"
Location: examples/aef-processes/rendered/tier0-escalation.bpmn:156
Evidence: "<aef:constituents>"
Location: examples/aef-processes/rendered/tier0-escalation.bpmn:162
Rule: criterion: "is every step, name, id and flow label legible and clear of lines, flows and other shapes; are the lanes and the pool whole?" and "no defect beyond the known ones, and resume-status at least as clean as before"
Conclusion: Eleven of the twelve maps (including re-cleaned resume-status, plus task-lifecycle's end caption inside the pool border and session-handover's frw_end_handover wholly in the Framework lane) have no defect beyond the known filed issues, but tier0-escalation has an unfiled overlap on gateway frw_gw_valid where its purple constituents badge (2 constituents) is drawn behind and sliced across by the lower-left edge of the diamond, making the badge illegible.
Guidance: On map tier0-escalation, sheet fit-11-task-lifecycle+escalation-map.png, element frw_gw_valid ("Valid single-use approval token?"), region 445,1110,85,75 (full-size tier0-escalation-fit-1920.png region 630,285,80,70): either position the constituents badge on gateway diamonds clear of the diamond polygon and above its fill, or file this gateway constituents-badge overlap as a known issue and add it to the criterion's known-defects list.

## AC3 All 24 maps open well at 1024 (open1024-1 to open1024-3)
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Rule: criterion: "are the toolbar, the palette and the inspector whole and unclipped; does the map open with no 'Restored your unsaved work' toast; is the visible part of the map legible?"
Conclusion: Across all 24 maps in open1024-1 through open1024-3 (spot-checked at full 1024x900 on arc-lifecycle, assumption-validation, context-memory, error-escalation-ladder, git-commit-flow, tier0-escalation, and verification-gate), the two-row toolbar, left palette, and right inspector are whole and unclipped, no unsaved-work toast appears, and every visible canvas region is legible beyond the known context-memory notice and v0.55.0-be.1 badge.

## Counter-search
Searched: All 12 Fit-1920 sheets (fit-01 through fit-12), all 3 open-1024 sheets (open1024-1 through open1024-3), docs/reports/dogfood/0.55.0-be.2.md, and full-size shots for healing-loop, task-lifecycle, session-handover, context-memory, error-escalation-ladder, promotion-pipeline, release-pipeline, verification-gate, arc-lifecycle, assumption-validation, harvest-pipeline, resume-status, git-commit-flow, and tier0-escalation for either an acknowledgment of the gateway constituents-badge overlap or any other unfiled overlap (such as lane lines on context-memory working-memory ids, verification-gate flow labels, or pool-border crossings).
Found: No mention of the gateway constituents-badge overlap in docs/reports/dogfood/0.55.0-be.2.md or the criteria; on rectangular task/subprocess shapes (resume-status frw_6_gather, session-capture frw_1_capture, task-lifecycle frw_3_run) the constituents badge renders cleanly inside the bottom-left corner, whereas on the two gateways carrying constituents (git-commit-flow frw_gw_pre and tier0-escalation frw_gw_valid) the diamond edge cuts directly across the badge; all other checked areas (including the round-5 measured regions on healing-loop, task-lifecycle, and session-handover, plus context-memory working-memory ids and verification-gate labels) are clear.

## Change-my-mind
Updated Fit-1920 shots in which the constituents badges on git-commit-flow frw_gw_pre (fit-04 region 890,1110,90,80) and tier0-escalation frw_gw_valid (fit-11 region 445,1110,85,75) render whole and clear of the gateway diamond borders, or an updated criterion explicitly listing those two gateway constituents-badge overlaps as known filed defects.
===END===
Summary: 1 green, 2 amber, 0 red, 0 escalate, 0 not-evaluated
```
