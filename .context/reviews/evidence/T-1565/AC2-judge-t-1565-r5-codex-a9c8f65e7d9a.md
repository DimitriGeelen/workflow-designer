# Reviewer evidence — T-1565 AC#2

- dispatch: `judge-t-1565-r5-codex-a9c8f65e7d9a`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `1d3ae6646f750ea2f416c99f4a666a6d8d374132`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `a4965fc739316c3d228e5ef41f98a526d06565392973e6697662cb0960dd0ecc`
- result.md sha256: `ceb6df0d086ec41fd13fddc9dc58617ade93be559cd99ae5ca658d000e19ef54`

## The worker's verdict block

```
## AC2 Other 12 maps at Fit 1920
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Location: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Evidence: image: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Location: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Rule: All twelve maps must have legible, unobstructed content and whole pools and lanes, except the explicitly listed known issues; resume-status must remain clean.
Conclusion: All six sheets show no additional defect, the full-size resume-status remains clear, task-lifecycle’s end text stays inside its pool, and session-handover’s end event and text stay within the Framework lane.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1565
reviewer: rung-5-panel:codex
round: 1
vote: green
failed: []

## AC1 First 12 maps at Fit 1920
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/healing-loop-fit-1920.png region 1440,250,160,60
Location: docs/reports/dogfood/0.55.0-be.2/healing-loop-fit-1920.png region 1440,250,160,60
Rule: All twelve maps must have legible, unobstructed content and whole pools and lanes, except the explicitly listed known issues; the re-cleaned maps must remain clean.
Conclusion: Inspection of all six sheets and full-size checks of the three re-cleaned maps and healing-loop found no additional defect, with healing-loop’s end caption and id inside the pool.

## AC2 Other 12 maps at Fit 1920
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Location: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Evidence: image: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Location: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Rule: All twelve maps must have legible, unobstructed content and whole pools and lanes, except the explicitly listed known issues; resume-status must remain clean.
Conclusion: All six sheets show no additional defect, the full-size resume-status remains clear, task-lifecycle’s end text stays inside its pool, and session-handover’s end event and text stay within the Framework lane.

## AC3 All 24 opening views at 1024
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Rule: Every opening view must retain whole toolbar, palette and inspector, legible visible map content, and no restored-unsaved-work toast, allowing the stated notice and version badge.
Conclusion: All 24 panels show intact interface columns and wrapped toolbars, readable visible map content and no restored-unsaved-work toast, with only the allowed context-memory notice and version badge.

## Counter-search
Searched: Every supplied sheet for text collisions, truncated pools, broken lanes, clipped interface controls and restoration toasts; full-size Fit images for arc-lifecycle, assumption-validation, harvest-pipeline, resume-status, healing-loop, task-lifecycle and session-handover; full-size 1024 images for arc-lifecycle, error-escalation-ladder, context-memory, session-capture and verification-gate.
Found: The named caption, flow-label and lane-name exceptions remain visible; the three disputed end regions remain within their borders, and no additional defect was found.

## Change-my-mind
A supplied-image region showing an unlisted text collision, text crossing its pool boundary, a clipped toolbar or inspector control, or a restored-unsaved-work toast would change the corresponding green verdict.
===END===
```
