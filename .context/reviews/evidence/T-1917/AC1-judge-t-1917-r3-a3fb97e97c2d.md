===VERDICT===
format: verdict/1
task: T-1917
reviewer: reviewer-judge-t-1917-r3-a3fb97e97c2d:reviewer
round: 3
vote: green
failed: []

## AC1 Documents stand clear of steps and nothing else got worse
Vote: green
Evidence: image: .context/working/judge-evidence/T-1917/glossary-a0dd666-1440-before-after.png region 130,300,240,125
Location: .context/working/judge-evidence/T-1917/glossary-a0dd666-1440-before-after.png region 130,300,240,125
Evidence: image: .context/working/judge-evidence/T-1917/glossary-a0dd666-1920-before-after.png region 240,295,420,145
Location: .context/working/judge-evidence/T-1917/glossary-a0dd666-1920-before-after.png region 240,295,420,145
Evidence: image: .context/working/judge-evidence/T-1917/glossary-a0dd666-fit-before-after.png region 90,410,500,175
Location: .context/working/judge-evidence/T-1917/glossary-a0dd666-fit-before-after.png region 90,410,500,175
Evidence: image: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 115,435,445,325
Location: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 115,435,445,325
Evidence: image: .context/working/judge-evidence/T-1917/kitchen-sink-fit-before-after.png region 110,525,390,270
Location: .context/working/judge-evidence/T-1917/kitchen-sink-fit-before-after.png region 110,525,390,270
Rule: criterion: "every AFTER document clear and readable, every link intact, nothing newly covered."
Conclusion: In all five AFTER halves the moved documents and their labels stand in empty space off every step box and id caption, their dotted links still reach their tasks, and the moved note and moved id caption cover nothing.

## Counter-search
Searched: 3x and 4x enlargements of the AFTER halves of the three glossary sheets and the kitchen-sink sheet, the BEFORE half of the 1920 sheet, and the fixture sheet at its own size, for touching labels, links under captions, a detached note link, and newly covered items
Found: no new overlap; the long link from candidates file passes behind the caption agt_7_sheet, and the decision sheet link starts through its own label, but both are the same in BEFORE; in kitchen-sink the link of the lower right document runs under the boundary event, also the same in BEFORE

## Change-my-mind
An AFTER region in which a step box, caption, note or link overlaps the candidates file, Data Store Reference or Data Object Reference shape or label while the BEFORE half does not show that overlap.
===END===

Notes
- Judged from the supplied sheets only; the harness and app were not run, so the producer's test (_t1369) and pixel-compare claims were not checked.
- Glossary: candidates file moved right, between agt_5_candidates and agt_6_collisions; its link to the decision-sheet step no longer runs behind agt_6_collisions. The note is left of agt_4_owner and its link reaches close to the text.
- Fixture: the link into "Report collisions" ends left of the caption agt_3_report, not under it.
- Kitchen-sink: la2_2_activity is right of its step, above the event name, clear of both. Small text is blurred at Fit in both halves.
