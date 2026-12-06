# T-1558 Human AC#1 — independent review (rung 3), revision ea6938c9c

I judged the 24 supplied images in docs/reports/T-1558-evidence/ and opened every one. I did not re-run the capture.
Method: I opened each x4 pair and the normal-size pairs, made enlarged crops of each gateway, and
pixel-diffed each before/after pair (PIL ImageChops) to find what changed.

## x4 pairs (steps 1-3)
- fabric-card: before, "has card" and "no card" leave the right corner from one point and split at x≈440.
  After, "no card" keeps the corner centre. "has card" leaves the upper-right edge ~32 px higher at 4x, with its
  own start mark. The two marks and lines are separate (fabric-card-after-zoom-judge-t-1558-r3-e28949da35fd.png).
- escalation-match: before, "destructive match" and the downward "no match" flow share the corner.
  After, "destructive match" keeps the centre, and "no match" leaves the lower-right edge with its own mark. The gateway name
  is right-aligned to the left, clear of the new vertical. The id is cut only by the crop edge and is whole at all widths.
- verification-owner: before, "human-owned" and "agent-owned" share one start on the upper-right edge (y≈320 at 4x).
  After, the starts are ~32 px apart at 4x (≈8 px at 1x), each with its own mark, and a visible gap separates the marks
  (verification-owner-after-zoom-judge-t-1558-r3-e28949da35fd.png). This answers the amber about touching marks from the earlier round.
  Note: the straight "agent-owned" flow keeps its earlier start point, ~4 px (1x) above the corner tip, as it already
  did in "before". So step 3's "keeps the corner's centre" holds as "keeps its place", and nothing is worse.

## Normal size (step 4)
- The diff is confined to the gateway area, the rerouted flow and the moved labels: fabric 1024/1440/1920 (122x125
  box), escalation 1440/1920 (the matches gateway, the name and the "no match" label). At 1024 the scroll offset
  differs by ~16 px, so the whole canvas shows in the diff, but visually only the same region changed. Verification
  1920 changed only in a 130x73 box at the owner gateway. Fit 1024/1440 changed only in a tiny box at the owner gateway.
- Every name, id and flow label is whole and on its own shape or flow: "has card", "no card", "Matches a destructive
  pattern?", frw_gw_matches, "no match (not consequential)", "owner == human? (R-033)", frw_gw_owner and
  "human-owned (R-033)". The last now sits just above its flow's horizontal segment, which runs along the lane
  boundary; that is routing, which this criterion does not judge.
- At normal size (1920) the owner gateway shows two separate starts (verification-1920-owner-after-zoom-judge-t-1558-r3-e28949da35fd.png).

## Pre-existing, identical before and after (not worse; out of scope)
- "tructive match" is tucked under the Matches gateway at all widths. The fabric end name and the escalation start name are clipped by the sticky
  lane header at 1024/1440.
- Ends at the left corners of verification "Agent ACs all checked?" and escalation "Approve or abandon?": two
  incoming flows end a few px apart, and their arrowheads overlap. These are two points, not one, and the pixels are identical in before/after.
  This is a candidate for a follow-up.

## Verdict: green
In every "after", the three shared starts are split into two points, each with its own mark. No two flows start or end on one
point, and nothing that was right in "before" is worse.
