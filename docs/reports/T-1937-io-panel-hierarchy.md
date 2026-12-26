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

### F1. First prototype (2026-12-26)

`docs/reports/T-1937-prototype/index.html` shows today's panel (screenshot) beside the proposed hierarchy for the same
step ("Sync opportunity", the io of `tools/_t1249-v11-io-shots.mjs`), in the designer's dark theme at the panel's
320 px width. A research page, not designer code. (Its first screenshot was replaced by F2's two shots.)

- Each io opens with a coloured verb (READS blue, WRITES green), then the object and its system. The coloured line
  start stays the scanning cue (T-1938's learning).
- One row per field: the name in a 96 px left column, its rules on the right, one per line, with conditions and
  example under the same field.
- Rules as phrases, with the raw XML as a tooltip; roles as words (key, written, set when created); inputs labelled
  "checked before the step", outputs "after the step".
- typeRef, conceptRef, ref, dataType and raw systems behind "Technical details", collapsed.

Seen on the shot, against it: each io carries two disclosure lines ("Technical details", "edit attributes"), which
repeat five times. The editable name row above each block still reads "name" for unnamed io. (F1 first said the panel
grows taller, about 1100 px against about 830 px. That was wrong: today's screenshot is cut at the window, and the
real panel scrolls on: see `docs/reports/T-1931-evidence/v11-step-1440-panel-end.png`.)

### F2. Click to open one io (2026-12-26, operator's idea)

Operator: the technical details and edit line matter for one object at a time, so they should appear when that object
is clicked and focused, with a natural cue that it can be clicked (an affordance / signifier). Agreed and built into
the prototype; the operator chose to keep the rules visible when an io is closed.

- Each io header ends in a chevron (›), and hovering the block tints it. The header is the click target (Tab, then
  Enter or Space, from the keyboard; `aria-expanded` says its state).
- Opening an io turns its border green and the chevron down, and shows one line: "Technical details · Edit
  attributes". Technical details opens below it.
- One io open at a time (accordion). It does not close on a click elsewhere.
- Shots: `prototype-closed.png` (all closed, about 1000 px for the whole step) and `prototype-open.png` (the third
  io open, its technical details shown).

For a build: the designer rebuilds the panel on every change, so the open io must be remembered across a re-render,
or editing an attribute would snap it shut. The chevron is small and dim at rest; whether it is visible enough is
for the operator's look.

### F3. Who sees it: a census of io kinds (2026-12-26)

Our 24 corpus maps (`examples/aef-processes/rendered/`) carry 43 io in 10 maps, every one plain v1 (name, type,
required): no typeRef, no aef:field, no aef:expect, aef:when or aef:example. A v1 io already shows only its editable row
and keeps it. In this repo, v1.1 io lives only in the kit's exemplar and test fixtures; the real users are consumer maps
(AEF's lifecycle maps, Greenfield's, authors following the kit). So the change is felt on their maps. Our dogfood pass
cannot exercise it, and a build's evidence must come from the v1.1 fixtures (`tools/_t1249-v11-io-shots.mjs`), the
exemplar and Greenfield's fixture.

The properties panel is 320 px wide at 1024, 1440 and 1920 alike (T-1931 panel shots), so the two-column layout does
not depend on the screen width.

## Recommendation (2026-12-26)

GO in two slices: (A) the read-only hierarchy with phrases and a per-io Technical details toggle; (B) click to open one
io. Reasoning and evidence: the task's Recommendation section; questions IW-1..IW-4 answered there.

## Dialogue Log

- 2026-12-26, operator: "I find it a little bit clunky, difficult to scan, difficult to interpret … could you do a
  critical review on the readability … and do we want a hierarchical-like object?" Outcome: the independent review
  above, then "yes proceed as suggested": this inception, T-1938 and T-1939.
- 2026-12-26, operator, on T-1938's before/after shots: "It's gotten worse instead of better … the green actually
  makes it more scannable … the hierarchy is the same." Outcome: T-1938 parked (nothing committed); operator chose
  "1, build the hierarchy prototype": F1.
- 2026-12-26, operator, on F1: technical details and edit attributes "pop up because they are relevant for each
  object … once we click an object and it gets focused", with "some kind of instinctive, natural ability to know …
  we can click it", and it expands on click. Reflected (progressive disclosure; a visible signifier, the whole
  header as target, one open at a time, no auto-close, keyboard, state kept across re-render). Operator: "1 yes
  rules visible": F2.
