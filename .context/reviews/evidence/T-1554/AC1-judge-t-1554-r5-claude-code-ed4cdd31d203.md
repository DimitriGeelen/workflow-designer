# T-1554 AC1 — evidence report, seat claude-code (dispatch judge-t-1554-r5-claude-code-ed4cdd31d203)

Revision reviewed: 0c03bcff8cf5c3728d6e74e2b6de87bbb6140030. Judged on the supplied images only; I did not
re-run the export or the designer (cannot reproduce here, and the brief says not to).

## What I opened
All 15 files in docs/reports/T-1554-evidence/: the 12 before/after exports (s4, greenfield, audit; 1x and 2x)
and the 3 on-screen shots (s4-, audit-, greenfield-screen-1440.png). s4 and audit were read whole at 1x and
in before-over-after crops at 2x; greenfield was read whole at 2x (four chunks, before and after) and in
before-over-after crops at 1x.

## Fonts in every "after"
- Labels (pool title, task names, gateway and event names, Greenfield phase rows): Outfit. Single-storey a
  and g, round geometric o/c/e, the "ff"/"ffl" joins in "handoff", "workflow", "Offer", "Offerte", the Outfit
  "&" in "Offerte & onderhandeling" and "Productie & service", the flat-topped "1" and "3". The "before"
  pictures show a humanist host sans (double-storey a and g) in the same places.
- Ids, "(task)" tags, flow labels (trigger, wel, niet, any FAIL, any WARN (no FAIL), clean) and lane names:
  JetBrains Mono (zero with inner mark in sal_10_order, its underscore, r and l forms); a different host
  mono in "before".
- No missing glyph (no box or blank) anywhere: the arrows in "Closed → Won", "Open Order → Complete",
  "findings →", "↔ task P-002", the curly quotes in Knop “Tacton” and (“onder water”), the en and em dashes
  all draw.

## Fit, cut and cover
- s4: every label inside or beside its shape as before; pool title shorter than before.
- audit: the 7 task names keep the same line breaks as before (Compliance / checks (task / refs, gates, /
  structure) in four lines) and sit inside their boxes with more side margin than before; gateway and end
  event names whole.
- greenfield: all 19 task names inside their boxes with the same line breaks as before; phase row names
  centred over their brackets; pool title whole (shorter than before).
- Covered in before and after alike, and excluded by the criterion (T-1556): audit ids frw_1_compliance,
  frw_5_traceability, frw_2_discovery, frw_3_enforcement; Greenfield "(task)" tags over "Open VO" and
  "Verkooporder compleet". They look the same in both, not worse. Also the same in both: the phase line
  through the "d" of "Redesign?".
- I found no label that is whole in "before" and cut or covered in "after".

## Nothing else changed
- Pixel difference before/after (threshold 24/255), 1x: s4 12 regions, audit 34, greenfield 91; every
  region is a text box (title, lane name, label, id, tag). No region on a box outline, flow, arrowhead,
  marker or lane band.
- Large colour areas (more than 2000 px at 2x): only text colours differ in count; fills and strokes are
  the same set (see command output in the verdict run).
- 1x and 2x of each picture show the same content (2x box-reduced to 1x: mean difference under 1/255).

## After vs on screen
- s4: "Prepare / handoff", "Start", "resolved: aef-task-lifecycle", "ghost: future-map", pool title, ids:
  same letter shapes as s4-screen-1440.png.
- audit: the five stacked task names and "Fan out to / check sections": same shapes and line breaks as
  audit-screen-1440.png (the screen also shows the same half-covered ids).
- greenfield: phase rows, pool title, the first step names, ids, "trigger": same shapes and line breaks as
  greenfield-screen-1440.png.
- Difference that this change did not make: lane names are upper case on screen and mixed case in the
  export, in "before" and "after" alike.

## Crops I made (before above the red line, after below)
- s4-2x-zoom-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png
- audit-2x-left-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png
- audit-2x-right-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png
- gf-1x-left-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png, gf-1x-mid-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png, gf-1x-right-before-over-after-judge-t-1554-r5-claude-code-ed4cdd31d203.png

## Verdict: green
