# T-1459 Human AC#1 — evidence report (reviewer judge-t-1459-r3-a7ddd7a56537)

Revision reviewed: 12452eb006d5cccb44bf334952500a198c4ed855. Judged on the 60 supplied screenshots in
`docs/reports/T-1459-evidence/` (all opened: full size, or as canvas crops / contact sheets for repeat widths).
Cannot reproduce: the app and the capture were not re-run (per the brief); the images are judged as given.

## Step 1-2: the five flows (ladder, taskgate, upgrade; fit + focus; 1024/1440/1920)
- ladder "worth codifying -> Level D": before = runs above step D and into its top centre, no arrowhead
  (ladder-before-focus-*). After = leaves the lower gateway's bottom corner, one bend, ends on D's LEFT outline with
  its own arrowhead, 8 px under "systemic" (two distinct tips). Nothing under source or target.
- ladder "defer": before = line through the lower gateway. After = leaves the bottom corner left of "worth
  codifying", ends on the end event's left outline with arrowhead.
- taskgate "agent remediates": before = lies on the "re-issue" line along the pool bottom and comes up through
  Create task. After = leaves Block's top, runs under the lane line, down, ends on Create task's RIGHT outline with
  arrowhead, 12 px above the outgoing flow's start (zoom 8x checked).
- taskgate Log Tier-2 bypass -> Allow: before = dives into the Allow circle from above, head inside. After = leaves
  Log's top left of the incoming "human authorises" (two separate marks), ends on Allow's top outline beside
  "exempt path / safe cmd": two arrowheads, two tips, about 8 px apart (zoom 8x).
- upgrade "dry-run": before = loops over the step into the upper lane and comes down through the box. After = leaves
  the gateway's top corner, one bend, ends on the step's left outline with arrowhead, inside its lane.
Same at all three widths (geometry identical; 1024 and 1440 opened and compared).

## Step 3: arrowheads, labels, ids
No two arrowheads on one point in any "after". Flow labels whole and on their own flows ("agent remediates" stands
on the lane line with its pad, text whole; "dry-run", "apply", "systemic", "same class 2+ times", "defer",
"worth codifying -> Level D" all readable). `agt_6_doctrine` stands right of D's lower corner, clear of the end
event; ids under A, B, C whole. Moved but whole, not worse: gateway names "mine episodic..." (now right of the
gateway), "Active task in focus?" (left-below), "Allow - exit 0" (below), label "stale / focus-drift" (left of
its flow), id `frw_2_report` (now under its step instead of on the outgoing flow).

## Step 4: inception, harvest
Pixel diff before/after, per width: inception changes only in the three flows under "Decision?" and their labels
"go"/"defer" (3 regions); harvest only at the two flows into the join's top and the two into its left (2 regions).
Inception: go/no-go/defer fan out without crossing (before: "go" crossed both). Harvest: the two top flows arrive
nested, no crossing (before: crossed once). Harvest left side: the two ends are now a full pitch apart with two
heads; the lower head stands short of the sloping outline, measured about 4.5 screen px at fit zoom = roughly
5 px perpendicular (8 px along the flow at most) in map units: inside the 8 px the criterion allows, and it is the
place the criterion names.

## Step 5: panel note
ladder-after-panel-note-1024/1440/1920: flow_15 "worth codifying -> Level D" selected; Routing shows Target port S;
under it the note "Drawn from the bottom of its source to the left of its target: with the port or bends stored for
it, this connection would run through its own step. They are kept, and apply again when the steps are moved so that
the route is clear." five lines, whole; tip and Reset routing / Clear ports / Reverse whole, nothing cut or covered.
ladder-after-panel-1440/1920 show the same unscrolled. (ladder-after-panel-1024 unscrolled ends inside the note;
the criterion points at the -note- shot for that width.)

## Step 6: start shots
ladder-after-start-1024/1440/1920: "defer" (left) and "worth codifying" (right) leave the lower gateway's bottom
corner side by side, start marks touching the corner point, no crossing; label "worth codifying -> Level D" under
its run, whole. Upper gateway (zoom 16x of ladder-after-focus-1920): "same class 2+ times" starts 9 screen px
(8 map px) left of "systemic"; its start mark's centre is about 6.4 screen px = 5.7 map px perpendicular from the
diamond's outline (mark's near corner about 3 px): inside the 8 px allowed, at the place the criterion names.

## Not judged (per criterion)
"agent remediates" crossing "no active task" and "captured / completed"; it also crosses the Log -> Allow line, as
the old route did (the old vertical at Block's column crossed that line too). Labels moving when a flow is selected.

## Verdict: green
