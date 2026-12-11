#!/usr/bin/env python3
"""_t1604-dogfood-sheets.py — the reviewer's contact sheets for a dogfood pass (T-1565's rule; T-1604 makes the tool).

For be.2 the sheets were built by hand (T-1565); this builds the same two kinds from the shots
tools/_t1565-dogfood-shots.mjs writes (<map>-1024.png, <map>-fit-1920.png):

  fit-NN-<a>+<b>.png        two maps, Fit whole diagram at 1920, the canvas only (the palette, the properties panel and the
                            toolbar cut off: x 225..1595, y 60..890 of the 1920 x 900 shot), one above the other, inside a
                            40 px grey margin (the margin is the sheet, not the map). 12 sheets for 24 maps.
  open1024-N-<a>..<b>.png   eight maps in the opening state at 1024 (the whole window, toolbar and panels included: this
                            is what a person sees first), half size, 4 across and 2 down, inside the same margin. 3 sheets.

  python3 tools/_t1604-dogfood-sheets.py <shots dir> <out dir>
Writes the sheets and prints one line per sheet with its size and sha256. Exit 0 written · 2 a shot is missing.
"""
import hashlib
import os
import sys

# PIL is imported where the sheets are drawn, not here: the pool's core workers have no PIL, and the core leg still checks
# the name alias and the missing-shot refusal there (T-1605).

M = 40                      # the grey margin
# The name a map takes in a SHEET's file name. AEF's criterion classifier (lib/delegation.py) reads the word "tier0" in a
# criterion's text as a Tier-0 approval and keeps the criterion with the operator, so a sheet named after our map
# tier0-escalation turned a reviewer's criterion into the operator's (T-1604; be.2's hand-made sheet used the same alias).
SHEET_NAME = {"tier0-escalation": "escalation-map"}
GREY = (128, 128, 128)
FIT_CROP = (225, 60, 1595, 890)


def maps_in(shots):
    return sorted(f[:-len("-fit-1920.png")] for f in os.listdir(shots) if f.endswith("-fit-1920.png"))


def sheet(cells, cols, rows):
    from PIL import Image
    w, h = cells[0].size
    out = Image.new("RGB", (cols * w + (cols + 1) * M, rows * h + (rows + 1) * M), GREY)
    for i, im in enumerate(cells):
        r, c = divmod(i, cols)
        out.paste(im, (M + c * (w + M), M + r * (h + M)))
    return out


def save(im, path):
    im.save(path, optimize=True)
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
    print("%s  %d x %d  sha256 %s" % (os.path.basename(path), im.size[0], im.size[1], sha[:16]))


def main(argv):
    if len(argv) != 3:
        print(__doc__.strip().splitlines()[-2])
        return 2
    shots, out = argv[1], argv[2]
    names = maps_in(shots)
    need = [os.path.join(shots, "%s-%s.png" % (n, k)) for n in names for k in ("fit-1920", "1024")]
    missing = [p for p in need if not os.path.isfile(p)]
    if not names or missing:
        print("missing shots: %s" % (missing[:5] or "none found"))
        return 2
    from PIL import Image
    os.makedirs(out, exist_ok=True)
    for i in range(0, len(names), 2):
        pair = names[i:i + 2]
        cells = [Image.open(os.path.join(shots, n + "-fit-1920.png")).convert("RGB").crop(FIT_CROP) for n in pair]
        save(sheet(cells, 1, len(cells)),
             os.path.join(out, "fit-%02d-%s.png" % (i // 2 + 1, "+".join(SHEET_NAME.get(n, n) for n in pair))))
    for i in range(0, len(names), 8):
        group = names[i:i + 8]
        cells = []
        for n in group:
            im = Image.open(os.path.join(shots, n + "-1024.png")).convert("RGB")
            cells.append(im.resize((im.size[0] // 2, im.size[1] // 2), Image.LANCZOS))
        save(sheet(cells, 4, (len(cells) + 3) // 4),
             os.path.join(out, "open1024-%d-%s..%s.png" % (i // 8 + 1, SHEET_NAME.get(group[0], group[0]),
                                                          SHEET_NAME.get(group[-1], group[-1]))))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
