# I/O contract panel: independent UI review (T-1931 evidence)

Evidence: all eight PNGs in `docs/reports/T-1931-evidence/` were opened. Word positions, colours and contrast on the
two lines in question were also measured from the pixels of the three panel screenshots. This is a review of static
images: hover, tooltips, "edit attributes" when open, and the light theme were not seen.

## Part A: acceptance verdict

| Width | Verdict | What was seen |
|---|---|---|
| 1024 | GREEN | Both lines present, one line each, unclipped |
| 1440 | GREEN | Same |
| 1920 | GREEN | Same |

Measured, identical at all three widths (the panel is 320 px wide in each, so the widths are not independent layouts):

| Part | `expect ClosedReason absent true` | `expect Horizon null true` |
|---|---|---|
| `expect` | lime (196,238,84), x 30-65 | same colour, same x |
| field | near-white (232,234,239), starts x 72 | same colour, same x |
| keyword | grey (90,97,115), 12 px after the field | same colour, same gap |
| value | near-white, 8 px after the keyword | same colour, same gap |

Nothing on the panel looks clipped, overlapped or missing. Content cut at the top and bottom edges is scroll position;
the two panel-end images show the panel ends cleanly at "+ add output".

**Caveat on GREEN.** It means the null line matches the absent line, which is how the criterion defines "reads clearly".
In absolute terms the keyword is weak on BOTH lines: grey on the panel background is **2.84:1**, below the WCAG AA
minimum of 4.5:1 for text this size. That is the panel's existing keyword colour, not something this line got wrong.
If "reads clearly" is meant to include contrast, the verdict is AMBER at all three widths.

## Part B: readability of the read-only block

The owner is right. The block is a tidy print-out of the stored attributes, not an explanation of what the step does.

### 1. Scannability

| Question | Under 5 seconds? | Why |
|---|---|---|
| Which object? | No | `sf:Opportunity` is on the second line, after `ref nid:x v1 attribute`, in the same weight as everything else |
| Read or write? | No | `operation upsert` sits at the far right of a line; at field level it is a grey `role` |
| Which fields? | Partly | lime `field` helps, but on `opp` the only `field` line is LineItems[]; Status, Amount, ClosedReason and Horizon appear only as `expect` |
| What must be true? | Partly | lime `expect` is findable, but the rule itself is the dimmest text on the line |

What slows the eye:

- **Emphasis is upside down.** Lime goes to the repeated words `field` / `expect`; every value is equally white; the
  word that carries the meaning (`minimum`, `absent`, `null`) is grey at 2.84:1. With the grey unread, the line says
  "expect Horizon true", the opposite kind of statement from "Horizon must be null".
- **Wrapping breaks ownership.** `exclusiveMaximum 1e9  pattern ^[0-9]+$` wraps to the same left edge as a new entry,
  so it does not visibly belong to Amount. The same happens on the first output, where `role match` and `role create`
  drop under their fields while `role write` stays on its line. Three equal facts get two different shapes.
- **No columns.** Keyword and value positions change on every line, so nothing can be compared by running down the block.
- **Object facts and field facts run together.** `cardinality one` (the object) and `cardinality many` (LineItems) are
  two lines apart, separated only by a 2 px indent.
- **Notes look like data.** "derived · step default" and "derived · prefix sfdc" wrap onto a second line, spending the
  most space on the least important text.
- **Rows have no identity.** Every row after the first shows an empty `name` box, the most prominent thing in the
  row. Three outputs in a row read "name / string", and the real identity (Tacton Opportunity, Salesforce Opportunity,
  Salesforce Account) is in the small print below.
- **The controls contradict the block.** The type select says `string` for `opp`, which the block describes as an
  Opportunity with line items. `dataType id` adds a third type.

Also noticed: the badge on the selected "Sync opportunity" step reads `1→0`, while its panel lists 2 inputs and 3
outputs. Possibly only named rows are counted. Worth checking separately; to an author it looks wrong.

### 2. Interpretability

| Shown | Problem for a business author | Plainer label |
|---|---|---|
| `typeRef sf:Opportunity` | schema term plus prefix | **Opportunity** · Salesforce |
| `conceptRef biz:Deal` | unclear how it differs from typeRef | Business term: Deal |
| `fieldRef sfdc:Opportunity.Id` | schema term | Field: Opportunity › Id |
| `sourceSystem` / `targetSystem` | understandable, but code style | Read from / Written to |
| `cardinality one` / `many` | data-modelling term | One record / A list |
| `dataType id informational` | unclear whether it matters | Data type: ID (note only) |
| `operation upsert` | database jargon | Update, or create if missing |
| `role match` | match what? | Used to find the record |
| `role write` / `create` / `read` | the difference between write and create is invisible | Written / Set only on create / Read |
| `enum Won, Closed Won` | programming term | is one of: Won, Closed Won |
| `const TradeIn` | programming term | is TradeIn |
| `minimum 10000` | fine | at least 10,000 |
| `exclusiveMaximum 1e9` | jargon and scientific notation | less than 1,000,000,000 |
| `pattern ^[0-9]+$` | a regular expression | Format: digits only (raw pattern in details) |
| `absent true` | reads as a yes/no value | must not be present |
| `null true` | same, and looks the same as absent | is present but empty (null) |
| `derived · step default` | derived from what? | from step setting |
| `derived · prefix sfdc` | same | worked out from "sfdc" |
| `v1 attribute` | version history | Old format (details only) |
| `req` | abbreviation | Required |

The exact meaning of `match`, `create`, `absent` and `null` should be confirmed against the mapping spec before these
labels ship. Only recognised patterns should be translated; for others show "Custom format" and the raw pattern. An
unknown prefix should be shown as written, never guessed.

### 3. Structure

Yes, make it a hierarchy: **object → fields → rules**, conditions nested under what they qualify. The data already has
this shape; the flat list hides it. Each field should appear once, with its rules and example together, instead of
Amount appearing under `expect` and again under `example`.

    opp                                   Required
    READS  Opportunity · Salesforce
           one record, from CRM

      Status         is one of: Won, Closed Won
      Amount         at least 10,000
                     less than 1,000,000,000
                     digits only
                     e.g. 12500
      ClosedReason   must not be present
      Horizon        is empty (null)
      Line items     a list
                     only where Kind is TradeIn

      ▸ Technical details
          typeRef      sf:Opportunity
          conceptRef   biz:Deal
          sourceSystem sys:crm
          dataType     id  (informational)
          ref          nid:x  (v1 attribute)
          pattern      ^[0-9]+$
      ▸ Edit attributes

An output in the same form:

    WRITES  Opportunity · Tacton
            update, or create if missing

      crmOppExtId    used to find the record
      name           written
      accountId      set only on create

- **Order:** action and object, record count and system, fields with rules, then technical details.
- **Group:** everything about one field under that field, one rule per line, in a fixed second column.
- **Hide behind the disclosure:** ref, conceptRef, dataType, raw prefixes, raw patterns, where a derived value came from.
- **Never hide:** a rule, a condition, or a required field. If a field list is long, show a count ("6 more fields").
- **Keep the raw names reachable** in the details, so the panel can still be matched to the XML.

The 320 px panel fits this if the name column is about 110 px and long names wrap inside their own column.

### 4. Ranked changes (benefit for effort)

1. **Write rules as phrases** ("must not be present", "at least 10,000") in normal text colour. Solves: the meaning
   sits in grey jargon, and `null true` / `absent true` misread. Small: a label table in the renderer.
2. **Start each row with a headline: action, object, system** ("Writes Opportunity · Tacton"). Solves: the object and
   direction cannot be found quickly, and unnamed rows look identical. Small.
3. **Raise the dim grey to at least 4.5:1** and move emphasis from the words `field`/`expect` to the field names.
   Solves: 2.84:1 text and upside-down emphasis. Very small: styling only.
4. **One rule per line in a fixed second column**, wrapped lines indented under their field. Solves: orphaned
   `exclusiveMaximum` and `role` lines. Small to medium.
5. **Move ref, conceptRef, dataType and "derived" notes into "Technical details".** Solves: four lines of metadata
   before the first useful fact. Small.
6. **Group fields, rules, conditions and examples by field.** Solves: one field scattered over several lines. The
   largest change, and the one that completes the mock-up above.

Items 1, 2, 3 and 5 can ship together without changing the stored data. If only one can be done, do item 1.
