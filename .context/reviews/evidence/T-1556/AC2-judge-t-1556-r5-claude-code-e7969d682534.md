# T-1556 Human AC#2 — evidence report (seat claude-code, dispatch judge-t-1556-r5-claude-code-e7969d682534)

Revision reviewed: 8bcd114894e4fd23a05270aa46a54ffcd9e149e1. Judged on the supplied images only
(`docs/reports/T-1556-evidence/<map>-uncleaned-{before,after}-<w>.png`); nothing re-run (cannot reproduce: not attempted, per brief).

## What I opened
- Full image, read: audit before+after at 1024, 1440, 1920; ladder before+after 1440, after 1024, after 1920;
  inception before+after 1440, after 1024, after 1920.
- Crop of the stack, read: ladder before 1024, 1920; inception before 1024, 1920.
- Enlarged crops (x3 / x4) of each 1440 "after" stack; pixel-row measurement of id glyphs against box borders (1440);
  pixel diff before/after for all nine pairs.

## Step 2 — "before" shows the defect: MET
- audit (all widths): frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below; frw_4_learning whole.
- ladder (all widths): agt_3_doctrine, agt_4_doctrine cut by B and C; agt_5_doctrine right of C, agt_6_doctrine right of D.
- inception (all widths): frw_5_complete, frw_6_complete cut; frw_4_complete whole.

## Step 3 — "after"
**Whole and readable: MET in all nine shots.** Every id of a stacked step is drawn complete, on the canvas background,
inside the window (not under the lane header or the properties panel at 1024).
**Not on a flow line, arrowhead, flow label or another id: MET.** Nearest cases, all clear: frw_2_discovery about 2 px
under the arrowhead into Discovery; agt_4_doctrine 9 px above C's outgoing flow; frw_6_complete beside frw_end_no (no touch).
**"Directly beside or above/below its own step, so that it is clear which step it belongs to": NOT fully met for six ids.**
These stand diagonally off their box's lower corner, inside the 12 px gap, and are level with the TOP edge of the next step
(measured at 1440, screen px; the same geometry at 1024 and 1920):

| map | id | own box bottom | id glyph rows | next box top | could be mistaken for |
|-----|----|----------------|---------------|--------------|-----------------------|
| ladder | agt_3_doctrine | A 204 | 211-219 | B 217 | B |
| ladder | agt_4_doctrine | B 290 | 297-305 | C 303 | C |
| ladder | agt_5_doctrine | C 376 | 383-391 | D 389 | D (stood there in "before" too) |
| inception | frw_6_complete | NO-GO 516 | 522-528 | DEFER 527 | DEFER |
| audit | frw_5_traceability | Traceability 421 | 427-434 | Discovery 433 | Discovery |
| audit | frw_3_enforcement | Enforcement 593 | 599-606 | Learning 605 | Learning |

Each is 6-7 px below its own box and overlaps the next box's top edge by 1-2 px in height, 8-9 px to the side. In audit the
id's own words settle it (frw_3_enforcement beside "Enforcement checks"). In ladder (agt_3..6_doctrine for A..D) and
inception (frw_5/6/4_complete) the ids say nothing about the step, so attribution rests on elimination (D and DEFER carry
their own id centred below), and in audit and inception the top id is placed ABOVE its box, so "an id belongs to the box
over it" is not a rule the reader can rely on within the same stack. Attributable after working it out; not clear at a glance.
Clearly placed: frw_1_compliance, frw_5_complete (centred above own box), frw_4_learning, agt_6_doctrine, frw_4_complete
(centred below), frw_2_discovery (rows 471-485, inside Discovery's own height 434-506: directly beside it).

## Step 4 — nothing else differs: MET
Pixel diff regions per pair: audit = id positions only. ladder = id positions, plus "worth codifying -> Level D" now entering
D's left, "defer" leaving the gateway, the "same class 2+ times" label 2 px (T-1459, named). inception = id positions, plus
the three flows out of "Decision?" re-ordered with their "go"/"defer" labels (named in the Visual Verification table row
"ladder, inception uncleaned-after | flows", T-1459). Note: the criterion's step 4 names only ladder; the inception flow change
is named in Visual Verification, so it is within "what Visual Verification names".

## Verdict: amber
Readability is met everywhere; attribution of six ids is by elimination, not by position.

Screenshots cited (copies in this directory): audit-/ladder-/inception-uncleaned-after-1440-stack-enlarged-judge-t-1556-r5-claude-code-e7969d682534.png,
<map>-uncleaned-after-1440-judge-t-1556-r5-claude-code-e7969d682534.png, <map>-uncleaned-before-1440-judge-t-1556-r5-claude-code-e7969d682534.png.
