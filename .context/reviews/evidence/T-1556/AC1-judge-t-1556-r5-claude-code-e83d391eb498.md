# T-1556 Human AC#1, evidence report (seat claude-code, dispatch judge-t-1556-r5-claude-code-e83d391eb498)

Revision reviewed: 578cf028702d8198e81c601775ab8a14bf24e7bb. Judged on the supplied screenshots in
`docs/reports/T-1556-evidence/` only; the harness, the app and the capture were not re-run (cannot reproduce, not attempted).
All 38 files of this criterion were opened: 9 before-stack, 9 after-stack, 2 stacklow, 9 before-fit, 9 after-fit
(the 1440 ones whole; the 1024 and 1920 ones whole and/or as enlarged crops of the canvas).

## Step 2: ids of stacked steps

| shot | what it shows |
|---|---|
| audit-after-stack-1440, -1920 | frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement, frw_4_learning all whole, clear space to the next box |
| audit-after-stack-1024 | the first four whole; the fifth is at the window's lower edge under the Mode badge (as the criterion says) |
| audit-after-stacklow-1024 | frw_4_learning whole, also frw_5, frw_2, frw_3 |
| audit-before-stack-1024/1440/1920, before-stacklow-1024 | frw_1, frw_5, frw_2, frw_3 cut by the box below; frw_4_learning whole (the defect, as named) |
| ladder-after-stack-1024/1440/1920 | agt_3_doctrine, agt_4_doctrine, agt_5_doctrine centred under A, B, C, whole; agt_6_doctrine right of D at its lower edge, whole, clear of the end event |
| ladder-before-stack-1024/1440/1920 | agt_3_doctrine, agt_4_doctrine cut by the box below |
| inception-after-stack-1024/1440/1920 | frw_5_complete, frw_6_complete, frw_4_complete whole |
| inception-before-stack-1024/1440/1920 | frw_5_complete, frw_6_complete cut |

No id or step name of a stacked step lies under another box in any "after".

## Step 3: fit shots

- audit: the five checks stand further apart in "after"; everything else in place; all steps inside the Framework lane, all flows reach their step, nothing outside the pool.
- ladder: stack further apart, the "defer" end event lower, the lane a little taller; every step in its lane, every flow ends at its step, nothing outside the pool. Flows "worth codifying" and "defer" and the gateway's name stand otherwise than in "before": T-1459, named as not judged here.
- inception: the three Complete steps further apart, the Framework lane slightly taller, the Agent lane's steps moved with it; every step in its lane, flows reach their steps. The three flows out of "Decision?" fan out otherwise than before: T-1459, not judged here.
- Same at 1024, 1440 and 1920 (same geometry, other zoom).

## Step 4: round-1 findings

- audit-after-stack-1024, -1440, -1920 (and stacklow-1024): five arrowheads on five separate lines at the join (enlarged x5).
- inception-after-stack-1024/1440/1920: frw_4_complete stands above the Framework lane's lower line, a small gap visible, not on it.

## Seen, not judged here (named so in the criterion)

- inception: frw_end_defer touches the lane's bottom line (not a stacked step; T-1559).
- "Complete NO-GO" name close to its type icon, same in before and after.

## Screenshots cited (copies in this directory)

- audit-after-stack-1440-stack-x3-judge-t-1556-r5-claude-code-e83d391eb498.png
- audit-after-stack-join-1024-1920-stacklow-x5-judge-t-1556-r5-claude-code-e83d391eb498.png
- audit-after-stacklow-1024-judge-t-1556-r5-claude-code-e83d391eb498.png
- ladder-stack-1920-after-left-before-right-x3-judge-t-1556-r5-claude-code-e83d391eb498.png
- inception-stack-1024-after-over-before-x3-judge-t-1556-r5-claude-code-e83d391eb498.png
- ladder-fit-1920-after-over-before-judge-t-1556-r5-claude-code-e83d391eb498.png
- inception-fit-1920-after-over-before-judge-t-1556-r5-claude-code-e83d391eb498.png

Verdict: green.
