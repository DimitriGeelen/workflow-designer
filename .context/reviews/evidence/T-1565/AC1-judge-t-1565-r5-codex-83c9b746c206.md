# Reviewer evidence — T-1565 AC#1

- dispatch: `judge-t-1565-r5-codex-83c9b746c206`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `e2dc55e393fb2911322f138dc4b623bd92e04ec6`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `6b737bc53c24b605ac423304d9fc0473a8b48703b616cb3fbf79bbfd0abb355d`
- result.md sha256: `91cf86f2c51b83122d767eada39ab90479043e668f83e56c375b475ec6c96cd2`

## The worker's verdict block

```
## AC1 All 24 maps read well in the candidate
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Rule: Expected: no defect beyond T-1564, T-1569, T-1572, T-1573 and context-memory's no-authority notice; the four re-cleaned maps remain clean.
Conclusion: Visual inspection of all 15 sheets covering all 24 maps found readable steps, names, IDs and flow labels apart from the expressly accepted exceptions, intact Fit-view lanes and pools, complete opening-state toolbars, no restored-work toast, and no additional collision on the four re-cleaned maps.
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

## AC1 All 24 maps read well in the candidate
Vote: green
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-01-arc-lifecycle+assumption-validation.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-02-audit-process+context-memory.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-03-cross-host-dispatch+error-escalation-ladder.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-04-fabric-blast-radius+git-commit-flow.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-05-harvest-pipeline+healing-loop.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-06-inception-lifecycle+inception-review.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-07-promotion-pipeline+release-pipeline.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-08-resume-status+review-emission.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-09-revisit-due-scan+session-capture.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-10-session-handover+task-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+escalation-map.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Rule: Expected: no defect beyond T-1564, T-1569, T-1572, T-1573 and context-memory's no-authority notice; the four re-cleaned maps remain clean.
Conclusion: Visual inspection of all 15 sheets covering all 24 maps found readable steps, names, IDs and flow labels apart from the expressly accepted exceptions, intact Fit-view lanes and pools, complete opening-state toolbars, no restored-work toast, and no additional collision on the four re-cleaned maps.

## Counter-search
Searched: All 12 Fit sheets for text intersecting shapes, connectors and lane boundaries, clipped names, incomplete pools and crowded IDs; all three opening-state sheets for toolbar clipping and restored-work notices; full-size Fit captures of arc-lifecycle, assumption-validation, harvest-pipeline, resume-status and verification-gate for ambiguous details.
Found: The visible defects correspond to the listed exceptions: caption/lane intersections, the three maps with labels obscured by gateways, the six flow labels at lane or header boundaries, four abbreviated lane names, and context-memory's notice; no additional defect was found, and the four re-cleaned maps have clear step and ID placement outside those exceptions.

## Change-my-mind
A supplied-image region showing an additional obscured step, name, ID or flow label, an incomplete Fit-view pool or lane, a clipped toolbar, or a new collision on one of the four re-cleaned maps would change this vote.
===END===
```
