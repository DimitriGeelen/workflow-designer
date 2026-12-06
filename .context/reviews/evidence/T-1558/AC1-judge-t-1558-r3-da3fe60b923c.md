# T-1558 Human AC#1 — independent review (rung 3), revision ae8012e0f

Judged on the supplied images in docs/reports/T-1558-evidence/ (all 24 opened). Did not re-run the capture.
Method: opened each x4 pair; pixel-diffed each before/after normal-size pair (PIL ImageChops) to find what changed; enlarged crops of the gateway area.

## x4 pairs
- fabric-card: before = "has card" leaves the right corner on the same line as "no card" and splits at x≈440 (shared start). After = "has card" starts on the upper-right edge (own start mark), "no card" keeps the right corner. Two clearly separate marks. MET.
- escalation-match: before = "no match" drops from the shared corner line at x≈440. After = it starts on the lower-right edge with its own mark; "destructive match" keeps the corner; gateway name moved left (right-aligned), clear of the new vertical. "...tructive match" label tucked under the diamond corner is the same in before. MET (the id is cut by the crop's left edge in the x4 crop only; whole at 1024/1440/1920).
- verification-owner: before = "human-owned" and "agent-owned" share one start at y≈320 on the upper-right edge. After = two starts ~16 px apart at 4x (≈4 px at 1x). The two start triangles TOUCH/OVERLAP (zoom: verification-owner-after-zoom-*.png) and form one dark shape. Neither start is at the corner's centre (the straight flow keeps its old point on the upper edge, as in before).

## Normal-size shots
- fabric 1024/1440/1920: diff confined to the gateway/has-card area; same separation as x4; labels whole. "has card" gained a small step just before its target (routing between ends: not judged here).
- escalation 1024/1440/1920: name moved left, clear of the turning flow; name and frw_gw_matches whole; nothing covered.
- verification 1920: gateway visible; the two starts are ~3-4 px apart and their marks merge into one blob (verification-1920-gateway-before-after-*.png) — at normal size it still reads close to a single start point.
- verification 1024: before and after are pixel-IDENTICAL (diff bbox None): the gateway "owner == human?" is scrolled off the left behind the lane headers. verification 1440: same, gateway not in view (only a clipped "wner == human? (R-033)"). Step 4 ("scrolled to the gateway") is not met for these two shots, so the criterion cannot be judged at 1024/1440 for this map.

## Conclusion: amber
Met for fabric and escalation at all sizes. Not fully shown for verification: (1) 1024 and 1440 shots do not show the gateway; (2) the two start marks at owner==human touch/overlap and at normal size read almost as one point, so step 3 ("two points ... each with its own start mark") is only marginally met there.
