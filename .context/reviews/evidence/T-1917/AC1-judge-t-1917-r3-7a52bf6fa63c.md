===VERDICT===
format: verdict/1
task: T-1917
reviewer: reviewer-judge-t-1917-r3-7a52bf6fa63c
round: 1
vote: amber
failed: [1]

## AC1 Document stands clear, nothing else got worse
Vote: amber
Evidence: image: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 395,465,133,80
Location: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 395,465,133,80
Evidence: image: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 330,85,75,60
Location: .context/working/judge-evidence/T-1917/doc-under-step-1440-before-after.png region 330,85,75,60
Evidence: image: .context/working/judge-evidence/T-1917/glossary-a0dd666-1440-before-after.png region 350,575,308,160
Location: .context/working/judge-evidence/T-1917/glossary-a0dd666-1440-before-after.png region 350,575,308,160
Evidence: image: .context/working/judge-evidence/T-1917/glossary-a0dd666-1920-before-after.png region 36,448,195,96
Location: .context/working/judge-evidence/T-1917/glossary-a0dd666-1920-before-after.png region 36,448,195,96
Evidence: image: .context/working/judge-evidence/T-1917/kitchen-sink-fit-before-after.png region 140,650,580,190
Location: .context/working/judge-evidence/T-1917/kitchen-sink-fit-before-after.png region 140,650,580,190
Rule: criterion: "every AFTER document clear and readable, every link intact, nothing newly covered"
Conclusion: The documents shown in the AFTER halves stand clear of steps and captions, but on the fixture sheet the moved document's link to the next step now runs under that step's id caption, which hides its last stretch and nearly all of its arrowhead (both plainly visible BEFORE), and the glossary 1440 AFTER does not show the moved document at all.
Guidance: 1) doc-under-step-1440: keep the dotted link from 'candidates file' to 'Report collisions' (agt_3_re...) and its arrowhead clear of that step's id caption (move the caption, end the link beside it, or choose a document place whose links do not run under a caption), as it was on 0.55.0. 2) glossary-1440: re-capture panned so the moved 'candidates file' and its link are in view; the AFTER crop shows neither. 3) glossary (all three sheets): the moved note's dotted link stops at the note's invisible box edge, short of its text and bracket; preferably end it at the visible note.

## Counter-search
Searched: enlarged crops of the fixture, glossary 1440, glossary 1920 and kitchen-sink sheets, the glossary Fit sheet at its own size, and the two T-1917 source commits, for evidence that the links and documents are all fine
Found: glossary 1920 and Fit show 'candidates file' whole with its links to agt_5, agt_7 and onward visible; kitchen-sink shows both moved documents and labels whole and la2_2_activity clear of them; dotted lines also pass behind an id caption on 0.55.0 (agt_3_read), but there the arrowhead is visible; the placement code checks steps, captions and flow ports, not the document's own links

## Change-my-mind
A fixture 1440 capture where the arrowhead of the link into 'Report collisions' is visible at the step's edge, and a glossary 1440 capture that shows 'candidates file' whole with its link.
===END===

Notes: images were judged as supplied; the harness was not run. The document at 1440 is probably beyond the canvas edge, under the
properties panel (inferred from the 1920 sheet, where it moves right). The round 1 defect (caption on the
"Data Object Reference" label) is gone on the kitchen-sink sheet. The kitchen-sink text is blurred by the enlargement but
its clearances can be seen.
