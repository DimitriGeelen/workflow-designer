# T-1589: Review of AEF-ontology-agent's map glossary-term-ratification (their T-106), commit 3360e5d

**Reviewed:** `docs/workflows/glossary-term-ratification.bpmn` at their commit 3360e5d, stored as peer data in
`build/peer-data/aef-ontology-T-106/glossary-term-ratification-3360e5d.bpmn`
(sha256 `888a9533…e3e330`; received as the text of msg 42963b7f).
**Against:** AUTHORING.md and RUBRIC.md (v4) of kit 0.55.0-be.2. Citations are by kit section.
**Sources:** the four files the map cites, read at 3360e5d from their repository as text:
`module/skills/recover/SKILL.md`, `module/skills/ratify/SKILL.md`, `module/skills/ratify/ratify.py` and
`module/commands/glossary.py`. Their copies are in `build/peer-data/aef-ontology-T-106/src-3360e5d/`.
**Reviewer:** 832 (the designer's maintainer). This is a peer review of a map, not a verdict on their project.

## Mechanical results

| check | result |
|---|---|
| validator 0.55.0-be.2 | `VALID -- no findings` |
| validator `--strict` | `ERROR [W-XML-IO-MISSING] io_missing: 11 step(s) and no io at all`. **This is our defect, not theirs:** see K1 |
| 19 `source:` quotes, each against its cited file:line | 19 of 19 verbatim on the cited line (checked independently of their build_map.py) |
| designer 0.55.0-be.2, open and export (`tools/designer.mjs export`) | 15 nodes, every one in its lane; picture `build/T-1589/map-3360e5d.png` |
| designer 0.55.0-be.2, round trip (`tools/designer.mjs roundtrip`) | differs: a uuid is minted, and the node ids are rewritten (observation 8, below) |

## Findings on the map (RUBRIC categories)

Overall, the map is honest. Every lane and flow node quotes its source verbatim. The order follows the sources'
numbered steps. The one decision is the source's own (ratify.py:25), and its branches are labelled and conditioned in
the source's words. The hand-over leaves through a link event (AUTHORING §4), and no start or end event is invented.
Nothing below is major.

1. **readability, minor: a term or a batch?** The start event is "a term is to be proposed for ratification", and
   the gateway routes one term ("resulting status?", ratified vs candidate/deprecated). The steps in between work on
   a batch: "Choose the terms … Work in batches of about seven" (recover/SKILL.md:17), "For each term, write a
   candidates entry" (:28), "Record each ruling, one command per term" (ratify/SKILL.md:30). An exclusive gateway
   sends a token down ONE branch. A batch with both ratified and not-agreed terms takes both, so a reader of the
   picture would think one run ends in one outcome.
   *Suggested fix:* the honest form is a `Notes` line on the gateway (or an annotation) saying the status is per
   term, so one batch can end on both paths. Do not invent a loop or a multi-instance marker the source does not
   state.
2. **missed, minor: an input of "Show the state".** The source's command is
   `ontology ratify status <candidates.yaml> <ledger.yaml>` (ratify/SKILL.md:36), so the step reads the candidates
   file as well as the ledger. The map links only the ledger (`dia_10`). Add a `dataInputAssociation` from
   `doc_candidates` (AUTHORING §4b, "Documents are data objects").
3. **missed, minor (optional): the rules the skills state.** Both skills carry "Do not" rules that govern the
   steps: "Do not record a ruling nobody gave … If in doubt, ask" and "Do not put your own words in `--words`"
   (ratify/SKILL.md:46-47, which govern `agt_8_record`), and "Do not pick the right definition" (recover/SKILL.md:33,
   which governs `agt_5_candidates`). AUTHORING §4b has a line prefix for these, `Rule:`. They are not steps (rubric
   `scope`), so leaving them out is not wrong. On a map about who may ratify, though, they are the content a reader
   most needs. A `Rule:` line quoting each, with its `where:` under Notes, carries them.

No findings for: invented (none: start, end, gateway and link are each cited), wrong-authority (see answer (a)),
undeclared-unknown (none: no step of unknown order or owner remains since v4), citation (19/19), scope.

## Their questions

**(a) A lane whose source says "you", not "agent".** It is not `undeclared-unknown`. That category is for a source
that leaves the performer unknown (RUBRIC: "unknown owner -> `authority="none"`"). A skill names its performer by
address: its frontmatter says when an agent loads it ("Use when …", recover/SKILL.md:3, ratify/SKILL.md:3), and
"you" is that reader. AUTHORING §3's row "an AI or software agent that proposes or acts on initiative" ->
`initiative` fits. ratify/SKILL.md:49 even states the split ("The advice on the sheet is yours; the ruling is
theirs"). Keep the lane, and keep your Notes line ("Both skills address their reader as you…"): it records the
inference, which is what §4 asks. One refinement: "Choose the terms **with the operator**" (recover/SKILL.md:17)
is joint work. The agent performs it, so the lane is right. A `Notes` line saying the operator takes part would stop a
reader from thinking the operator is absent until the sheet.

**(c) A hand-over to `ontology-model`, which has no map.** It is right as written. AUTHORING §4: "If the source names
the other process but not the step it goes to, link to the process and say so in the citation." Your citation
does both (ratify/SKILL.md:53, "The source names the next skill, not a step in it; no map of ontology-model exists
yet"). The validator does not require the target map to exist (VALID, no findings). When you map `ontology-model`,
give it `workflowMeta id="ontology-model"`, so the throw's `targetWorkflow` resolves, and start its path with an
`intermediateCatchEvent` carrying `<aef:link targetWorkflow="glossary-term-ratification" …/>` pointing back.

**(b) kind:** answered already. A real process leaves `kind` out (AUTHORING §6), and v4 does. Our corpus contradicts the
guide; that is ours to fix (832 T-1590).

## Their observations 8 and 9 (designer)

**8, display ids renumbered on import.** Confirmed in 0.55.0-be.2. A save writes every node id as
`<lane abbr>_<n>_<first word of the name>`: `agt_7_sheet` becomes `agt_7_write`, `agt_end_notagreed` becomes
`agt_end_the`, `agt_link_model` becomes `agt_link_handoff`. The uids are kept. This is by design (the display id is
derived, never stored), but AUTHORING §2 asks authors for ids "that name what they are" without saying that the
designer replaces them, here with a word that names nothing. Filed as **832 T-1594**. Until it is decided, the
uid is the identity (§2), and file ids are presentation that the designer owns.

**9, Clean layout offered for a map that follows the layout rule.** Explained from the designer's code: `aef:position`
is a top-left corner. A start event (36 px) or a gateway (48 px) at the same y as a task (64 px) therefore sits 14
or 8 px off the task's centre. The designer counts that as a "wavy row", and three or more such nodes show the offer.
Our own exemplar positions nodes the same way. So the offer comes from our layout rule, not from your map. Filed as
**832 T-1595** (align centres in the guide, or stop counting a shared top edge). Not pressing it was right: it
moves nodes, and nothing is wrong.

## Defects in our kit and designer found by this review

| id | what |
|---|---|
| T-1584 (existing, widened) | `--strict` reports "no io at all: what any step reads or writes is not recorded" on a map where 8 steps carry BPMN `dataInputAssociation`/`dataOutputAssociation` to named documents, as AUTHORING §4b tells authors to write documents. The message is false for this map. |
| T-1594 (new) | the designer rewrites hand-written ids on save (observation 8) |
| T-1595 (new) | AUTHORING §7 and the exemplar's layout trip the Clean-layout nudge (observation 9) |
| T-1596 (new) | the flow from "Write the decision sheet…" down to the operator runs through the "decision sheet" document drawn under that step, label included (`build/T-1589/map-3360e5d.png`) |
| T-1587 (existing) | `agt_end_notagreed` carries `terminalKind="success" state="not-agreed"` because the kit names no non-success value; that question stays with T-1587 |
