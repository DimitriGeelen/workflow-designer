# Reviewer evidence — T-1945 AC#1

- dispatch: `judge-t-1945-r1-cae812dde89e`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `3f711cbf7233270867d4be84def5104f0c1ded96`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `b7c506aebc32b3c552c82843ebb87dcd6fab6bf53eddc92389e675075491e5f0`
- result.md sha256: `96f3efe90eca0eeab08ceb5c468237aed75ecdcbe581f832f787979c17ad8353`

## The worker's verdict block

```
## AC1 I/O hierarchy and raw attributes
Vote: red
Evidence: image: docs/reports/T-1945-evidence/aef-task-lifecycle-v7-01-tl_create-tech.png region 20,500,283,294
Location: docs/reports/T-1945-evidence/aef-task-lifecycle-v7-01-tl_create-tech.png region 20,500,283,294
Evidence: "<aef:field fieldRef=\"aef.task.status\" role=\"write\"/>"
Location: tests/fixtures/aef/aef-task-lifecycle-v7.bpmn:101
Evidence: "for (const k of tech) techRows.push([k, attrs.get(k)]);"
Location: src/aef-workflow-designer.html:10318
Rule: “Technical details holds the raw attributes.”
Conclusion: In aef-task-lifecycle-v7, step tl_create, the open Technical details shows object attributes and field references but omits field role attributes and the status expectation’s raw const and description attributes, so this clause is not met.
Guidance: Include the raw field and expectation attributes in Technical details, including role="write" and const="captured", and recapture the affected steps; also supply captures per width as requested, since the current capture script explicitly substitutes one width.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1945
reviewer: T-3580
round: 1
vote: red
failed: [1]

## AC1 I/O hierarchy and raw attributes
Vote: red
Evidence: image: docs/reports/T-1945-evidence/aef-task-lifecycle-v7-01-tl_create-tech.png region 20,500,283,294
Location: docs/reports/T-1945-evidence/aef-task-lifecycle-v7-01-tl_create-tech.png region 20,500,283,294
Evidence: "<aef:field fieldRef=\"aef.task.status\" role=\"write\"/>"
Location: tests/fixtures/aef/aef-task-lifecycle-v7.bpmn:101
Evidence: "for (const k of tech) techRows.push([k, attrs.get(k)]);"
Location: src/aef-workflow-designer.html:10318
Rule: “Technical details holds the raw attributes.”
Conclusion: In aef-task-lifecycle-v7, step tl_create, the open Technical details shows object attributes and field references but omits field role attributes and the status expectation’s raw const and description attributes, so this clause is not met.
Guidance: Include the raw field and expectation attributes in Technical details, including role="write" and const="captured", and recapture the affected steps; also supply captures per width as requested, since the current capture script explicitly substitutes one width.

## Counter-search
Searched: Open Technical details captures for tl_parked and dl_resolve, the source map for tl_create, and ioV11Block’s field, expectation, and Technical details rendering.
Found: Roles and expectations appear as readable text above Technical details, with some raw attributes assigned to tooltips; the Technical details renderer includes object attributes and field references but does not include those raw child attributes. These observations establish a specific failure without asserting that uninspected screenshots fail.

## Change-my-mind
The affected open Technical details captures show the raw field roles and expectation attributes alongside their field references, and the requested width coverage is supplied.
===END===
```
