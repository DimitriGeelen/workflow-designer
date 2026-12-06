# T-1557 Human AC#1 — evidence report (judge-t-1557-r3-595de50ecbed)

Revision reviewed: 9c529a6c168df3482379b27dafa688db1b827924. Judged on the supplied screenshots in
docs/reports/T-1557-evidence/ (opened each one; the small "fit" shots also enlarged 2-4x). Cannot reproduce:
I did not re-run the designer or the capture, as the brief instructs.

## Before (the defect, step 2) — seen at 1024, 1440, 1920
greenfield-before-focus-<w>: "Open VO" and "Verkooporder compleet" sit directly under "Open Order" and
"Order compleet"; their "(task)" tags are covered by the lower edge of the boxes above; those two boxes cross the
Tacton/Novis lane line; the notice reads "3 nodes were drawn outside their declared lane — moved back into place".
caseagile-before-fit-1440: "Select 3rd party…", "Publish job advertisement on homepage" and "Publish job on 3rd
party platforms" lie on top of each other in lane Recruitment.

## After — greenfield focus (step 3)
| shot | 4 steps inside own lane | 2 type tags whole, above own step | ids whole | no "moved back" line |
|---|---|---|---|---|
| greenfield-after-focus-1024 | yes | yes | tac_6_open, nov_1_open, nov_2_verkooporder whole; tac_7_order shows "tac_7" and is cut at the right edge of the canvas viewport | yes |
| greenfield-after-focus-1440 | yes | yes | all four whole | yes |
| greenfield-after-focus-1920 | yes | yes | all four whole | yes |

Open Order / Order compleet are wholly above the Tacton lower lane line with clear space; Open VO / Verkooporder
compleet wholly inside Novis + 98/97. Notice has three lines, none says "moved back".

Note on 1024: the id "tac_7_order" beside "Order compleet" is cut where the canvas viewport ends (x≈697, the
right panel starts there). I treat this as the criterion's "Not judged: text cut by the window's edge … at a
given scroll position": nothing in the map covers it, and the same id at the same place is whole at 1440 and
1920. Also at 1024 the "(task)" tags of Open Order / Order compleet (not the two tags the criterion names) are
partly under the notice overlay at this scroll position; whole at 1440 and 1920.

## After — greenfield fit (step 4), 1024/1440/1920
Every step lies inside its lane band (Salesforce, Tacton, Novis + 98/97, NAV); "Productieorder" and its id are
above the pool's lower edge; no step outside the pool. Only the phase brackets stand above the pool (headers,
not steps; same in "before"). At 1024 the map is very small; lanes and boxes are still distinguishable when
enlarged, text is not (text size in fit shots is not judged).

## After — caseagile fit (step 5), 1024/1440/1920
No two steps overlap: "Publish job advertisement on homepage" stands above, "Select 3rd party…" and "Publish job
on 3rd party platforms" side by side with a gap. Every step inside its lane (Hiring manager: start, Write job
description, Approve, gateway; Recruitment: the rest). A flow arrowhead crosses the "(businessRuleTask)" tag of
"Select 3rd party…" — flow routing, not judged.

## Observation (not part of the criterion)
The header badge reads "v0.55.0-be.1" in the "after" shots as well as the "before" ones, so the badge does not
tell the two builds apart; the behaviour shown differs as the criterion describes.

## Verdict: green
