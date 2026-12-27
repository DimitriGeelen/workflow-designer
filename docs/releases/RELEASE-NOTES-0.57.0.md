# Workflow Designer 0.57.0 — release notes (drafted; bleeding-edge cuts first)

**Since:** `designer-v0.56.0`, the last stable. As before, the designer releases bleeding-edge cuts
`designer-v0.57.0-be.N` first (a tag, no GitHub Release, the kit not calibrated), then the stable `designer-v0.57.0`
once the field has verified every fix. These notes grow with each cut and become the stable's notes.

**First cut: `0.57.0-be.1`.** Three fixes and one feature, all from project 100 (Video riper and translation app), which
hosts the designer as its chain editor: a stale draft no longer hides the map a host serves, field-profile fields can be
text areas, and saving the field defaults no longer erases approved fields.

## Changes

### In `0.57.0-be.1`

- **A stale draft no longer silently replaces the map a host serves (T-1958; project 100's T-448).** A draft kept for a
  `?load=` link used to win over the fetched file every time, so a draft from an earlier visit hid the newer version a
  host had written since (project 100 saw a new field shown empty), and saving it would have written the older map
  back. A draft now records which served version it was made on and whether it has edits. On a `?load`:
  - edits made on exactly what the server serves now → restored, as before (your unsaved work comes back on reload);
  - the server now serves another version, or the draft predates this release → the served map opens, and a notice
    offers **Restore draft** / **Discard draft** (nothing is lost silently);
  - a draft with no edits → the served map opens;
  - `?draft=off` on the page URL → a host that is the truth for its maps never gets a draft restored over `?load`;
  - the file cannot be fetched → the draft is restored, as before.

  Guard: browser leg `_t1958` (seven cases, including a host rewriting the served file between loads). The B1 harness
  before it was wired into no tier.
- **A field-profile field can be a text area (T-1960; project 100).** `"multiline": true` on an approved field in the
  field profile (`/api/field-profile`) draws it as a text area that grows to its content, so a long `key=value` list is
  shown whole. The value saved is the same text either way, line breaks as typed. The reference server accepts a
  boolean only. Guard: browser leg `_t1960`.
- **Saving the field defaults keeps approved fields (T-1965).** Settings → "Fields shown by default" sent only the
  show/hide defaults, and the server stored exactly that, so one save erased every operator-approved field of the
  profile. It now sends them unchanged. Guard: browser leg `_t1965` drives the real save.
- **Notice buttons keep their label on one line** (seen on T-1958's notice: a long message squeezed "Restore draft" onto
  two lines).
- **Test fix:** `_t1465` (label strip) keeps Chrome's error output, stops waiting when Chrome exits, relaunches once and
  names a launch failure; a dead Chrome on a pool worker had read as `127.0.0.1:undefined` twice (T-1966).

## What changes in stored maps

- **Nothing changes in what a save writes.** The draft fix decides what opens; the multiline field shows the same
  attribute in a different box; the field-profile fix changes what the profile keeps, not maps. The byte-identity
  goldens are unchanged.

## For AEF

**The channel:** `0.57.0-be.1` is a bleeding-edge cut: `dist/MANIFEST.yaml` says `channel: "be"` and
`kit_calibrated: false`; the layout is as before (the artifact, `dist/aef-authoring-kit-0.57.0-be.1/` with `SHA256SUMS`,
pull at the tag). AEF stays on stable 0.56.0 unless it wants to field-test.

**What changes in Check (`POST /api/validate`):** nothing; the validator is unchanged since 0.56.0.

**What a host may want:** `?draft=off` on links to maps the host owns (it then always opens what it serves), and
`"multiline": true` on approved text fields that hold lists.

**The endpoints:** `/api/field-profile` accepts one new optional key per approved field, `multiline` (true or false).

## Shared contracts

`tools/_t1425-shared-contracts.py --check` (a core leg) holds the last column to what moved since `designer-v0.56.0`,
the last stable. "Moved" means the 832 artifact changed, not that the contract did.

| # | Contract | AEF artifact | 832 artifact | Moved in this release |
|---|---|---|---|---|
| 1 | Procedure interchange | contracts v2 `procedure.schema.json` v1, ac9aaefc | designer page (export) | yes |
| 2 | Mapping / compatibility | "designer produces contracts v2" (AEF T-5184, drafting) | authoring kit | no |
| 3 | Validation / refusal diagnostics | contracts v2 `refusal.schema.json` v2, c4148a34 | validate-workflow.py | no |
| 4 | Runtime projection | projection schema (AEF T-5185, to be frozen) | designer page (overlay renderer) | yes |
| 5 | Ratification | `task-lifecycle-contract.md` (frozen T-3386) | designer page (save/export proposal-only) | yes |

## Known, filed

The known items of 0.56.0 still hold (RELEASE-NOTES-0.56.0.md, "Known, filed"). New since: T-1967 (the `--coverage` io
figure cannot see maps whose lanes carry no `authority="authority"`; waiting on AEF) and T-1946 (our own maps carry no
v1.1 io yet; pilot decided).
