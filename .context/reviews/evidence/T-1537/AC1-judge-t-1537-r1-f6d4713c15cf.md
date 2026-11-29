# T-1537 AC1: independent review (judge-t-1537-r1-f6d4713c15cf)

Revision: 43128829ffe3da9c5e3454122e78a928021673fa. The shots in docs/reports/T-1535-shots/ were last changed in this commit.

## Scrolled (notice-scrolled-{1024,1440,1920})
- 1024 (scrolled 99 px): the dock's four cards end at y~532 (2x px). The canvas content starts below the strip (lane SALESFORCE at y~548+). The gutter beside the dock (x 440-463) is empty: no lane, step, label or boundary is drawn at the dock's height. No step or phase label is under a card.
- 1440 (scrolled 75 px): the cards end at y~408 (display px). The pool header strip starts at ~420 and the lanes and steps sit below it. Nothing lies under a card. The phase rows have scrolled out of view: they are not hidden behind the dock.
- 1920 (scrolled 40 px): the cards end at y~278 (display px). The "Configuratie / Offerte & onderhandeling" phase row starts right below them at ~295. The upper phase row (2 Needs Analysis…) would sit at ~271. It is clipped, not drawn under the card: the empty strip left of the dock (x 295-465) shows no bracket line at that height, while the Configuratie line runs from x=295. So nothing of the map is under the dock.
- The cards, their close buttons, "▸ 1 more" and the Clean layout button are whole and readable at all three widths. The dock and canvas edges look clean.

## Unscrolled (notice-{1024,1440,1920}) compared with the pre-T-1537 shots (git show b32524406)
I diffed the pixels (luma diff >40). The strong differences stay inside the dock's box: 1024 bbox (520,174)-(1384,534), 1440 (519,120)-(2216,486), 1920 (686,120)-(2946,416). The cards are a few px wider or shifted, because the canvas scrollbar now starts below the strip. Pool, lanes, steps and phase labels are pixel-identical. The unscrolled view is as before.

Not re-run: I did not re-run the app or the harness (the brief says to judge the images).
