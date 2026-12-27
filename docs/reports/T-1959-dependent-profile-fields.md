# T-1959: field-profile fields shown for one value of another field

**Status:** exploring (parked behind T-1958 and T-1960). Designed together with T-1954 (options) and T-1955 (palette).

## Origin

Project 100 (Video riper and translation app), msg 2c4980ad, 2026-12-27, reviewed by their operator. Their Module box
is one generic step whose kind a Module field chooses; today its Settings is one `key=value; ...` text line their host
fills on save, cut off by a one-line field and empty until a save.

Their proposal (to be reshaped as needed):

1. Options on a field (our T-1954), host-given: `"stage": {"label": "Module", "types": ["serviceTask"], "options":
   [{"value": "040", "label": "Translate"}, ...]}`.
2. Dependent fields: `"dependent": {"on": "stage", "values": {"040": {"s-targets": {"label": "Target languages",
   "default": ""}, "s-engine": {"label": "Engine", "options": [...], "default": ""}, ...}, "066": {...}}}`.
   - Module = 040 shows those fields, each stored as its own `aef:meta` attribute (`s-engine="openrouter"`); empty = default.
   - Module changes: the old module's fields hide; values at default are dropped, typed values kept (carried unseen).
   - Defaults fill at once when a module is chosen (replaces their earlier "live fill" idea; no host call).
   - Size: about 20 modules x 6 fields; each field carries approved_by/approved_at like the others.
3. Fallback: `"multiline": true` on a text field (filed separately as T-1960).

## Questions

- IW-1: one coherent profile shape for options, palette and dependent fields.
- IW-2: value lifecycle on a change of the controlling field, and what a save writes.

## Dialogue Log

- 2026-12-27, msg 2c4980ad (project 100): the proposal above.
- 2026-12-27, our answer: filed T-1959 (inception) and T-1960 (multiline, first); the three profile extensions to share
  one shape; a proposed shape before building; their preview test on 7 chain maps welcome.

## Findings

None yet.
