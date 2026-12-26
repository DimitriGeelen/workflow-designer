# Reviewer evidence — T-1943 AC#1

- dispatch: `judge-t-1943-r1-e662aead555b`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `a3de18abeacb6a0a02cef566f02e00cec6938ed3`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `94020c94de46a435bc6a883f16747680d4fb227dcbe32aa6a9280f7068a3faaa`
- result.md sha256: `303f778eee583c7f0d81e6360c037d19de085c7fc5076d05dc960fef064fa6d7`

## The worker's verdict block

```
## AC1 Object → fields → rules, with information preserved
Vote: green
Evidence: image: docs/reports/T-1931-evidence/v11-step-1440-panel.png region 17,128,280,185
Location: docs/reports/T-1931-evidence/v11-step-1440-panel.png region 17,128,280,185
Evidence: image: docs/reports/T-1943-evidence/v11-step-1440-panel.png region 19,130,280,208
Location: docs/reports/T-1943-evidence/v11-step-1440-panel.png region 19,130,280,208
Evidence: image: docs/reports/T-1943-evidence/v11-step-1920-panel-tech.png region 19,58,280,479
Location: docs/reports/T-1943-evidence/v11-step-1920-panel-tech.png region 19,58,280,479
Evidence: image: docs/reports/T-1931-evidence/v11-step-1440-panel-end.png region 17,342,280,412
Location: docs/reports/T-1931-evidence/v11-step-1440-panel-end.png region 17,342,280,412
Evidence: image: docs/reports/T-1943-evidence/v11-step-1440-panel-tech-end.png region 19,55,280,700
Location: docs/reports/T-1943-evidence/v11-step-1440-panel-tech-end.png region 19,55,280,700
Evidence: image: docs/reports/T-1943-evidence/stylea-step-1024-panel.png region 19,166,280,428
Location: docs/reports/T-1943-evidence/stylea-step-1024-panel.png region 19,166,280,428
Evidence: image: docs/reports/T-1943-evidence/stylea-step-1024-panel-tech-end.png region 19,0,280,639
Location: docs/reports/T-1943-evidence/stylea-step-1024-panel-tech-end.png region 19,0,280,639
Evidence: image: docs/reports/T-1943-evidence/fields-edit-1920-panel-end.png region 19,39,280,601
Location: docs/reports/T-1943-evidence/fields-edit-1920-panel-end.png region 19,39,280,601
Rule: Heads identify verb, object and direction; long-object direction phrases wrap whole; field checks preserve their meanings using operators and condition pills; Technical details starts closed and preserves remaining information when opened; nothing overlaps or is clipped.
Conclusion: Across all 31 supplied after images at 1024, 1440 and 1920 widths, the heads, field-associated rules, whole-phrase wrapping and disclosures satisfy the criterion, with the before images’ checks, examples, roles, references, types, cardinalities and system provenance retained visibly, in Technical details, or in the open field editor.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1943
reviewer: T-3580
round: 1
vote: green
failed: []

## AC1 Object → fields → rules, with information preserved
Vote: green
Evidence: image: docs/reports/T-1931-evidence/v11-step-1440-panel.png region 17,128,280,185
Location: docs/reports/T-1931-evidence/v11-step-1440-panel.png region 17,128,280,185
Evidence: image: docs/reports/T-1943-evidence/v11-step-1440-panel.png region 19,130,280,208
Location: docs/reports/T-1943-evidence/v11-step-1440-panel.png region 19,130,280,208
Evidence: image: docs/reports/T-1943-evidence/v11-step-1920-panel-tech.png region 19,58,280,479
Location: docs/reports/T-1943-evidence/v11-step-1920-panel-tech.png region 19,58,280,479
Evidence: image: docs/reports/T-1931-evidence/v11-step-1440-panel-end.png region 17,342,280,412
Location: docs/reports/T-1931-evidence/v11-step-1440-panel-end.png region 17,342,280,412
Evidence: image: docs/reports/T-1943-evidence/v11-step-1440-panel-tech-end.png region 19,55,280,700
Location: docs/reports/T-1943-evidence/v11-step-1440-panel-tech-end.png region 19,55,280,700
Evidence: image: docs/reports/T-1943-evidence/stylea-step-1024-panel.png region 19,166,280,428
Location: docs/reports/T-1943-evidence/stylea-step-1024-panel.png region 19,166,280,428
Evidence: image: docs/reports/T-1943-evidence/stylea-step-1024-panel-tech-end.png region 19,0,280,639
Location: docs/reports/T-1943-evidence/stylea-step-1024-panel-tech-end.png region 19,0,280,639
Evidence: image: docs/reports/T-1943-evidence/fields-edit-1920-panel-end.png region 19,39,280,601
Location: docs/reports/T-1943-evidence/fields-edit-1920-panel-end.png region 19,39,280,601
Rule: Heads identify verb, object and direction; long-object direction phrases wrap whole; field checks preserve their meanings using operators and condition pills; Technical details starts closed and preserves remaining information when opened; nothing overlaps or is clipped.
Conclusion: Across all 31 supplied after images at 1024, 1440 and 1920 widths, the heads, field-associated rules, whole-phrase wrapping and disclosures satisfy the criterion, with the before images’ checks, examples, roles, references, types, cardinalities and system provenance retained visibly, in Technical details, or in the open field editor.

## Counter-search
Searched: All supplied after images, including every panel-end, panel-tech and panel-tech-end capture, against the three before panel captures and two before panel-end captures.
Found: The minimum remains ≥10000, exclusive maximum remains <1e9, pattern and example remain intact, enumeration uses |, combined checks use &, and missing/null states retain their meanings; long style A heads preserve verb-object grouping, technical references wrap completely, and content crossing screenshot scroll boundaries is visible in companion captures.

## Change-my-mind
A supplied capture showing a lost before-image value, changed check meaning, split direction phrase, overlapping text, or technical text truncated beyond recovery in its companion capture would change this verdict.
===END===
```
