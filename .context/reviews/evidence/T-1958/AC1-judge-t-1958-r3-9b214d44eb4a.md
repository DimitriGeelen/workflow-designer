===VERDICT===
format: verdict/1
task: T-1958
reviewer: rung-3-termlink-single-reviewer run-t-1958-fdf30922b2
round: 1
vote: green
failed: []

## AC1 Stale-draft offer reads clearly, two buttons reachable at every width
Vote: green
Evidence: image: docs/reports/T-1958-evidence/offer-1024.png region 256,792,512,90
Location: docs/reports/T-1958-evidence/offer-1024.png region 256,792,512,90
Evidence: image: docs/reports/T-1958-evidence/offer-1440.png region 360,828,720,54
Location: docs/reports/T-1958-evidence/offer-1440.png region 360,828,720,54
Evidence: image: docs/reports/T-1958-evidence/offer-1920.png region 480,828,960,54
Location: docs/reports/T-1958-evidence/offer-1920.png region 480,828,960,54
Evidence: "timeout: 20000,"
Location: src/aef-workflow-designer.html:19597
Rule: criterion: "the message says the served map was opened and why the draft was not restored; "Restore draft" and "Discard draft" are fully visible, not clipped or overlapping, and nothing important on the map is hidden for long"
Conclusion: At all three widths the toast reads "Opened the map as the server serves it now. Your unsaved draft (...) was made on an older version of this map, so it was not restored.", shows both buttons whole, separate and on one line, and covers no map element during its 20 s, so every clause holds.

## Counter-search
Searched: all three captures for clipped or wrapped labels, buttons overlapping each other or the text, and covered content; the toast code for its lifetime
Found: no clipping or overlap of the buttons; at 1024 the toast covers most of the mode chip, the name in the last Recently opened row and part of the tips, none of them on the map, and it goes after 20 s or on either button

## Change-my-mind
A capture at 1024, 1440 or 1920 in which either button label is cut, wrapped or overlapped, or in which the toast covers a map element and stays beyond 20 s.
===END===

Notes (not affecting the vote):
- Judged from the supplied images; the capture was not re-run.
- The shots show only the "older version" wording. The other wording in the code (a draft with no recorded base) is longer and has no screenshot.
- The button labels are muted grey on dark: legible, but quiet for a choice about unsaved work.
- The toast has no close control; ignoring it lets it expire after 20 s.
