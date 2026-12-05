# T-1459, Human AC#1: evidence report

Reviewer: `reviewer-judge-t-1459-r3-cf06edfc76d7` (rung 3, single reviewer)
Revision reviewed: `14f6c4b6784092692d2f1a92f892d26dc2e6225f`
Verdict: **amber**

## How I judged

I opened the supplied screenshots in `docs/reports/T-1459-evidence/` and judged them as given. I did not run the
designer, the capture or any harness (cannot reproduce: not attempted, the brief says to judge the images).
All 60 files open. Besides reading the shots at full size I enlarged the places that changed, and I compared every
before/after pair pixel by pixel to find where they differ, so that nothing that changed went unread.

Where each pair differs (screen regions): only around the flows named in `## Visual Verification`, the labels and
ids beside them, and the two gateway corners described under "Finding" below. Toolbar, palette, properties panel
and Mode badge are identical in every pair.

## Steps 1 to 3: ladder, taskgate, upgrade (fit and focus, 1024 / 1440 / 1920)

| map | flow | before | after |
|-----|------|--------|-------|
| ladder | "worth codifying → Level D" | runs along the top of step D and into its top centre, no arrowhead to see | leaves the lower gateway's bottom corner, enters D's left side 8 px under "systemic", own arrowhead, label under its run and whole |
| ladder | "defer" | starts at the gateway's top and runs down through the gateway | leaves the bottom corner left of "worth codifying", no crossing, arrowhead on the end event's left |
| taskgate | "agent remediates" | lies on the "re-issue" line and comes up through Create task | leaves Block's top, runs under the lane line, down, into Create task's right side above that step's outgoing flow, arrowhead visible |
| taskgate | Log Tier-2 bypass → Allow | dives into the Allow circle, arrowhead inside it | leaves Log's top left of the incoming arrowhead, ends on Allow's top beside "exempt path / safe cmd", two arrowheads 8 px apart |
| upgrade | "dry-run" | loops over the step and comes down through the box | leaves the gateway's top, one bend, enters the step's left side with its arrowhead |

Seen at each width (geometry is the same at all three; at 1024 "fit" the labels are too small to read in "before"
and "after" alike, they are read in the focus and start shots).

Step 3: no two arrowheads on one point (Allow's top: two heads 8 px apart; Block's left: two heads 8 px apart, as
in "before"; D's left: two heads 8 px apart). Flow labels stand on their own flows and are readable.
`agt_6_doctrine` stands directly right of D's lower corner, clear of the end event; `agt_5_doctrine` and the other
ids are whole. "agent remediates" lies on the lane line with its pad interrupting the line, the text whole (named in
the task). Its two new crossings are excluded by the criterion.

## Step 4: inception and harvest

- inception: go / no-go / defer leave "Decision?" as a fan without crossing (before: "go" crossed the two others).
  Nothing else differs.
- harvest: the two flows into the top of the join arrive side by side without crossing (before: crossed once).
  **Something else does differ**: the two flows into the join's LEFT side. See "Finding".

## Step 5: properties panel

`ladder-after-panel-note-1024/1440/1920`: the flow is selected (panel title "sequence flow flow_15", label field
"worth codifying → Level D" in the unscrolled shots); Routing shows `target → agt_6_doctrine · port S`, Target port
"S", and under it the note: "Drawn from the bottom of its source to the left of its target: with the port or bends
stored for it, this connection would run through its own step. They are kept, and apply again when the steps are
moved so that the route is clear." Five lines, whole; the tip and Reset routing / Clear ports / Reverse under it,
none cut or covered. At 1440 and 1920 the unscrolled `ladder-after-panel-<w>` shows the same.

## Step 6: the gateway the two flows leave

`ladder-after-start-1024/1440/1920`: "defer" left and "worth codifying" right, both from the bottom corner, about
4 px either side of its point, not crossing; the label "worth codifying → Level D" on its run, whole, at all three
widths. Each start mark touches the diamond beside its point.

## Finding: two flow ends now stand clear of a gateway's outline where they touched it in "before"

Both come from the rule the task names ("an automatic end keeps a full pitch (8 px) from a hand-routed end"). On a
diamond the second end is placed 8 px along the corner's level, not on the sloping outline, so it hangs in the air.

1. **harvest, all three widths**: the lower of the two flows into the join's left side ("Harvest episodics" side).
   Measured in `harvest-after-fit-1920.png`: the join's left corner is at (1070, 280); the upper arrowhead's tip
   is on it; the lower arrowhead's tip is at about (1069, 285), where the outline is at x ≈ 1075. The lower
   arrowhead ends about 5 screen px short of the join at "fit" (8 px in the map's own measure). In "before" the two
   heads were 4 px apart and both on the corner (nearly one head).
   Zoom: `harvest-join-left-before-after-zoom12x-judge-t-1459-r3-cf06edfc76d7.png` (left before, right after).
2. **ladder, all three widths**: the flow "same class 2+ times" where it leaves the UPPER gateway
   ("which rung?"). Measured in `ladder-before-focus-1920.png` / `ladder-after-focus-1920.png` at 113%: before, the
   two flows leave the bottom corner 4 px apart (x 574 and 578) and both start marks touch the diamond; after, they
   are 9 px apart (x 569 and 578), "systemic" on the corner and "same class 2+ times" beside it, its start mark
   about 5 px clear of the outline.
   Zooms: `ladder-upper-gateway-bottom-before-after-zoom10x-judge-t-1459-r3-cf06edfc76d7.png` (left before, middle
   after), `ladder-upper-gateway-before-after-zoom3x-judge-t-1459-r3-cf06edfc76d7.png`.

What is better in the same two places: the two ends are now two (before they read as one doubled line / one fat
arrowhead). What is worse: one of the two no longer touches the shape it belongs to. The criterion's own measure
for a flow end is "ends ON the outline ... starts on the outline of its source", and its Expected is "nothing that
was right in 'before' is worse in 'after'". I cannot call that met without the operator's word, and step 4 says of
harvest "nothing else differs", which the shots contradict.

Two statements in the task's `## Visual Verification` do not match the shots:
- "(two ends spread on a diamond's corner, as at the upper gateway before and after)" and round 1 note 4 "the same
  at the upper gateway before and after": the upper gateway is NOT the same before and after (4 px → 9 px on
  screen, one mark now clear of the outline).
- The harvest row says the two flows "end 8 px apart with two arrowheads"; it does not say that the lower
  arrowhead no longer reaches the join.

## Seen, not judged

- In `ladder-after-panel-*` (a flow selected) the label of the selected flow stands above its run, and the labels
  "suggestion menu → agent decides" and "auto-trigger diagnose" stand elsewhere than in the unselected shots
  ("auto-trigger diagnose" in one line between its two steps, its ends under them). The criterion excludes "a flow
  label that changes place when its flow is selected (in 'before' too; T-1560)"; T-1560 describes the same redraw
  moving other flows' labels as well. There is no "before" panel shot to compare. Not counted.
- In the focus shots the lower gateway and its incoming flow lie partly under the sticky lane header (scroll
  position, the same in "before").

## Files cited (copies in this directory)

`harvest-after-fit-1920-judge-t-1459-r3-cf06edfc76d7.png`, `harvest-before-fit-1920-judge-t-1459-r3-cf06edfc76d7.png`,
`ladder-after-focus-1920-judge-t-1459-r3-cf06edfc76d7.png`, `ladder-before-focus-1920-judge-t-1459-r3-cf06edfc76d7.png`,
`ladder-after-start-1024-judge-t-1459-r3-cf06edfc76d7.png`, `ladder-after-panel-note-1024-judge-t-1459-r3-cf06edfc76d7.png`,
`taskgate-after-focus-1920-judge-t-1459-r3-cf06edfc76d7.png`, `upgrade-after-focus-1920-judge-t-1459-r3-cf06edfc76d7.png`,
`inception-after-fit-1920-judge-t-1459-r3-cf06edfc76d7.png`, and the three zooms named above.

## Guidance

Everything the criterion names for the five flows, the ids, the labels, the panel note and inception is met at
1024, 1440 and 1920. Open: the two ends above. One of two things closes it:

(a) draw an end that is offset on a gateway's corner up to the gateway's outline (the lower arrowhead into the
harvest join; the start of "same class 2+ times" at the ladder's upper gateway), retake `harvest-after-fit-<w>` and
the ladder "after" shots, and correct the two sentences in `## Visual Verification`; or

(b) the operator accepts the trade as it stands:

PROPOSED RESTATEMENT: [REVIEW] The five flows that ran through their own step now enter and leave it visibly, and nothing else on those maps is worse; where two flow ends share a gateway's corner and one keeps a full 8 px from the other, that end may stand up to 8 px clear of the gateway's outline (harvest: the lower of the two flows into the join's left side; ladder: the start of "same class 2+ times" at the upper gateway)
The evidence meets this restatement at all three widths.
