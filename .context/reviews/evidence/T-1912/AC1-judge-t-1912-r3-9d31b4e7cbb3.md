===VERDICT===
format: verdict/1
task: T-1912
reviewer: reviewer-judge-t-1912-r3-9d31b4e7cbb3:reviewer
round: 1
vote: amber
failed: [1]

## AC1 Covered arrowheads now whole, nothing else changed
Vote: amber
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 180,580,48,48
Location: .context/working/judge-evidence/T-1912/verification-gate-opening-before-after.png region 180,580,48,48
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 1045,565,92,145
Location: .context/working/judge-evidence/T-1912/verification-gate-selected-before-after.png region 1045,565,92,145
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1040,565,110,115
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1040,565,110,115
Evidence: image: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1040,135,110,75
Location: .context/working/judge-evidence/T-1912/verification-gate-traversed-before-after.png region 1040,135,110,75
Evidence: ".edge-head[data-instance="traversed"] { stroke-width: 2px; opacity: .9; }"
Location: src/aef-workflow-designer.html:941
Rule: criterion: "every AFTER arrowhead whole; no other change visible in any pair"
Conclusion: Every AFTER arrowhead is a whole triangle of the same size and position, but in the traversed sheet the arrowhead also turns from solid to translucent, dimmer and with the green line visible through it, so the second half of the rule is not met.
Guidance: Sheet verification-gate-traversed-before-after.png, all of 1024/1440/1920: the arrowhead was solid #8b91a3 before; after, it is #7e8494 with a green-grey band #85949e where the line shows through. Cause: opacity .9 on the separate .edge-head copy (src/aef-workflow-designer.html:941) blends it over the line beneath. Paint the traversed arrowhead opaque (drop that opacity, or otherwise keep the line from showing through), check .edge-head.floating at line 942 (opacity 0.7) for the same effect, then re-shoot the traversed sheet. The opening and selected sheets need nothing.

## Counter-search
Searched: all three sheets at every width; my own pixel compare of all 96 opening pairs and 6 state pairs in build/t1912; the colours inside the traversed arrowhead before and after; a run of tools/_t1911-arrowhead-above-label-cdp.mjs
Found: opening and selected pairs change only at the one arrowhead (elsewhere at most 1 shade), and the tool passes 5/5; the traversed pairs change at many arrowheads, not only at that one

## Change-my-mind
A traversed AFTER capture at 1024, 1440 and 1920 in which the arrowhead interior is one uniform colour matching BEFORE, with no line band through it.
===END===

Notes
- Opening, 96 pairs: 84 identical, 10 differ by at most 1 shade, 2 differ strongly (verification-gate 1920 and Fit 1920), both only at this arrowhead.
- Selected, 1024/1440/1920: the only difference over 2 shades is the restored lower half of the arrowhead. The whole head now touches the top of the "R" in the neighbouring label; that follows from painting it above the label, and I did not count it against the criterion.
- Traversed: besides the target arrowhead (max channel difference 129), 17 / 12 / 8 other regions differ by 13 to 16 at 1024 / 1440 / 1920. The task's statement "Each pair differs only at that arrowhead" is therefore wrong for this state.
- In 0.55.0-be.5 a labelled flow's arrowhead copy had no opacity rule, so it was solid. The copy is a separate element from the line, so its opacity now blends it with the line under it.
- Floating (0.7) is inferred from the CSS only: no sheet shows that state and I did not render it.
- _t1911 checks paint order, count, pointer events, width and selected markers. None of its legs checks opacity or colour, so its pass does not contradict this.
