# T-1556 Human AC#2, evidence report (seat claude-code, dispatch judge-t-1556-r5-claude-code-e83d391eb498)

Revision reviewed: 578cf028702d8198e81c601775ab8a14bf24e7bb. Judged on the supplied screenshots in
`docs/reports/T-1556-evidence/` only; nothing re-run (cannot reproduce, not attempted). All 18 files
`<map>-uncleaned-before|after-<1024|1440|1920>.png` were opened as before/after pairs of the stack region, enlarged;
in addition each pair was compared pixel by pixel to list every region that differs.

## Step 2: "before"

- audit (3 widths): frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below.
- ladder (3 widths): agt_3_doctrine, agt_4_doctrine cut; agt_5_doctrine off C's lower right corner.
- inception (3 widths): frw_5_complete, frw_6_complete cut.

## Step 3: "after"

| map | id | where it stands | whole | on a flow / arrowhead / label / other id |
|---|---|---|---|---|
| audit | frw_1_compliance | above its box, centred | yes | no |
| audit | frw_5_traceability | directly right of Traceability, at its lower edge, inside its height; under that step's outgoing flow | yes | no (clear of the line) |
| audit | frw_2_discovery | directly left of Discovery, lower edge, under the incoming arrow | yes | no |
| audit | frw_3_enforcement | directly left of Enforcement, lower edge | yes | no |
| audit | frw_4_learning | under its box | yes | no |
| ladder | agt_3_doctrine | directly right of A, lower edge, under A's outgoing flow | yes | no |
| ladder | agt_4_doctrine | directly left of B, lower edge, between the flows "technique gap" and "same class 2+ times" | yes | no |
| ladder | agt_5_doctrine | directly right of C, lower edge | yes | no |
| ladder | agt_6_doctrine | under D, centred, above the end event | yes | no (a visible gap to the event's circle) |
| inception | frw_5_complete | above its box, centred | yes | no |
| inception | frw_6_complete | directly left of Complete NO-GO, lower edge, under the "no-go" flow | yes | no |
| inception | frw_4_complete | under its box, above the lane line | yes | no |

Same at 1024, 1440 and 1920. Attribution: every moved id touches its own box's side inside that box's height (or is
centred above/below it) and is a full gap away from the next box; none can be taken for the neighbour's.

## Step 4: what else differs

Pixel comparison, regions that differ besides the ids above:
- audit: none.
- ladder: the flow "worth codifying" (now into D's left, label under its run), the flow "defer" and its label (a little left), the flow "same class 2+ times" at the "which rung?" gateway and its label (a little left), the name and id of the "mine episodic" gateway (now right of it). That is three flows, three flow labels, one gateway's name and id: what the row says.
- inception: the three flows out of "Decision?" (no longer crossing) and the labels "go" and "defer": three flows, two labels, what the row says.

## Screenshots cited (copies in this directory)

- audit-uncleaned-1440-before-left-after-right-judge-t-1556-r5-claude-code-e83d391eb498.png
- audit-uncleaned-lower-stack-3-widths-before-left-after-right-judge-t-1556-r5-claude-code-e83d391eb498.png
- ladder-uncleaned-1920-before-over-after-judge-t-1556-r5-claude-code-e83d391eb498.png
- ladder-uncleaned-1024-before-over-after-judge-t-1556-r5-claude-code-e83d391eb498.png
- ladder-uncleaned-after-D-id-3-widths-x4-judge-t-1556-r5-claude-code-e83d391eb498.png
- inception-uncleaned-1440-before-over-after-judge-t-1556-r5-claude-code-e83d391eb498.png
- inception-uncleaned-1024-lower-before-left-after-right-judge-t-1556-r5-claude-code-e83d391eb498.png

Verdict: green.
