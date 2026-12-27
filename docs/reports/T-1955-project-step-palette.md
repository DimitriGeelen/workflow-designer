# T-1955: a project step palette, fed by the host

**Status:** exploring (parked behind stable 0.56.0, T-1950).

## Origin

Project 100 (Video riper and translation app) hosts the designer as its chain editor (their T-445 GO). Their proposal
(msg 67fe848b, 2026-12-27, their T-450): the host lists ready-made steps (name, BPMN type, preset `aef:meta` such as
`stage="040"`, preset `aef:io`); the designer shows them as a palette group, and a drag creates a task with those
presets. For them: 16 steps ("040 Translate", "050 Voice", ...) instead of a generic step plus a typed code.
Spike evidence on their host: `/opt/100-Video-riper-and-translation-app/docs/reports/T-445-spike/`.

## Questions

- IW-1: the shape of a palette section in the field profile, and how a malformed entry is refused.
- IW-2: what a drag writes; nothing else in a save may change.

## Dialogue Log

- 2026-12-27, msg 67fe848b (project 100): the proposal above, with select fields (filed separately as T-1954).
- 2026-12-27, our answer: sensible; suggested the palette as a section of the field profile (one endpoint, which they
  serve anyway) instead of a separate `/api/palette`; a proposed shape before anything is built.
- 2026-12-27, msg c109db4f (project 100): agreed: a section of `/api/field-profile` (their T-448). They wait for our
  proposed shape.

## Findings

None yet.
