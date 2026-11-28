# T-1518 Human AC#1 — independent review (judge-t-1518-r3-c6672ded4ed1), revision b8c7e846d

Judged the supplied images only (did not re-run capture): docs/reports/T-1518-shots/focus-{1024,1440,1920}.png,
plus 3x crops of the top-right corner (crop-<w>-judge-t-1518-r3-c6672ded4ed1.png).

## Met
- All widths: "⤢ Fit" then "⛶ Exit focus" sit side by side top right, same dimmed pill style, reading as one small bar.
- All widths: the import-notice card (yellow outline) starts below the bar; no part of the card is under the bar
  (1024: card top ~y=95 vs bar bottom ~y=75 display px; 1440: card spans x 290-1700, bar at x 1785+; 1920: card ends x 1525, bar at x 1840+).
- 1024: nothing overlaps either control; both readable (crop-1024).

## Not met: "nothing overlapping them, at every width"
The dimmed controls are see-through, so diagram content under them shows through:
- 1920 (crop-1920): the bright pool/phase label "Order" runs straight through the lower half of "Exit focus",
  and a lane-header bracket line crosses behind "Fit" — the Exit-focus label reads muddled.
- 1440 (crop-1440): the dashed border of the "Opportunity Closed → Won" task node runs through the Fit icon and along
  the top of both buttons; the "(task)" label sits just above.
Both remain legible on close inspection, but the criterion's Expected says nothing overlapping them at every width.

## Needed
Give the bar an opaque (or near-opaque) background in its dimmed state (dim the text/icon only, not the whole
element via opacity), or a backdrop, so canvas content under it does not show through; re-shoot 1440 and 1920.
