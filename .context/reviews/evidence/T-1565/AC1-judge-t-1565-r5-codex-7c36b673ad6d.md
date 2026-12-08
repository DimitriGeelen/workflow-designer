# Reviewer evidence — T-1565 AC#1

- dispatch: `judge-t-1565-r5-codex-7c36b673ad6d`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `c699d5ebe95de9434eb3ee3977fc3b3fd44a585d`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `e14cc3ebc362e3c02ee344363aa4ab188042f5b5dfc655e5537bcc9178da8b98`
- result.md sha256: `f3a1b8123767092cadfd0b23c62ebc5b16a5d5688afd5a0e758d8418229d7f38`

## The worker's verdict block

```
## AC1 Our 24 maps read well in the 0.55.0-be.2 candidate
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
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+tier0-escalation.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+tier0-escalation.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Rule: Expected: no defect beyond the known ones, and the four re-cleaned maps at least as clean as before; inspect every supplied sheet for text clearance, complete Fit diagrams and intact toolbars.
Conclusion: All 15 sheets were opened and inspected, showing complete Fit diagrams and intact opening toolbars across all 24 maps, with no additional defect observed beyond the explicitly allowed exceptions and no additional collision in the four re-cleaned maps.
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

## AC1 Our 24 maps read well in the 0.55.0-be.2 candidate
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
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+tier0-escalation.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-11-task-lifecycle+tier0-escalation.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Location: docs/reports/dogfood/0.55.0-be.2/review/fit-12-upgrade-process+verification-gate.png region 0,0,1370,1686
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-1-arc-lifecycle..git-commit-flow.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-2-harvest-pipeline..review-emission.png region 0,0,2060,904
Evidence: image: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Location: docs/reports/dogfood/0.55.0-be.2/review/open1024-3-revisit-due-scan..verification-gate.png region 0,0,2060,904
Rule: Expected: no defect beyond the known ones, and the four re-cleaned maps at least as clean as before; inspect every supplied sheet for text clearance, complete Fit diagrams and intact toolbars.
Conclusion: All 15 sheets were opened and inspected, showing complete Fit diagrams and intact opening toolbars across all 24 maps, with no additional defect observed beyond the explicitly allowed exceptions and no additional collision in the four re-cleaned maps.

## Counter-search
Searched: All 12 Fit sheets and all three opening-state sheets; additionally opened the full-size Fit captures for arc-lifecycle, assumption-validation, harvest-pipeline, resume-status and task-lifecycle, plus the full-size 1024 captures for arc-lifecycle and harvest-pipeline.
Found: The known shape-obscured labels, lane-line caption intersections and six lane/header-line flow-label placements remain visible; context-memory retains its declared-authority notice; no restored-work toast or additional overlap was observed, and opening-state viewport clipping is consistent with the specified top-left scroll position.

## Change-my-mind
A supplied capture showing an additional text/shape or text/line collision outside the named exceptions, a clipped Fit pool or lane, a missing toolbar control, or a new collision involving one of the four re-cleaned maps would change this vote.
===END===
```
