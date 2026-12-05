# T-1554 Human AC#1 — evidence report (seat claude-code, dispatch judge-t-1554-r5-claude-code-b98a82e7ab2e)

Revision reviewed: 1a17423e8379f05f7fefecc2f764154f2f5a6356. Judged on the supplied images in
`docs/reports/T-1554-evidence/` (all 14 added by that commit). Cannot reproduce: I did not re-run the export or the
designer, as the brief instructs; the images were judged as given.

## What I opened

All six before/after pairs (s4, greenfield, audit; 1x and 2x) and both on-screen shots (`s4-screen-1440.png`,
`audit-screen-1440.png`). The 2x pairs were read in full, stacked before-over-after; the 1x pairs were checked by
size and pixel difference (same sizes as "before", difference regions at the same places as in 2x).

## Findings

**Fonts in every "after".**
- Labels are Outfit: single-storey round `a` and `g`, the "ff"/"fl" ligature in "handoff" and "workflow", geometric
  `t` and `y`. "Before" has the host sans (double-storey `a`, no ligature). Seen in pool titles, task names, event
  and gateway names, phase row names (greenfield).
- Ids, flow labels (trigger, wel, niet, any FAIL, clean), "(task)" tags and lane names are JetBrains Mono: its
  `r`, `g`, underscore and digit shapes; visibly different from the host mono in "before"
  (`s4-lane-and-id-zoom-judge-t-1554-r5-claude-code-b98a82e7ab2e.png`).
- No missing glyph: arrows ("Closed → Won", "commit ↔ task"), curly quotes, en and em dashes, "&" and "+" all draw.

**Fit.** No name is cut or outside its box in any "after". Line breaks are the same as in "before" in all three maps;
Outfit is narrower than the host sans, so names have more margin, not less. The audit map's 4-line names fill their
boxes in both.

**Nothing else changed.** Each pair has the same pixel size (s4 1600x692 / 3200x1384, greenfield 2897x668 / 5794x1336,
audit 1746x818 / 3492x1636). A pixel difference of each pair (threshold 24, regions grown 12 px) gives regions only
where text is: s4 10/11 regions, greenfield 63/86, audit 16/25 (1x/2x); the largest regions are the pool titles, phase
row names and task names. Boxes, flows, arrowheads, lane bands and colours are at the same places with the same look.

**After against on screen.** s4 and audit "after" have the same letter shapes and the same line breaks as their
on-screen shots ("Prepare / handoff"; "Compliance / checks (task / refs, gates, / structure)"; "Fan out to / check
sections"). The exported picture is on a light ground and the screen is dark; that is the same in "before".

## Not caused by this change (the same in "before")

- Lane names are in capitals on screen (HUMAN SOVEREIGNTY) and in mixed case in the exported picture, before and after.
- Greenfield: the "(task)" tags of the two Novis steps lie under the boxes above them, before and after.
- Audit: the ids under the stacked steps are half behind the next box, before, after and on screen.

## Limit of the evidence

There is no on-screen shot of the greenfield map, so step 3 was done for two of the three maps. Greenfield's fonts
were identified by the same letter shapes as the other two maps.

## Cited copies

- `s4-before-over-after-2x-judge-t-1554-r5-claude-code-b98a82e7ab2e.png`
- `s4-lane-and-id-zoom-judge-t-1554-r5-claude-code-b98a82e7ab2e.png`
- `audit-before-over-after-2x-left-judge-t-1554-r5-claude-code-b98a82e7ab2e.png`
- `greenfield-before-over-after-2x-right-judge-t-1554-r5-claude-code-b98a82e7ab2e.png`

Verdict: green.
