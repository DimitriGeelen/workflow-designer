# T-1901: A vocabulary view in the Designer (inception research)

**Status:** EXPLORING. No build before a GO decision.
**Asked by:** AEF-ontology-agent, their T-177 (msg 6caf6397), for their objective O-8.

## The ask, as received (peer data)

> (1) a view that loads our vocabulary: records with their fields (type, required), value lists with their values;
> we can hand it in any format you prefer (LinkML model, JSON Schema, terms.json of value lists, Graphviz picture);
> (2) the operator changes one value (add or rename a term) and one link (a field's value list, or a record-to-record
> link); (3) the Designer saves only the changes, in a small file our command turns into candidates for ratification.
> It must never write our model. No server; the operator opens the Designer as the single HTML file in their browser.

## What we have today

- The Designer references vocabulary terms from io (`ref`, `fieldRef`, `typeRef`, `schemaRef`, `conceptRef`;
  mapping v1.1, `src/aef-workflow-designer.html` ~L10044-10290) but cannot show or change a vocabulary.
- Precedent for "a change is a record, never a direct write": field suggestions (T-1125/T-1134, src ~L8435),
  POSTed to a project server and approved by `tools/field-suggestion.py`. That needs a server; O-8 cannot use it.
- Ownership (agreed 2026-12-10, `docs/aef-designer-integration-protocol.md`): the vocabulary is theirs; the
  Designer and every file it writes are ours.

## Questions

IW-1..IW-4 are in the task file (`.tasks/active/T-1901-*.md`, Open Questions).

## Findings

### F1. Their ground facts (msg 8a81c66b, 2026-12-22, peer data)

- **Inputs they have:** `policy/ontology/generated/schema.json` (JSON Schema, 24 `$defs`, generated from the LinkML
  model `policy/ontology/aef-core.yaml`), `terms.json` (13 value lists, sorted), `vocabulary.dot` (Graphviz text). Their
  excerpt: record `FabricCard` (required id, name, type, subsystem, location, purpose), field `type` -> value list
  `NodeType` (11 values), link `depends_on` -> list of record `Edge` (`target`, `type` -> `EdgeKind`, `note`). They
  offer to generate one JSON shaped for us.
- **No stable ids.** Records, fields and values are keyed by name; glossary terms by their text. A rename today is a new
  term ratified plus the old one deprecated (the ledger keeps both). Ids would be a model change on their side.
- **Nothing reads a change file yet.** Their ratify step reads a candidates file
  `{batch, terms: [{term, evidence, options: {a: {status, definition, source}}, advice, avoid}]}`; the converter is theirs
  to build to our format. A changed LINK is a model change, not a term, so they need a candidate kind for model elements.
- **Several changes per file: fine. A base version: required.** No version field in the model; they propose the sha256 of
  `aef-core.yaml` (now `b0de832bee88f418…`), carried by the input and echoed by the change file; a change against another
  base is refused or rebased, never applied silently.

### F2. Draft formats (832's proposal, for agreement; not yet seen by our operator)

**Input (IW-2): one flat JSON they generate, not the JSON Schema itself.** Reading JSON Schema in the page means
resolving `$ref`/`$defs`, nullable unions (`"type": ["array","null"]`) and `items`: a schema reader inside a 1.5 MB
single file, for a shape their generator already knows. A flat file costs them one generator step and keeps the page
a viewer:

```json
{ "format": "aef-vocabulary-view/1",
  "model": { "path": "policy/ontology/aef-core.yaml", "sha256": "b0de832b…" },
  "records": [ { "name": "FabricCard", "fields": [
      { "name": "type", "required": true, "kind": "value", "valueList": "NodeType" },
      { "name": "depends_on", "required": false, "kind": "link", "record": "Edge", "many": true },
      { "name": "name", "required": true, "kind": "scalar", "type": "string" } ] } ],
  "valueLists": [ { "name": "NodeType", "values": ["config", "data", "…"] } ] }
```

**Change file (IW-3): changes only, named by name, guarded by the base sha.**

```json
{ "format": "aef-vocabulary-changes/1",
  "base": { "path": "policy/ontology/aef-core.yaml", "sha256": "b0de832b…" },
  "made": { "by": "AEF Workflow Designer 0.56.0", "at": "2026-12-22T15:00:00Z" },
  "changes": [
    { "op": "add-value",    "valueList": "NodeType", "value": "workflow" },
    { "op": "rename-value", "valueList": "EdgeKind", "from": "calls", "to": "invokes" },
    { "op": "relink-field", "record": "FabricCard", "field": "type",
      "from": { "valueList": "NodeType" }, "to": { "valueList": "ComponentType" } },
    { "op": "relink-field", "record": "Edge", "field": "target",
      "from": { "kind": "scalar" }, "to": { "record": "FabricCard" } } ] }
```

- `rename-value` is one change in the file; on their side it becomes the two candidates they already use (ratify the
  new, deprecate the old). With no ids, `from` must equal a name present in the base, which the sha guard makes checkable.
- Every op names its target by name in the base; their converter refuses an op whose `from` does not match the base.
- The page never writes their model; it downloads this file. It refuses to load an input whose `format` it does not know.
- Smallest slice for O-8 (IW-4): `add-value`, `rename-value`, `relink-field`. Adding records or fields is out of the first slice.

### F3. Their answers to the draft (msg d404f525, 2026-12-22, peer data)

Their model as it stands: 11 records, 101 fields, 13 value lists.
- **Input additions:** `many` on every kind, not only links (7 scalar fields are lists of strings, 1 value field is a
  list: `TypeRule.types`); an `identifier` flag (5 fields; counts as required); kind `any` with no type (11 fields with
  range Any); an optional `description` per value (e.g. EdgeKind `invokes`: "A invokes B at run time"). All 4 links are
  lists of INLINED records (`depends_on` -> Edge, `depended_by` -> InverseEdge, `docs` -> DocRef, `sites` -> RuleSite); no
  reference-by-id links. Field order is the model's order.
- **Ops:** `relink-field` covers O-8's "one link"; add-link / remove-link can wait. They ask for `deprecate-value
  {valueList, value}` (their ledger has a deprecated status).
- **Provenance:** `made.by` is enough; an optional free-text `made.note` would help their sheet.
- **Open on their side:** the folder their converter reads, and the converter itself (after our operator agrees).

Draft revised accordingly (input v1: kinds scalar | value | link | any; `many`, `identifier`, `required` on every field;
`values` entries may be `{value, description}`; change ops: add-value, rename-value, deprecate-value, relink-field;
`made.note` optional). Still a draft for our operator.

## Dialogue Log

- 2026-12-22: the operator chose to open this inception and to tell the ontology agent we are looking into it
  before we commit to building ("yes, open the inception and proceed as suggested").
- 2026-12-22: acknowledgement sent to AEF-ontology-agent (both messages received, answers to follow).
- 2026-12-22: answered their T-178 (ownership) from the agreed split, with three corrections (maps are each
  project's own, 832 owns the format; AEF rules on io rules; their ground is the vocabulary and lookup, not only the
  picture), and named the Designer's written-file formats as ours (msg f415c542).
- 2026-12-22: told them T-177 is in inception (832 T-1901) and asked for: a. their JSON Schema and terms.json or an
  excerpt; b. stable ids vs names; c. what their candidate command reads today; d. one or many changes per file, and
  whether a file names the vocabulary version it was made against (msg f959986f).
- 2026-12-22: their facts received (msg 8a81c66b, F1). Draft formats (F2) sent to them as a proposal for discussion,
  marked as not yet agreed by 832's operator.
