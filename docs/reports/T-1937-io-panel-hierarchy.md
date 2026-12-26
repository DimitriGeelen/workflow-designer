# T-1937: the io panel as a hierarchy (object → fields → rules)

**Status:** EXPLORING. No build before a GO decision.

## Question

The read-only io block under each io row in the properties panel is a flat list of keyword lines (`typeRef …`,
`field …`, `expect …`, `example …`). The operator finds it clunky, hard to scan and hard to interpret (2026-12-26).
Should it become a hierarchy: the object the step reads or writes, then its fields, then each field's rules, with
conditions nested and technical attributes behind a disclosure?

IW-1..IW-4 are in the task file (Open Questions).

## Starting evidence

An independent review of the T-1931 screenshots (a TermLink worker briefed without the author's conclusion):
`docs/reports/T-1931-io-panel-readability-review.md`. In short:

- **Scannability:** an author cannot find in five seconds what the step reads or writes and from which system. The
  faintest grey sits on the words that carry the meaning: keywords at 2.84:1 contrast against the 4.5:1 minimum.
  Wrapped parts (`exclusiveMaximum 1e9`, `role match`) drift away from their field.
- **Interpretability:** `typeRef`, `conceptRef`, `cardinality`, `exclusiveMaximum`, "derived", "informational" and
  "v1 attribute" mean little to a process author.
- **Structure:** it recommends object → fields → rules, each field once with its rules, condition and example, and
  `ref`/`conceptRef`/`dataType`/raw patterns behind "Technical details". Mock-up in the review, section 3.
- **Ranked changes:** (1) rules as phrases, (2) action, object and system first, (3) contrast and field-name
  emphasis, (4) one rule per line in a second column, (5) technical details behind a disclosure, (6) group by field.

Changes 1 and 3 are split out as build task T-1938, since they hold under either layout. The badge miscount the
review noticed is T-1939 (fixed).

## Findings

(none yet)

## Dialogue Log

- 2026-12-26, operator: "I find it a little bit clunky, difficult to scan, difficult to interpret … could you do a
  critical review on the readability … and do we want a hierarchical-like object?" Outcome: the independent review
  above, then "yes proceed as suggested": this inception, T-1938 and T-1939.
