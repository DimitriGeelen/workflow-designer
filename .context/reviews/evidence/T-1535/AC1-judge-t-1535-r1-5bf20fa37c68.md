# T-1535 AC1 — independent review (judge-t-1535-r1-5bf20fa37c68), revision 081d77d7a

Judged the six screenshots listed in ## Visual Verification (docs/reports/T-1535-shots/, committed in 43128829f, T-1537), copies here with suffix -judge-t-1535-r1-5bf20fa37c68. Did not re-run the harness (images judged as given).

## Notice text (step 2)
"⚠ Phase row "Fase in Salesforce" did not follow: a step of one phase now overlaps a step of the next, so no boundary fits between them. Its boundaries stay where they were: drag them if they should move."
- Names the row: yes ("Fase in Salesforce", quoted).
- Says why: yes, in plain words (a step overlaps a step of the next phase, so no boundary fits).
- Says what to do: drag the boundaries. ✕ to close at the right.

## Readability (step 1/3)
- 1024: 3 lines, full text legible, ✕ visible, no truncation.
- 1440: 2 lines, legible. 1920: 1 line, legible.
- Same in the scrolled shots.

## Covers nothing needed (step 3)
- Dock now sits in its own strip above the canvas at every width; the canvas content begins below the dock's bottom edge.
- Unscrolled: phase labels (1024: "3 Proposal", "Offerte"; 1440: "3 Proposal", "4 Negotiation", "Offerte & onderhandeling"; 1920: all phase labels incl. "2 Needs Analysis", "Configuratie"), pool header, lanes and steps are fully visible below the dock.
- Scrolled: content scrolls under the canvas's top edge (clipped by scroll, not overlaid by the dock); lane labels, steps and gateway fully visible; no dock card over map content.
- Toolbar, palette, properties panel, Mode badge, "+ Add another lane" (visible at 1440/1920 and scrolled 1024), recently-opened card: not covered at any width. Round-1 complaint (toast over Add-another-lane, Mode badge, recently-opened card) and round-2 complaint (dock over top phase row when scrolled at 1024) are both resolved in these shots.

## Observation (not a defect against the criterion)
At 1024 the 4-card dock strip takes roughly a third of the canvas height, reducing the visible map; it covers nothing, but the person may want to close cards. Outside this criterion.

Verdict: green.
