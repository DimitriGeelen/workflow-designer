===VERDICT===
format: verdict/1
task: T-1912
reviewer: reviewer-judge-t-1912-r3-edc4fc755b69:reviewer
round: 3
vote: green
failed: []

## AC1 Every arrowhead a neighbouring label covered is whole, nothing else changed
Vote: green
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 184,582,40,48
Location: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 184,582,40,48
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 614,578,40,42
Location: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 614,578,40,42
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 184,594,32,48
Location: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 184,594,32,48
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 614,584,56,90
Location: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 614,584,56,90
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 1048,570,88,136
Location: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 1048,570,88,136
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 184,580,36,40
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 184,580,36,40
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 614,572,60,70
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 614,572,60,70
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1044,572,100,108
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1044,572,100,108
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-other-head-before-after.png region 112,486,100,108
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-other-head-before-after.png region 112,486,100,108
Rule: criterion Expected: "every AFTER arrowhead whole and one uniform colour; no other change visible in any pair besides the intended one in step 3"
Conclusion: In all nine pairs the AFTER head is a whole, uniformly coloured triangle at the BEFORE head's size and position, and the only other visible difference is the intended solid head of step 3.

## Counter-search
Searched: a pixel diff of BEFORE against AFTER in all nine sheet panels, and of the 96 corpus and 6 state shot pairs in build/t1912, for any change away from the arrowhead
Found: every change over 14 shades lies in the previously cut part of that one arrowhead; elsewhere only the 14-shade solid heads in the traversed state and 1-shade differences that cannot be seen

## Change-my-mind
An AFTER panel in which the arrowhead is cut or two-toned, or a strong pixel change outside the arrowhead of the flow into the RCA gateway.
===END===

Notes
- Opened all four sheets. I did not re-run the app or the capture; the diff used the producer's existing shots.
- Corpus: 86 of 96 pairs identical; strong change only on verification-gate 1920 and Fit 1920; the other 8 differ by at most 1 shade.
- Traversed heads: dominant colour 126,132,149 before (unlabelled) and 139,145,163 after, maximum difference 14, as step 3 says.
- The whole head now paints over a few pixels at the top of the 'C' of the neighbouring label 'RCA/ev...' at larger zoom (selected and traversed 1920). This follows directly from the head being above the label; the text stays legible and does not move, so I do not count it as another change.
- In the selected state the tip meets the endpoint handle's dark ring, identically before and after; no label is involved.
