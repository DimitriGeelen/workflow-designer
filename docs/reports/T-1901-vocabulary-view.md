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

(none yet)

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
